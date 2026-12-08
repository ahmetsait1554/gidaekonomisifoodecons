/*
# Make the editor role unwritable from the browser

1. Problem
   Any signed-in user could send an update to their own profile row setting
   `role` to 'editor', because the row-level policy authorized the row while the
   column grant covered every column, including `role`. `is_editor()` reads that
   same column, so this handed full editor power to any visitor who signed up.

2. Security changes
   - Revoke INSERT and UPDATE on `public.profiles` from `anon` and `authenticated`.
   - Re-grant UPDATE on the single column `display_name` to `authenticated`, which
     is the only profile field the application legitimately edits.
   - SELECT is left untouched, so the app keeps reading its own profile row and
     `getProfile()` continues to work.

3. Notes
   1. `role` is now settable only by the signup trigger (which runs as definer) and
      by privileged server-side roles. No existing profile row is modified.
   2. Profile rows are created by the `handle_new_user` trigger, which runs as
      SECURITY DEFINER and therefore does not need the revoked client INSERT grant.
*/

REVOKE INSERT, UPDATE ON public.profiles FROM anon;
REVOKE INSERT, UPDATE ON public.profiles FROM authenticated;

GRANT UPDATE (display_name) ON public.profiles TO authenticated;
