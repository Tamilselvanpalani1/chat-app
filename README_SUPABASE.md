Supabase setup and local test guide
=================================

1) Add server env vars
----------------------
Create `chat-app/.env.local` (do NOT commit) with these values from your Supabase project (Project → Settings → API):

```
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>   # server-only, secret
SUPABASE_ANON_KEY=<your-anon-key>                  # optional fallback
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
```

2) Install deps
--------------
From project root:

```bash
cd "chat-app"
npm install
```

3) Seed the database (creates rows)
----------------------------------
Run the included seed script using the server key:

```bash
cd "chat-app"
SUPABASE_URL=https://<your-project>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key> npm run seed
```

If successful, tables `subscriptions`, `tasks`, and `receivables` will contain sample rows.

4) Run dev server and test
--------------------------
Start the Next dev server:

```bash
npm run dev
```

Then test the chat API:

```bash
curl -s -X POST http://localhost:3000/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"Show me the subscriptions that are going to end within a week in LLC"}' | jq
```

5) Notes
--------
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret. Rotate if exposed.
- If you only set `NEXT_PUBLIC_*` env vars, server-side APIs will fall back to in-memory data unless you set `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_ANON_KEY`.
