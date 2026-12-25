-- Applied to the Supabase project "zuzanamichal" (eu-central-1).
-- One row per household. Guests never touch the table directly: they go
-- through the security-definer functions below, keyed by a secret edit token.
create table public.rsvp (
    id uuid primary key default gen_random_uuid(),
    edit_token uuid not null unique default gen_random_uuid(),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    attending boolean not null,
    signed_name text not null check (length(signed_name) between 1 and 120),
    message text not null default '' check (length(message) <= 2000),
    guests jsonb not null check (jsonb_typeof(guests) = 'array' and jsonb_array_length(guests) between 1 and 20 and length(guests::text) <= 20000),
    consent boolean not null default false
);

-- Who may read the answers (the couple). Add rows in the dashboard or SQL.
create table public.admins (email text primary key);

alter table public.rsvp enable row level security;
alter table public.admins enable row level security;

create policy "admins read rsvp" on public.rsvp for select to authenticated
    using ((auth.jwt() ->> 'email') in (select email from public.admins));
create policy "admins see themselves" on public.admins for select to authenticated
    using (email = (auth.jwt() ->> 'email'));

revoke all on public.rsvp from anon;
revoke all on public.admins from anon;

create function public.submit_rsvp(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
    insert into public.rsvp (attending, signed_name, message, guests, consent)
    values ((p->>'attending')::boolean, trim(p->>'signedName'), coalesce(p->>'message', ''), p->'guests', coalesce((p->>'consent')::boolean, false))
    returning edit_token into t;
    return t;
end $$;

create function public.get_rsvp(token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
    select jsonb_build_object('attending', attending, 'signedName', signed_name, 'message', message, 'guests', guests, 'consent', consent)
    from public.rsvp where edit_token = token
$$;

create function public.update_rsvp(token uuid, p jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
    update public.rsvp set
        attending = (p->>'attending')::boolean,
        signed_name = trim(p->>'signedName'),
        message = coalesce(p->>'message', ''),
        guests = p->'guests',
        consent = coalesce((p->>'consent')::boolean, false),
        updated_at = now()
    where edit_token = token;
    return found;
end $$;

revoke execute on function public.submit_rsvp(jsonb), public.get_rsvp(uuid), public.update_rsvp(uuid, jsonb) from public;
grant execute on function public.submit_rsvp(jsonb), public.get_rsvp(uuid), public.update_rsvp(uuid, jsonb) to anon, authenticated;
