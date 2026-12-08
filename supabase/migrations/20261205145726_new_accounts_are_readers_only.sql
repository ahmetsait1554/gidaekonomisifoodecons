/*
# New accounts are always readers, and the signup routine is not callable from the internet

1. Problem
   `handle_new_user()` granted the 'editor' role to a new account whenever no
   editor profile existed. That made a privilege depend on a losable data
   condition: if the editor row were ever deleted, the next stranger to sign up
   would own the site. The function was also left with the default EXECUTE grant
   to PUBLIC, so it was reachable at /rest/v1/rpc/handle_new_user.

2. Modified functions
   - `public.handle_new_user()` now always inserts `role = 'reader'`. It keeps
     SECURITY DEFINER and `SET search_path = public` so the trigger still writes
     the profile row on signup.

3. Security changes
   - Revoke EXECUTE on `handle_new_user()` from PUBLIC, `anon` and `authenticated`.
     Triggers do not check EXECUTE, so signup keeps working.

4. Notes
   1. No existing profile row is changed: the current editor keeps the editor role.
   2. Promoting an account to editor is from now on a deliberate server-side action.
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO profiles (id, role, display_name)
  VALUES (
    NEW.id,
    'reader',
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
