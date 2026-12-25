begin;

create table public.education_inquiries (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  request_digest text not null,
  submitted_at timestamptz not null default now(),
  consent_version text not null,
  inquiry jsonb not null,
  status text not null default 'new' check (status in ('new','reviewing','contacted','closed')),
  internal_note text not null default '' check (length(internal_note) <= 5000),
  notified_at timestamptz,
  notify_after timestamptz not null default now(),
  notify_attempts integer not null default 0
);
create index education_pending_notifications on public.education_inquiries (notify_after) where notified_at is null;
create table public.education_inquiry_limits (
  bucket text primary key,
  window_start timestamptz not null,
  hits integer not null
);
alter table public.education_inquiries enable row level security;
alter table public.education_inquiry_limits enable row level security;
revoke all on public.education_inquiries, public.education_inquiry_limits from public, anon, authenticated;
grant select, update (status, internal_note) on public.education_inquiries to authenticated;
grant select, insert, update on public.education_inquiries, public.education_inquiry_limits to service_role;
create policy education_inquiry_operator_read on public.education_inquiries for select to authenticated
  using ((auth.jwt()->'app_metadata'->'education_inquiry_admin') = 'true'::jsonb);
create policy education_inquiry_operator_update on public.education_inquiries for update to authenticated
  using ((auth.jwt()->'app_metadata'->'education_inquiry_admin') = 'true'::jsonb)
  with check ((auth.jwt()->'app_metadata'->'education_inquiry_admin') = 'true'::jsonb);

create function public.submit_education_inquiry(p_request_id uuid, p_digest text, p_inquiry jsonb,
  p_consent text, p_phone_bucket text, p_client_bucket text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  receipt uuid;
  prior_digest text;
  bucket_key text;
  hits_in_window integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 0));
  select id, request_digest into receipt, prior_digest from public.education_inquiries where request_id = p_request_id;
  if found then
    if prior_digest <> p_digest then raise exception using errcode = 'PT409', message = 'Request ID conflict'; end if;
    return receipt;
  end if;
  foreach bucket_key in array array[p_phone_bucket, p_client_bucket] loop
    if bucket_key is null then continue; end if;
    insert into public.education_inquiry_limits as limits values (bucket_key, now(), 1)
    on conflict (bucket) do update set
      hits = case when limits.window_start <= now() - interval '10 minutes' then 1 else limits.hits + 1 end,
      window_start = case when limits.window_start <= now() - interval '10 minutes' then now() else limits.window_start end
    returning hits into hits_in_window;
    if hits_in_window > (case when bucket_key = p_phone_bucket then 3 else 15 end) then
      raise exception using errcode = 'PT429', message = 'Rate limit reached';
    end if;
  end loop;
  insert into public.education_inquiries (request_id, request_digest, inquiry, consent_version)
    values (p_request_id, p_digest, p_inquiry, p_consent) returning id into receipt;
  return receipt;
end;
$$;

create function public.claim_education_notifications()
returns table (id uuid, attempt integer) language sql security invoker set search_path = '' as $$
  update public.education_inquiries as inquiry
    set notify_after = now() + interval '5 minutes', notify_attempts = inquiry.notify_attempts + 1
    where inquiry.id in (
      select queued.id from public.education_inquiries as queued
      where queued.notified_at is null and queued.notify_after <= now() and queued.notify_attempts < 10
      order by queued.notify_after limit 10 for update skip locked
    )
    returning inquiry.id, inquiry.notify_attempts;
$$;
revoke execute on function public.submit_education_inquiry(uuid,text,jsonb,text,text,text),
  public.claim_education_notifications() from public, anon, authenticated;
grant execute on function public.submit_education_inquiry(uuid,text,jsonb,text,text,text),
  public.claim_education_notifications() to service_role;

commit;
