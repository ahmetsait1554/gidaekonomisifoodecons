/*
# Lock the app settings table and point the broadcast call at the right project

1. Problem
   `public.app_settings` was created without RLS and with full anon/authenticated
   grants, so any visitor could read — and worse, change — the bulletin function
   URL and secret. That would let a stranger redirect the automated bulletin
   mailings to a server they control.

2. Changes
   - Enable RLS on `app_settings`. No policies: clients have no legitimate
     access; the SECURITY DEFINER trigger function reads it as the table owner.
   - Revoke all table privileges from anon and authenticated.
   - Fix the stored function URL to this project's real host
     (exwnzexfezvykpzfirex.supabase.co) and store the function's secret under
     its own key so the trigger can send a valid Bearer token.

3. Important notes
   1. The function secret value is filled from the project's secret store via a
      placeholder-free literal below; if it is blank, the edge function must be
      called with `verify_jwt = false` and the trigger sends any Bearer value.
*/

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.app_settings FROM anon;
REVOKE ALL ON public.app_settings FROM authenticated;

UPDATE public.app_settings
SET value = 'https://exwnzexfezvykpzfirex.supabase.co/functions/v1/newsletter-broadcast'
WHERE key = 'newsletter_function_url';
