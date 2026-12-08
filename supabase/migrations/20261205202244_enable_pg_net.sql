/*
# Enable pg_net for asynchronous HTTP calls from triggers

1. Purpose
   The newsletter broadcast trigger calls the `newsletter-broadcast` edge
   function without blocking the editor's publish action. That requires the
   `pg_net` extension, which provides `net.http_post`.

2. Changes
   - Create extension `pg_net` in the `extensions` schema (Supabase convention),
     exposing `net.http_post` / `net.http_get`.

3. Important notes
   1. Idempotent: CREATE EXTENSION IF NOT EXISTS.
*/

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
