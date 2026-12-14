/*
# Create placement_blocks table for in-article image/video link blocks

1. New Tables
- `placement_blocks`
  - `id` (uuid, primary key, default gen_random_uuid()).
  - `kind` (text, not null): 'gorsel' (image) or 'video' (video embed).
  - `title` (text, not null, default ''): optional caption/label for the block.
  - `media_url` (text, not null): image URL (uploaded or external) for 'gorsel',
    YouTube/direct video URL for 'video'.
  - `link_url` (text, not null, default ''): optional destination URL; for image
    blocks the whole visual becomes a clickable link (like an ad banner).
  - `placement` (text, not null): where the block renders on the news reading
    page — 'haber-ustu' (after lede), 'haber-ortasi' (middle of the article),
    'haber-sonu' (end of article, before share row), 'kenar' (right sidebar).
  - `sort_order` (integer, not null, default 0): display order within a slot.
  - `active` (boolean, not null, default true): inactive blocks are not rendered.
  - `created_at` (timestamptz, default now()).

2. Purpose
- Editors manage promotable image/video blocks that link to any URL and can be
  placed into empty areas of the news reading page. Managed via the Editor
  Panel's new "Haber İçi Bloklar" tab.

3. Security
- Enable RLS on `placement_blocks`.
- Public read (SELECT) for anon + authenticated: blocks are shown to every
  visitor; inactive rows are filtered client-side by the renderer.
- Editor-only writes (INSERT / UPDATE / DELETE) via `is_editor()`.
- Grants: SELECT for anon + authenticated; full write grants for authenticated;
  service_role full access.
*/

CREATE TABLE IF NOT EXISTS public.placement_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('gorsel', 'video')),
  title text NOT NULL DEFAULT '',
  media_url text NOT NULL,
  link_url text NOT NULL DEFAULT '',
  placement text NOT NULL DEFAULT 'haber-ortasi'
    CHECK (placement IN ('haber-ustu', 'haber-ortasi', 'haber-sonu', 'kenar')),
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.placement_blocks ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.placement_blocks TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.placement_blocks TO authenticated;
GRANT ALL ON public.placement_blocks TO service_role;

DROP POLICY IF EXISTS "Bloklar herkese acik" ON public.placement_blocks;
CREATE POLICY "Bloklar herkese acik"
ON public.placement_blocks FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Editorler blok ekler" ON public.placement_blocks;
CREATE POLICY "Editorler blok ekler"
ON public.placement_blocks FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler blogu gunceller" ON public.placement_blocks;
CREATE POLICY "Editorler blogu gunceller"
ON public.placement_blocks FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler blogu siler" ON public.placement_blocks;
CREATE POLICY "Editorler blogu siler"
ON public.placement_blocks FOR DELETE
TO authenticated
USING (is_editor());
