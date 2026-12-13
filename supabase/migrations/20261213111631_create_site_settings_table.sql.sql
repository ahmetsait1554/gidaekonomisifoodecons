/*
# Create site_settings table for editor-managed site configuration

1. New Tables
- `site_settings`
  - `key` (text, primary key): setting identifier, e.g. 'netlify_build_hook_url'.
  - `value` (text, not null, default ''): the setting's value.
  - `updated_at` (timestamptz, default now()): last edit time.

2. Purpose
- General-purpose key/value store for editor-managed site settings.
- First key: `netlify_build_hook_url` — the Netlify Build Hook URL that triggers
  a site rebuild. After an editor publishes a new/updated article, the panel
  POSTs to this URL in the background so Netlify regenerates news-sitemap.xml.
- The build hook URL is a credential (anyone holding it can trigger rebuilds),
  so it must NOT be publicly readable.

3. Security
- Enable RLS on `site_settings`.
- No anon access at all: the value is a credential.
- Editor-only read/write via `is_editor()` (SELECT, INSERT, UPDATE, DELETE as
  separate policies, scoped TO authenticated).
- Grants: SELECT, INSERT (key, value), UPDATE (value), DELETE for authenticated;
  service_role full access (bypasses RLS but still needs grants).
*/

CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.site_settings TO authenticated;
GRANT INSERT (key, value), UPDATE (value), DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;

DROP POLICY IF EXISTS "Editorler site ayarlarini okur" ON public.site_settings;
CREATE POLICY "Editorler site ayarlarini okur"
ON public.site_settings FOR SELECT
TO authenticated
USING (is_editor());

DROP POLICY IF EXISTS "Editorler site ayari ekler" ON public.site_settings;
CREATE POLICY "Editorler site ayari ekler"
ON public.site_settings FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler site ayarini gunceller" ON public.site_settings;
CREATE POLICY "Editorler site ayarini gunceller"
ON public.site_settings FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler site ayarini siler" ON public.site_settings;
CREATE POLICY "Editorler site ayarini siler"
ON public.site_settings FOR DELETE
TO authenticated
USING (is_editor());
