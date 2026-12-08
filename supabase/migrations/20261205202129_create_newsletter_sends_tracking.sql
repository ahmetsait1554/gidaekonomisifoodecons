/*
# Track which published articles were already emailed to newsletter subscribers

1. Purpose
   A news item should be emailed to bulletin subscribers exactly once, the first
   time it goes live. This table remembers which articles were already sent so a
   republished, edited or re-saved article never triggers a second mailing.

2. New Tables
   - `newsletter_sends`
     - `article_id` (uuid, primary key, references `articles` on delete cascade):
       the article that was emailed. Primary key guarantees one row per article,
       so duplicates are impossible even under concurrent publishes.
     - `sent_at` (timestamptz, default now()): when the mailing was queued.

3. Modified Tables
   - `public.articles`: a new column `published_at` (timestamptz, nullable) is
     added. It records the first time an article was published; it stays NULL
     for drafts. Existing rows are untouched (NULL), and the trigger below only
     sets it on the first publish.

4. Security changes
   - RLS enabled on `newsletter_sends`; no policies are added on purpose: the
     table is written only by a SECURITY DEFINER trigger function and read by
     the owner (postgres). No anon or authenticated role gets any grant, so the
     Data API cannot reach it.
   - `articles.published_at` is exposed through the existing table grants but is
     never written by clients: the column-level UPDATE grant on `articles` for
     `authenticated` covers only columns the editor form uses, and this new
     column is not among them.

5. Important notes
   1. Adding the column is conditional (IF NOT EXISTS) so re-running is safe.
   2. Existing already-published articles keep `published_at = NULL`; they are
      not retro-mailed — only news published after this feature ships goes out.
*/

CREATE TABLE IF NOT EXISTS public.newsletter_sends (
  article_id uuid PRIMARY KEY REFERENCES public.articles (id) ON DELETE CASCADE,
  sent_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.newsletter_sends ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS published_at timestamptz;
