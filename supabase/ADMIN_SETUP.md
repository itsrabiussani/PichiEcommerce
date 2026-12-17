# Supabase Initial Admin User Setup Guide (PichiPie Store)

Follow these SQL steps to create your initial administrator user in Supabase.

## Option 1: Execute SQL in Supabase SQL Editor

Run the following SQL snippet in the **Supabase Dashboard -> SQL Editor**:

```sql
-- 1. Create initial Admin Auth User in auth.users
-- Note: Replace 'admin@pichipie.com' and your chosen password hash if inserting directly, 
-- OR create the user via Supabase Dashboard -> Authentication -> Users first.

-- Example: If user created via Authentication dashboard with email 'admin@pichipie.com':
INSERT INTO public.admin_users (id, email, role)
SELECT id, email, 'admin'::admin_role
FROM auth.users
WHERE email = 'admin@pichipie.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';
```

## Option 2: Supabase CLI Local Setup

If running local Supabase:

```bash
# Add admin user entry matching auth user UUID
psql "postgresql://postgres:postgres@localhost:54322/postgres" -c "
  INSERT INTO admin_users (id, email, role)
  VALUES ('00000000-0000-0000-0000-000000000099', 'admin@pichipie.com', 'admin')
  ON CONFLICT (id) DO NOTHING;
"
```

## Admin Portal Access

- **URL**: `http://localhost:5173/` (Navigate to **Admin Login** in the header or append `#admin` to the URL)
- **Email**: `admin@pichipie.com` (or the email you inserted into `auth.users` and `public.admin_users`)
- **Password**: `<your-chosen-strong-password>` (set when creating the user in Supabase Auth)
