/*
# Create block_templates table for reusable in-article block presets

1. New Tables
- `block_templates`
  - `id` (uuid, primary key, default gen_random_uuid()).
  - `name` (text, not null): editor-chosen template name.
  - `data` (jsonb, not null): saved block configuration — kind, title
    (caption), media_url, link_url, placement, section_filter. Scheduling
    dates are intentionally NOT saved: those are per-instance.
  - `created_at` (timestamptz, default now()).

2. Purpose
- Editors can save frequently used block setups (e.g. a recurring campaign
  banner) as named templates and create new placement blocks from them in
  one click via the Editor Panel's "Haber İçi Bloklar" tab.

3. Security
- Enable RLS; editor-only CRUD via `is_editor()` scoped TO authenticated.
  Templates are editor tooling — no public access at all.
- Grants: full CRUD for authenticated; service_role full access.
*/

CREATE TABLE IF NOT EXISTS public.block_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.block_templates ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.block_templates TO authenticated;
GRANT ALL ON public.block_templates TO service_role;

DROP POLICY IF EXISTS "Editorler sablonlari okur" ON public.block_templates;
CREATE POLICY "Editorler sablonlari okur"
ON public.block_templates FOR SELECT
TO authenticated
USING (is_editor());

DROP POLICY IF EXISTS "Editorler sablon ekler" ON public.block_templates;
CREATE POLICY "Editorler sablon ekler"
ON public.block_templates FOR INSERT
TO authenticated
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler sablon gunceller" ON public.block_templates;
CREATE POLICY "Editorler sablon gunceller"
ON public.block_templates FOR UPDATE
TO authenticated
USING (is_editor())
WITH CHECK (is_editor());

DROP POLICY IF EXISTS "Editorler sablon siler" ON public.block_templates;
CREATE POLICY "Editorler sablon siler"
ON public.block_templates FOR DELETE
TO authenticated
USING (is_editor());
