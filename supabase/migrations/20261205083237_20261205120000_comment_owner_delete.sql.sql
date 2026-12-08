/*
# Allow comment authors to delete their own comments

1. Modified Tables
- `comments`: new column `user_id` (uuid, nullable, references auth.users, ON DELETE SET NULL).
  Filled automatically from the authenticated session when a signed-in user posts a
  comment. Anonymous (not signed-in) commenters keep NULL — they cannot be matched
  to an account later, so their comments can only be removed by editors.

2. Security
- RLS: no change to existing policies (public read on published articles' comments,
  public insert, editor delete). One new policy:
  - DELETE: authenticated users may delete comments they authored themselves
    (auth.uid() = user_id).
- Grants: DELETE on comments was already granted to authenticated; no change.

3. Important Notes
- Idempotent: conditional ADD COLUMN via DO block; policy dropped before create.
- ON DELETE SET NULL keeps the comment text if the account is deleted; it just loses
  its owner-delete path.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'comments' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE comments
      ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

DROP POLICY IF EXISTS "Kullanicilar kendi yorumunu siler" ON comments;
CREATE POLICY "Kullanicilar kendi yorumunu siler"
ON comments FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
