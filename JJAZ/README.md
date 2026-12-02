# AbilityConnect

AbilityConnect connects people with disabilities to inclusive learning,
training, and opportunities.

## Run locally

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` using the
project URL and anon/publishable key from the Supabase project settings. Never
put a Supabase service-role key in the browser app.

Apply the SQL files in `supabase/migrations/` in filename order using the
Supabase SQL Editor, then start the app:

```powershell
npm run dev
```

For email confirmation, set the Supabase Auth site URL to your local app URL
and add the deployed Vercel URL to its allowed redirect URLs.

The migration creates a profile for each new Auth user with the `beneficiary`
role by default. To promote the initial administrator, sign up that account
first, then run this once in the Supabase SQL Editor with its email address:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'admin@example.com'
);
```

Profile role changes are not granted to browser clients. Route guards provide
navigation behavior; Supabase Row Level Security remains the data access
boundary.
