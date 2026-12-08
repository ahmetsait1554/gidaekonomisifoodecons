/*
# Remove write privileges that unauthenticated visitors never needed

1. Problem
   The `anon` role held INSERT, UPDATE and DELETE on `public.articles`, covering
   every column. Row level security blocked those requests because all write
   policies on the table are editor-only and scoped to `authenticated`, but the
   privilege itself was never intended and removes the second layer of defence.

2. Security changes
   - Revoke INSERT, UPDATE, DELETE on `public.articles` from `anon`.
   - SELECT for `anon` is deliberately kept: it is how visitors read published news.
   - `authenticated` keeps its write privileges, which remain gated by `is_editor()`.

3. Notes
   1. No application behaviour changes: the site writes articles only from the
      editor panel with a signed-in editor session.
*/

REVOKE INSERT, UPDATE, DELETE ON public.articles FROM anon;
