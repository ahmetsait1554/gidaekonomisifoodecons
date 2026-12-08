/*
# A comment is bound to the session that wrote it, and comment text is bounded

1. Problem
   The comment insert check validated only that the article was published. The
   `user_id` column was accepted straight from the request, so a caller could file
   a comment under another account's id (and that account could then delete it).
   `content` and `author_name` had no length limit, so the public comment endpoint
   accepted arbitrarily large text.

2. Modified tables
   - `public.comments`
     - `user_id` now defaults to `auth.uid()`, so a signed-in writer is recorded
       from the session instead of from the request body.
     - `comments_content_len`: `content` must be 1 to 2000 characters.
     - `comments_author_name_len`: `author_name` must be 1 to 80 characters.

3. Security changes
   - The INSERT policy "Herkes yorum yapabilir" now additionally requires
     `user_id IS NULL OR user_id = auth.uid()`, so nobody can attribute a comment
     to another account. Anonymous readers keep commenting with a NULL `user_id`.
   - Revoke UPDATE on `public.comments` from `anon` and `authenticated`: no UPDATE
     policy exists, so the privilege was unusable and unintended.

4. Notes
   1. Constraints are added NOT VALID so existing rows are never rejected; they
      apply to every new comment.
   2. Reading, posting and the two delete paths (own comment, editor) are unchanged.
*/

ALTER TABLE public.comments ALTER COLUMN user_id SET DEFAULT auth.uid();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'comments_content_len' AND conrelid = 'public.comments'::regclass
  ) THEN
    ALTER TABLE public.comments
      ADD CONSTRAINT comments_content_len
      CHECK (char_length(content) BETWEEN 1 AND 2000) NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'comments_author_name_len' AND conrelid = 'public.comments'::regclass
  ) THEN
    ALTER TABLE public.comments
      ADD CONSTRAINT comments_author_name_len
      CHECK (char_length(author_name) BETWEEN 1 AND 80) NOT VALID;
  END IF;
END $$;

DROP POLICY IF EXISTS "Herkes yorum yapabilir" ON public.comments;

CREATE POLICY "Herkes yorum yapabilir"
ON public.comments FOR INSERT
TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM articles a
    WHERE a.id = comments.article_id AND a.published = true
  )
  AND (user_id IS NULL OR user_id = auth.uid())
);

REVOKE UPDATE ON public.comments FROM anon;
REVOKE UPDATE ON public.comments FROM authenticated;
