/*
# Create market dipnots (winner/loser footnote)

1. New Tables
- `market_dipnots`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `dipnot` (text, not null) — footnote text shown under the "En Çok Kazananlar ve Kaybedenler" list on the Piyasa Verileri page (max 300 chars)
  - `created_at` (timestamptz, default now())

2. Security
- RLS enabled on `market_dipnots`.
- SELECT: public (anon + authenticated) — the footnote is published content.
- INSERT / DELETE: only editors, via the existing `is_editor()` SECURITY DEFINER helper.
- Grants: SELECT to anon, authenticated; INSERT (column-restricted to `dipnot`) and
  DELETE to authenticated (editors are authenticated).

3. Important Notes
- Idempotent: CREATE TABLE IF NOT EXISTS; policies dropped before create.
- The public page shows the most recent note; editors can delete older ones.
*/

CREATE TABLE IF NOT EXISTS market_dipnots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dipnot text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE market_dipnots ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON market_dipnots TO anon, authenticated;
GRANT INSERT (dipnot) ON market_dipnots TO authenticated;
GRANT DELETE ON market_dipnots TO authenticated;

DROP POLICY IF EXISTS "Anyone can read market dipnots" ON market_dipnots;
CREATE POLICY "Anyone can read market dipnots"
ON market_dipnots FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Editors can add market dipnots" ON market_dipnots;
CREATE POLICY "Editors can add market dipnots"
ON market_dipnots FOR INSERT
TO authenticated
WITH CHECK (is_editor() AND char_length(dipnot) BETWEEN 1 AND 300);

DROP POLICY IF EXISTS "Editors can delete market dipnots" ON market_dipnots;
CREATE POLICY "Editors can delete market dipnots"
ON market_dipnots FOR DELETE
TO authenticated
USING (is_editor());
