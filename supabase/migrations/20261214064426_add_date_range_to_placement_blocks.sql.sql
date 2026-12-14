/*
# Add publish date range to placement_blocks

1. Modified Tables
- `placement_blocks`
  - `starts_at` (timestamptz, nullable): when the block becomes visible.
    NULL = starts immediately (no start limit).
  - `ends_at` (timestamptz, nullable): when the block stops being visible.
    NULL = never expires (no end limit).

2. Purpose
- Editors can schedule blocks to run only between specific dates — e.g. a
  campaign banner visible for one week — without manually toggling the
  active flag. The reading page filters on the current time at render;
  the `active` flag remains the master on/off switch on top of the window.

3. Security
- No RLS changes: the table already has RLS with public read and
  editor-only writes; the new columns follow the same grants.
*/

ALTER TABLE public.placement_blocks
  ADD COLUMN IF NOT EXISTS starts_at timestamptz,
  ADD COLUMN IF NOT EXISTS ends_at timestamptz;
