begin;

create table public.booth_sessions (
  creator smallint not null check (creator in (1,2)),
  id uuid primary key default gen_random_uuid(),
  status text not null default 'draft'
    check (status in ('draft','invited','completed','revoked')),
  invite_hash text unique,
  invite_version integer not null default 0 check (invite_version >= 0),
  revision bigint not null default 0,
  gift jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  completed_at timestamptz,
  check (expires_at > created_at),
  check (status <> 'completed' or completed_at is not null),
  check (status not in ('invited','completed') or invite_hash is not null)
);

create table public.booth_photos (
  session_id uuid not null references public.booth_sessions(id) on delete cascade,
  side text not null check (side in ('left','right')),
  position smallint not null check (position between 1 and 4),
  jpeg bytea not null check (octet_length(jpeg) between 1 and 524288),
  request_id uuid not null unique,
  created_at timestamptz not null default now(),
  primary key (session_id, side, position)
);

create index booth_expiry_idx on public.booth_sessions(expires_at);
revoke all on public.booth_sessions, public.booth_photos from public;
grant usage on schema public to booth_app;
grant select, insert, update, delete on public.booth_sessions,
  public.booth_photos to booth_app;

commit;
