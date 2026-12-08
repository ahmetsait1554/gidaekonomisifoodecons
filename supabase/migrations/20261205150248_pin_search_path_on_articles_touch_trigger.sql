/*
# Pin the schema lookup path on the articles timestamp trigger

1. Problem
   `public.articles_touch_updated_at()` had no fixed `search_path`, so the names it
   resolves depend on the caller's session settings. This is the pattern the database
   linter flags as a mutable search path.

2. Changes
   - Recreate the function with the same body and `SET search_path = public, pg_temp`.
   - Behaviour is unchanged: it still stamps `updated_at` with `now()` on every row write.

3. Notes
   1. The trigger itself is untouched and keeps pointing at this function.
*/

CREATE OR REPLACE FUNCTION public.articles_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;
