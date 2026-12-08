/*
# Haber yönetimi: haberler, editör profilleri ve görsel depolama

1. Yeni Tablolar
- `profiles`: oturum açan kullanıcıların editör bilgileri
  - `id` (uuid, birincil anahtar, auth.users referansı)
  - `role` (text): 'editor' veya 'reader'. Sistemdeki ilk kayıt olan kullanıcı otomatik editör olur.
  - `display_name` (text): editörün görünür adı
  - `created_at` (timestamptz)
- `articles`: editörlerin yazdığı haberler
  - `id` (uuid, birincil anahtar)
  - `title` (text): haber başlığı
  - `lede` (text): özet/spot metin
  - `section` (text): bulunacağı bölüm (manset, gundem, piyasalar, analiz, gastro, global)
  - `category` (text): kategori etiketi
  - `author` (text): yazar adı
  - `image_url` (text): kapak görseli adresi
  - `font_size` (text): yazı boyutu tercihi (normal, buyuk)
  - `read_minutes` (int): tahmini okuma süresi
  - `chart` (jsonb): opsiyonel grafik verisi [{label, value}]
  - `quote` (jsonb): opsiyonel alıntı {text, source}
  - `body` (jsonb): makale bölümleri [{heading, paragraphs[]}]
  - `published` (boolean): yayın durumu
  - `user_id` (uuid): haberi oluşturan editör
  - `created_at`, `updated_at` (timestamptz)
2. Tetikleyiciler
- Yeni kullanıcı kaydında otomatik profil oluşturulur; sistemde editör yoksa ilk kullanıcı editör atanır.
- articles güncellenince `updated_at` otomatik yenilenir.
3. Güvenlik
- Her iki tabloda RLS etkinleştirildi.
- profiles: kullanıcı yalnızca kendi profilini görür ve düzenler.
- articles: yayımlanmış haberleri herkes (anon dahil) okuyabilir; ekleme/güncelleme/silme yalnızca editör rolüne sahip oturum açmış kullanıcılar içindir.
- Depolama: 'news-images' kabinindeki görseller herkese açık okunur; yükleme yalnızca editörler içindir.
- Yetkiler: articles ve profiles tablolarına uygun roller için GRANT verildi.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'reader' CHECK (role IN ('editor', 'reader')),
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  lede text NOT NULL DEFAULT '',
  section text NOT NULL DEFAULT 'gundem' CHECK (section IN ('manset', 'gundem', 'piyasalar', 'analiz', 'gastro', 'global')),
  category text NOT NULL DEFAULT 'Haber',
  author text NOT NULL DEFAULT 'FoodEcon Editörü',
  image_url text,
  font_size text NOT NULL DEFAULT 'normal' CHECK (font_size IN ('normal', 'buyuk')),
  read_minutes int NOT NULL DEFAULT 3,
  chart jsonb,
  quote jsonb,
  body jsonb NOT NULL DEFAULT '[]'::jsonb,
  published boolean NOT NULL DEFAULT false,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS articles_published_idx ON articles (published, section, created_at DESC);

-- Profil oluşturma tetikleyicisi: ilk kayıt olan kullanıcı editör olur
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, role, display_name)
  VALUES (
    NEW.id,
    CASE WHEN NOT EXISTS (SELECT 1 FROM profiles WHERE role = 'editor') THEN 'editor' ELSE 'reader' END,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- updated_at tetikleyicisi
CREATE OR REPLACE FUNCTION articles_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS articles_updated_at ON articles;
CREATE TRIGGER articles_updated_at
BEFORE UPDATE ON articles
FOR EACH ROW EXECUTE FUNCTION articles_touch_updated_at();

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- Editör kontrolü için yardımcı işlev
CREATE OR REPLACE FUNCTION is_editor()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'editor');
$$;

REVOKE EXECUTE ON FUNCTION is_editor() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_editor() TO authenticated;

-- profiles politikaları
DROP POLICY IF EXISTS "Kendi profilini goruntuler" ON profiles;
CREATE POLICY "Kendi profilini goruntuler"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Kendi profilini gunceller" ON profiles;
CREATE POLICY "Kendi profilini gunceller"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- articles politikaları
DROP POLICY IF EXISTS "Yayinlanan haberleri herkes gorur" ON articles;
CREATE POLICY "Yayinlanan haberleri herkes gorur"
ON articles FOR SELECT
TO anon, authenticated
USING (published = true);

DROP POLICY IF EXISTS "Editorler tum haberleri gorur" ON articles;
CREATE POLICY "Editorler tum haberleri gorur"
ON articles FOR SELECT
TO authenticated
USING (is_editor());

DROP POLICY IF EXISTS "Editorler haber ekler" ON articles;
CREATE POLICY "Editorler haber ekler"
ON articles FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler haber gunceller" ON articles;
CREATE POLICY "Editorler haber gunceller"
ON articles FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler haber siler" ON articles;
CREATE POLICY "Editorler haber siler"
ON articles FOR DELETE
TO authenticated
USING (is_editor());

-- Yetkiler
GRANT SELECT ON articles TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON articles TO authenticated;
GRANT SELECT, UPDATE ON profiles TO authenticated;

-- Haber görselleri için depolama kabinı
INSERT INTO storage.buckets (id, name, public)
VALUES ('news-images', 'news-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Haber gorselleri herkese acik" ON storage.objects;
CREATE POLICY "Haber gorselleri herkese acik"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'news-images');

DROP POLICY IF EXISTS "Editorler gorsel yukler" ON storage.objects;
CREATE POLICY "Editorler gorsel yukler"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'news-images' AND is_editor());

DROP POLICY IF EXISTS "Editorler gorsel siler" ON storage.objects;
CREATE POLICY "Editorler gorsel siler"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'news-images' AND is_editor());
