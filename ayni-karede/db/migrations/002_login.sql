begin;
create table public.booth_attempts (
  fingerprint text primary key,
  failures integer not null check (failures >= 0),
  until_at timestamptz not null
);
create index booth_creator_idx on public.booth_sessions(creator, created_at desc);
revoke all on public.booth_attempts from public;
grant select, insert, update, delete on public.booth_attempts to booth_app;
commit;
