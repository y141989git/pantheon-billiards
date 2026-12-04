begin;

-- Account preferences only. Apply in the dedicated OnBill Supabase project.
create table public.onbill_preferences (
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  value text not null,
  primary key (user_id, name),
  constraint onbill_preference_allowed_name check (name in (
    'theme', 'lamp', 'lampStyle', 'lampTint', 'cloth', 'tableModel',
    'pocketProfile', 'pocketLabels', 'ballSet', 'cueFinish', 'cueSkin',
    'cueEquipment', 'railTheme', 'font', 'markings', 'cueHands', 'bridge',
    'spinEffect', 'motionTrail', 'trainingMarks', 'effects', 'audio',
    'reality', 'speedMode', 'tableGesture', 'tableGestureMode'
  )),
  constraint onbill_preference_allowed_length check (octet_length(value) between 1 and 256)
);

alter table public.onbill_preferences enable row level security;
revoke all on table public.onbill_preferences from public, anon, authenticated;
grant select, insert, update on table public.onbill_preferences to authenticated;

create policy onbill_preferences_read_own
on public.onbill_preferences for select to authenticated
using ((select auth.uid()) = user_id);

create policy onbill_preferences_insert_own
on public.onbill_preferences for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy onbill_preferences_update_own
on public.onbill_preferences for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

commit;
