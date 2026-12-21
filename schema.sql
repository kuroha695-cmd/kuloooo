create table if not exists public.fudiyu_leads (
 id uuid primary key, created_at timestamptz not null default now(),
 name text not null, company text not null, email text not null,
 country text, whatsapp text, qty text, message text, fabric text,
 status smallint default 0 check(status between 0 and 5)
);
alter table public.fudiyu_leads enable row level security;
revoke all on public.fudiyu_leads from anon, authenticated;
grant select,insert,update on public.fudiyu_leads to service_role;
