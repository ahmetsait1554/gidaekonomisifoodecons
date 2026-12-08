/*
# Add chart types and market notes

1. Modified Tables
- `articles`: new column `chart_type` (text, not null, default 'alan').
  Allowed values: 'alan' (area chart, existing behavior), 'dikey' (vertical columns),
  'yatay' (horizontal bars), 'daire' (pie chart). Existing articles keep 'alan',
  so their rendering does not change.

2. New Tables
- `market_notes`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `note` (text, not null) — short market note for the Piyasalar section (max 200 chars)
  - `created_at` (timestamptz, default now())

3. Security
- `articles.chart_type`: no RLS change; existing article policies and grants already
  cover the new column (table-level UPDATE grant for editors).
- `market_notes`: RLS enabled.
  - SELECT: public (anon + authenticated) — notes are published content.
  - INSERT / DELETE: only editors, via the existing `is_editor()` helper.
  - Grants: SELECT to anon, authenticated; INSERT, DELETE to authenticated
    (editors are authenticated). Column-restricted INSERT (note only).

4. Important Notes
- Idempotent: conditional ADD COLUMN via DO block; policies dropped before create.
- `is_editor()` already exists from the profiles migration and is SECURITY DEFINER.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'articles' AND column_name = 'chart_type'
  ) THEN
    ALTER TABLE articles ADD COLUMN chart_type text NOT NULL DEFAULT 'alan';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS market_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE market_notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON market_notes TO anon, authenticated;
GRANT INSERT (note) ON market_notes TO authenticated;
GRANT DELETE ON market_notes TO authenticated;

DROP POLICY IF EXISTS "Anyone can read market notes" ON market_notes;
CREATE POLICY "Anyone can read market notes"
ON market_notes FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Editors can add market notes" ON market_notes;
CREATE POLICY "Editors can add market notes"
ON market_notes FOR INSERT
TO authenticated
WITH CHECK (is_editor() AND char_length(note) BETWEEN 1 AND 200);

DROP POLICY IF EXISTS "Editors can delete market notes" ON market_notes;
CREATE POLICY "Editors can delete market notes"
ON market_notes FOR DELETE
TO authenticated
USING (is_editor());
