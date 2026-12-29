-- Embervale database schema.
-- Run this in the Supabase dashboard: SQL Editor -> New query -> Run.

-- One save per player key or account. The game server reads and writes this
-- table with the service role key.
create table if not exists public.player_progress (
  player_key text primary key,
  name text not null default 'Traveler',
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Username and password accounts. Passwords are stored only as salted scrypt
-- hashes created by the game server. Plain passwords are never saved.
create table if not exists public.player_accounts (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  username_lower text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Login sessions. Only a SHA-256 hash of each random session token is stored.
create table if not exists public.player_sessions (
  token_hash text primary key,
  account_id uuid not null references public.player_accounts(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Keep every table private. The server uses the service role key, which
-- bypasses row level security. Browsers never get a database key.
alter table public.player_progress enable row level security;
alter table public.player_accounts enable row level security;
alter table public.player_sessions enable row level security;

-- Let the server's service role read and write these private tables.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.player_progress to service_role;
grant select, insert, update, delete on public.player_accounts to service_role;
grant select, insert, update, delete on public.player_sessions to service_role;
