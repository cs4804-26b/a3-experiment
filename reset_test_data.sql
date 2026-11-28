-- Deletes all experiment responses and participants. Run only on test data.
begin;

truncate table public.responses, public.participants;
alter sequence public.participant_number_seq restart with 1;

commit;
