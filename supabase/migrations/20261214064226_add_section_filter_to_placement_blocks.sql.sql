/*
# Add section filter to placement_blocks

1. Modified Tables
- `placement_blocks`
  - `section_filter` (text, not null, default ''): which news section the block
    appears in. Empty string = all sections (block shows on every article).
    Otherwise a section value ('manset', 'gundem', 'piyasalar', 'analiz',
    'gastro', 'global', 'iklim') — the block then renders only on articles in
    that section. The CHECK constraint lists the valid values plus ''.

2. Purpose
- Editors can scope an image/video block to a specific bulletin/section
  (e.g. a market-report banner only on Piyasalar articles) instead of
  site-wide placement.

3. Security
- No RLS changes: the table already has RLS with public read and
  editor-only writes; the new column follows the same grants.
*/

ALTER TABLE public.placement_blocks
  ADD COLUMN IF NOT EXISTS section_filter text NOT NULL DEFAULT '';

ALTER TABLE public.placement_blocks
  ADD CONSTRAINT placement_blocks_section_filter_check
  CHECK (section_filter IN ('', 'manset', 'gundem', 'piyasalar', 'analiz', 'gastro', 'global', 'iklim'));
