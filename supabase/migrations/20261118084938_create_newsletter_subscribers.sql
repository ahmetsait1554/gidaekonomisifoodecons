/*
# Create newsletter_subscribers table

1. New Tables
- `newsletter_subscribers`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `email` (text, unique, not null) — subscriber's e-mail address
  - `name` (text, null) — subscriber's full name, optional
  - `created_at` (timestamptz, default now()) — subscription time

2. Modified Tables
- none

3. Security
- Enable RLS on `newsletter_subscribers`.
- Grant INSERT to `anon, authenticated` (public subscribe form, no sign-in required).
- Grant SELECT to `service_role` only (edge function / admin reads; subscribers' e-mails are personal data and must not be publicly readable).
- Policies:
  - Public INSERT allowed (subscribe), WITH CHECK on valid-looking e-mail + optional name length cap.
  - No public SELECT/UPDATE/DELETE: nobody can read or modify other people's subscriptions through the Data API.

4. Important Notes
- Idempotent: CREATE TABLE IF NOT EXISTS; policies dropped before create.
- Duplicate e-mails are rejected by the UNIQUE constraint; the frontend treats that as "already subscribed".
*/

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

GRANT INSERT (email, name) ON newsletter_subscribers TO anon, authenticated;
GRANT SELECT ON newsletter_subscribers TO service_role;

DROP POLICY IF EXISTS "Public can subscribe" ON newsletter_subscribers;
CREATE POLICY "Public can subscribe"
ON newsletter_subscribers FOR INSERT
TO anon, authenticated
WITH CHECK (
  email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(email) <= 254
  AND (name IS NULL OR char_length(name) <= 80)
);
