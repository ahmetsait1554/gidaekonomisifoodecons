/*
# Add "iklim" (İklim Adaptasyonu) section to articles

1. Modified Tables
- `articles`: the `section` column's CHECK constraint now also allows 'iklim'
  (İklim Adaptasyonu), alongside the existing values
  (manset, gundem, piyasalar, analiz, gastro, global).

2. Security
- No RLS changes: existing article policies and grants already cover the new value.

3. Important Notes
- No data loss: the constraint is dropped and re-created with the wider value list;
  existing rows are untouched.
- Idempotent: uses a conditional DO block keyed on the constraint definition.
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'articles_section_check'
      AND check_clause NOT LIKE '%iklim%'
  ) OR NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'articles_section_check'
      AND check_clause LIKE '%iklim%'
  ) THEN
    IF EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conname = 'articles_section_check' AND conrelid = 'articles'::regclass
    ) THEN
      ALTER TABLE articles DROP CONSTRAINT articles_section_check;
    END IF;
    ALTER TABLE articles ADD CONSTRAINT articles_section_check
      CHECK (section IN ('manset', 'gundem', 'piyasalar', 'analiz', 'gastro', 'global', 'iklim'));
  END IF;
END $$;
