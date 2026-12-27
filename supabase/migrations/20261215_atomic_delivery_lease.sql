-- A database lease replaces the non-atomic workflow-static-data gate.
-- The delivery workflow timeout must remain shorter than the lease duration.
create table if not exists public.viral_delivery_leases (
  scope text primary key,
  owner_id text not null,
  expires_at timestamptz not null
);
alter table public.viral_delivery_leases enable row level security;
revoke all on public.viral_delivery_leases from public, anon, authenticated, service_role;

create or replace function public.acquire_viral_delivery_lease(
  p_scope text, p_owner text, p_ttl integer default 1800
) returns jsonb language sql security definer
set search_path = public, pg_temp
as $$
  with acquired as (
    insert into public.viral_delivery_leases as leases(scope,owner_id,expires_at)
    values(p_scope,p_owner,now()+make_interval(secs=>least(3600,greatest(1,p_ttl))))
    on conflict(scope) do update
      set owner_id=excluded.owner_id,expires_at=excluded.expires_at
      where leases.expires_at<=now() or leases.owner_id=excluded.owner_id
    returning owner_id
  )
  select jsonb_build_object('acquired',exists(select 1 from acquired),'owner_id',p_owner);
$$;

create or replace function public.release_viral_delivery_lease(p_scope text,p_owner text)
returns jsonb language sql security definer
set search_path = public, pg_temp
as $$
  with released as (
    delete from public.viral_delivery_leases
    where scope=p_scope and owner_id=p_owner returning scope
  )
  select jsonb_build_object('released',exists(select 1 from released));
$$;
revoke all on function public.acquire_viral_delivery_lease(text,text,integer) from public,anon,authenticated;
revoke all on function public.release_viral_delivery_lease(text,text) from public,anon,authenticated;
grant execute on function public.acquire_viral_delivery_lease(text,text,integer) to service_role;
grant execute on function public.release_viral_delivery_lease(text,text) to service_role;
