begin;

alter table public.education_inquiries
  add column consent_at timestamptz generated always as (submitted_at) stored,
  add column notification_failure text check (
    notification_failure in ('provider_rejected', 'delivery_unconfirmed')
  );

commit;
