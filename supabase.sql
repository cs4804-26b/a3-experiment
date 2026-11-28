-- Run after creating the participants and responses tables.
begin;

create sequence if not exists public.participant_number_seq;
lock table public.participants in access exclusive mode;

-- Advance past any participant IDs created before automatic assignment.
select setval('public.participant_number_seq', greatest(
  (select last_value from public.participant_number_seq),
  (select coalesce(max(substring(participant_id from '^P([0-9]+)$')::bigint), 0)
   from public.participants)
))
where exists (select 1 from public.participants where participant_id ~ '^P[0-9]+$');

create or replace function public.start_experiment(session_token uuid)
returns text
language plpgsql
set search_path = ''
as $$
declare
  assigned_id text;
  participant_number text;
begin
  -- A retried request with the same browser token returns the same ID.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(session_token::text, 0));
  select participant_id into assigned_id
  from public.participants where invite_token = session_token;
  if found then
    return assigned_id;
  end if;

  participant_number := nextval('public.participant_number_seq')::text;
  assigned_id := 'P' || lpad(participant_number, greatest(2, length(participant_number)), '0');
  insert into public.participants (participant_id, invite_token)
  values (assigned_id, session_token);
  return assigned_id;
end;
$$;

create or replace function public.submit_experiment(session_token uuid, trial_rows jsonb)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  participant public.participants%rowtype;
begin
  select * into participant
  from public.participants where invite_token = session_token
  for update;
  if not found then
    return false;
  end if;
  if participant.completed_at is not null then
    return true;
  end if;

  insert into public.responses (
    participant_id, trial, chart_type, "values", marked_index_1, marked_index_2,
    true_percent, reported_percent, absolute_error, log2_error
  )
  select participant.participant_id, trial, chart_type, "values", marked_index_1,
    marked_index_2, true_percent, reported_percent, absolute_error, log2_error
  from jsonb_populate_recordset(null::public.responses, trial_rows);

  update public.participants set completed_at = now()
  where participant_id = participant.participant_id;
  return true;
end;
$$;

revoke all on function public.start_experiment(uuid),
  public.submit_experiment(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.start_experiment(uuid),
  public.submit_experiment(uuid, jsonb) to service_role;
grant usage on sequence public.participant_number_seq to service_role;
grant insert on public.participants to service_role;

commit;
