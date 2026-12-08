/*
# Okuma sayacı, yorumlar, devlet destekleri ve kritik tarihler

1. Değiştirilen Tablolar
- `articles`: `views` (int, varsayılan 0) sütunu eklendi — haberin tıklanma/okunma sayısı.
2. Yeni Tablolar
- `comments`: haber yorumları
  - `id` (uuid, birincil anahtar)
  - `article_id` (uuid, articles referansı, silinince yorumlar da silinir)
  - `author_name` (text): yorum yapanın adı
  - `content` (text): yorum metni
  - `created_at` (timestamptz)
- `supports`: devlet destekleri ve hibeleri
  - `id` (uuid), `title`, `description`, `status` ('Aktif' | 'Açık'), `deadline` (date), `sort_order` (int), `created_at`
- `critical_dates`: yaklaşan kritik tarihler
  - `id` (uuid), `title`, `description`, `kind` ('risk' | 'basvuru'), `due_date` (date, opsiyonel), `created_at`
3. Yeni İşlevler
- `increment_article_view(p_article_id uuid)`: yayımlanan haberin okuma sayacını bir arttırır. Herkes (anon dahil) çağırabilir; SECURITY DEFINER.
4. Güvenlik
- comments: yalnızca yayımlanmış haberlerin yorumları herkese açık okunur; yorum ekleme herkese açıktır (anon dahil); silme yalnızca editörler.
- supports ve critical_dates: okuma herkese açık, yazma yalnızca editör rolüne sahip oturum açmış kullanıcılara açık.
- increment_article_view: anon ve authenticated için EXECUTE yetkisi verildi, PUBLIC/anon varsayılanı kapatıldı.
- Yetkiler: tüm yeni tablolara uygun roller için GRANT verildi.
5. Başlangıç Verisi
- supports tablosuna mevcut 4 destek kaydı, critical_dates tablosuna mevcut 3 kritik tarih kaydı eklendi (sabit içerik, editörler sonradan düzenleyebilir).
*/

ALTER TABLE articles ADD COLUMN IF NOT EXISTS views int NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  author_name text NOT NULL DEFAULT 'Okur',
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS comments_article_idx ON comments (article_id, created_at);

CREATE TABLE IF NOT EXISTS supports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Açık')),
  deadline date,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS critical_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'basvuru' CHECK (kind IN ('risk', 'basvuru')),
  due_date date,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Okuma sayacı işlevi
CREATE OR REPLACE FUNCTION increment_article_view(p_article_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE articles SET views = views + 1 WHERE id = p_article_id AND published = true;
$$;

REVOKE EXECUTE ON FUNCTION increment_article_view(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION increment_article_view(uuid) TO anon, authenticated;

-- RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE critical_dates ENABLE ROW LEVEL SECURITY;

-- comments politikaları
DROP POLICY IF EXISTS "Yayinlanan haber yorumlari herkese acik" ON comments;
CREATE POLICY "Yayinlanan haber yorumlari herkese acik"
ON comments FOR SELECT
TO anon, authenticated
USING (
  EXISTS (SELECT 1 FROM articles a WHERE a.id = article_id AND a.published = true)
);

DROP POLICY IF EXISTS "Herkes yorum yapabilir" ON comments;
CREATE POLICY "Herkes yorum yapabilir"
ON comments FOR INSERT
TO anon, authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM articles a WHERE a.id = article_id AND a.published = true)
);

DROP POLICY IF EXISTS "Editorler yorum siler" ON comments;
CREATE POLICY "Editorler yorum siler"
ON comments FOR DELETE
TO authenticated
USING (is_editor());

-- supports politikaları
DROP POLICY IF EXISTS "Destekler herkese acik" ON supports;
CREATE POLICY "Destekler herkese acik"
ON supports FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Editorler destek ekler" ON supports;
CREATE POLICY "Editorler destek ekler"
ON supports FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler destek gunceller" ON supports;
CREATE POLICY "Editorler destek gunceller"
ON supports FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler destek siler" ON supports;
CREATE POLICY "Editorler destek siler"
ON supports FOR DELETE
TO authenticated
USING (is_editor());

-- critical_dates politikaları
DROP POLICY IF EXISTS "Kritik tarihler herkese acik" ON critical_dates;
CREATE POLICY "Kritik tarihler herkese acik"
ON critical_dates FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Editorler kritik tarih ekler" ON critical_dates;
CREATE POLICY "Editorler kritik tarih ekler"
ON critical_dates FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler kritik tarih gunceller" ON critical_dates;
CREATE POLICY "Editorler kritik tarih gunceller"
ON critical_dates FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler kritik tarih siler" ON critical_dates;
CREATE POLICY "Editorler kritik tarih siler"
ON critical_dates FOR DELETE
TO authenticated
USING (is_editor());

-- Yetkiler
GRANT SELECT, INSERT ON comments TO anon, authenticated;
GRANT DELETE ON comments TO authenticated;
GRANT SELECT ON supports, critical_dates TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON supports, critical_dates TO authenticated;

-- Başlangıç verisi: devlet destekleri
INSERT INTO supports (title, description, status, deadline, sort_order) VALUES
  ('Mazot ve Gübre Desteği', 'Tarım arazisi başına mazot ve kimyasal gübre girdi desteği, T.C. kimlik ve tapu belgesi ile başvurulabilir.', 'Aktif', '2026-11-30', 1),
  ('Sertifikalı Tohum Kullanımı Desteği', 'Sertifikalı tohum kullanan üreticilere dekar başına doğrudan ödeme; fatura ibrazı zorunludur.', 'Aktif', '2026-12-15', 2),
  ('Genç Çiftçi Proje Desteği', '18-40 yaş arası genç çiftçilere hibe destekli yatırım projeleri; eğitim katılımı ön koşuldur.', 'Açık', '2027-01-31', 3),
  ('KKYDP Hibe Programı', 'Kırsal Kalkınma Yatırımlarını Destekleme Programı kapsamında işleme, paketleme ve depolama yatırımları.', 'Açık', '2027-02-20', 4);

-- Başlangıç verisi: kritik tarihler
INSERT INTO critical_dates (title, description, kind, due_date, sort_order) VALUES
  ('Don riski uyarısı: İç Anadolu', '15-20 Mart arası geç don beklentisi; meyve bahçelerinde önlem alın.', 'risk', '2027-03-20', 1),
  ('Son başvuru: Mazot ve Gübre Desteği', '30 Kasım 2026 tarihine kadar ilçe müdürlüklerine başvuru yapılabilir.', 'basvuru', '2026-11-30', 2),
  ('Son başvuru: Genç Çiftçi Proje Desteği', 'Proje başvuruları 31 Ocak 2027 günü 17:00''de kapanıyor.', 'basvuru', '2027-01-31', 3);
