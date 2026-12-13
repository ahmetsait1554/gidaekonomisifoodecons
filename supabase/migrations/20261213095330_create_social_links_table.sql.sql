/*
# Create social_links table for site-wide social media URLs

1. New Tables
- `social_links`
  - `platform` (text, primary key): one of 'twitter', 'linkedin', 'instagram', 'youtube'.
  - `url` (text, not null): the public profile URL for that platform.
  - `updated_at` (timestamptz, default now()): last edit time.

2. Purpose
- Stores the site's social media profile links, shown as icons in the footer.
- A missing row (or blank URL) means the icon is hidden for all visitors.
- Editors manage these links from the Editor Panel's new "Sosyal Medya Ayarları" tab.

3. Security
- Enable RLS on `social_links`.
- Public read: SELECT policy for anon + authenticated (all visitors see the links).
- Editor-only writes: INSERT / UPDATE / DELETE policies scoped to `is_editor()`.
- Grants: SELECT for anon + authenticated; INSERT, UPDATE (platform, url columns only),
  DELETE for authenticated; service_role full access.
*/

CREATE TABLE IF NOT EXISTS public.social_links (
  platform text PRIMARY KEY,
  url text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.social_links TO anon, authenticated;
GRANT INSERT (platform, url), UPDATE (platform, url), DELETE ON public.social_links TO authenticated;
GRANT ALL ON public.social_links TO service_role;

DROP POLICY IF EXISTS "Sosyal medya linkleri herkese acik" ON public.social_links;
CREATE POLICY "Sosyal medya linkleri herkese acik"
ON public.social_links FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Editorler sosyal medya linki ekler" ON public.social_links;
CREATE POLICY "Editorler sosyal medya linki ekler"
ON public.social_links FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler sosyal medya linkini gunceller" ON public.social_links;
CREATE POLICY "Editorler sosyal medya linkini gunceller"
ON public.social_links FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler sosyal medya linkini siler" ON public.social_links;
CREATE POLICY "Editorler sosyal medya linkini siler"
ON public.social_links FOR DELETE
TO authenticated
USING (is_editor());