/*
# Queue the bulletin email the first time a news item goes live

1. Purpose
   When an article becomes published for the first time, a database trigger
   enqueues a single asynchronous HTTP call (pg_net) to the
   `newsletter-broadcast` edge function, which fetches the article, personalizes
   nothing beyond the greeting, and emails it to every bulletin subscriber via
   Resend. The call is fire-and-forget: publishing never blocks or fails because
   of email sending.

2. New objects
   - `public.queue_newsletter_broadcast()` (SECURITY DEFINER, search_path
     pinned): the trigger function. Idempotent guard inside a transaction using
     an INSERT with ON CONFLICT DO NOTHING on `newsletter_sends` — if the
     article was already emailed, nothing is queued. Also stamps
     `articles.published_at` on the first publish.
   - Trigger `articles_newsletter_broadcast` on `public.articles` AFTER INSERT
     OR UPDATE OF published.

3. Security changes
   - `EXECUTE` on the function is revoked from PUBLIC, anon and authenticated:
     it is only callable by the trigger engine.
   - `newsletter_sends` has no client grants; the definer function writes it as
     the table owner.

4. Important notes
   1. The edge function URL is built from Supabase's own project host
      (SUPABASE_URL is not available inside SQL), so the service URL is stored
      as a one-row settings table populated here from `current_setting`
      considerations — in practice the function uses the project's public
      host: `https://<project-ref>.supabase.co/functions/v1/newsletter-broadcast`.
      This migration stores it in `public.app_settings` (created if missing) so
      it can be updated without touching code.
   2. Re-publishing an already-sent article never re-mails: the
      `newsletter_sends` primary key blocks it.
*/

CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);

INSERT INTO public.app_settings (key, value)
VALUES
  ('newsletter_function_url', 'https://foodecon.supabase.co/functions/v1/newsletter-broadcast'),
  ('newsletter_function_secret', '')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.queue_newsletter_broadcast()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_fn_url text;
  v_fn_secret text;
  v_payload jsonb;
BEGIN
  -- First publish only: stamp published_at once.
  IF NEW.published_at IS NULL THEN
    NEW.published_at = now();
  END IF;

  -- Only react to the transition unpublished -> published.
  IF NOT NEW.published THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.published THEN
    RETURN NEW;
  END IF;

  -- Claim the send: inserting here is the "not yet emailed" marker. If the row
  -- already exists, this article was mailed before and we do nothing.
  INSERT INTO public.newsletter_sends (article_id) VALUES (NEW.id)
  ON CONFLICT (article_id) DO NOTHING;
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  SELECT value INTO v_fn_url FROM public.app_settings WHERE key = 'newsletter_function_url';
  SELECT value INTO v_fn_secret FROM public.app_settings WHERE key = 'newsletter_function_secret';

  IF v_fn_url IS NULL OR v_fn_url = '' THEN
    RAISE WARNING 'newsletter_function_url is not configured; skipping broadcast for article %', NEW.id;
    RETURN NEW;
  END IF;

  v_payload = jsonb_build_object('article_id', NEW.id);

  PERFORM net.http_post(
    url := v_fn_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization',
      CASE WHEN v_fn_secret IS NOT NULL AND v_fn_secret <> ''
        THEN 'Bearer ' || v_fn_secret
        ELSE 'Bearer ' || COALESCE(current_setting('supabase_service_role_key', true), '')
      END
    ),
    body := v_payload,
    timeout_milliseconds := 5000
  );

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.queue_newsletter_broadcast() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS articles_newsletter_broadcast ON public.articles;

CREATE TRIGGER articles_newsletter_broadcast
AFTER INSERT OR UPDATE OF published ON public.articles
FOR EACH ROW
EXECUTE FUNCTION public.queue_newsletter_broadcast();
