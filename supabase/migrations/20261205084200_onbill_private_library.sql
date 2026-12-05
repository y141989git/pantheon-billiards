-- Apply only to the dedicated OnBill Supabase project.
begin;
create table public.onbill_private_library (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item_id uuid not null,
  kind text not null check (kind in ('favorite_shot','practice_task')),
  created_at timestamptz not null default now(),
  content jsonb not null check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 131072),
  primary key (owner_id, kind, item_id)
);
create index onbill_private_library_order_idx
  on public.onbill_private_library (owner_id, kind, created_at desc);

alter table public.onbill_private_library enable row level security;
revoke all on public.onbill_private_library from public, anon, authenticated;
grant select, delete on public.onbill_private_library to authenticated;
grant insert (item_id, kind, content), update (content)
  on public.onbill_private_library to authenticated;

create policy "Read own OnBill items" on public.onbill_private_library
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Insert own OnBill items" on public.onbill_private_library
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Edit own OnBill items" on public.onbill_private_library
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own OnBill items" on public.onbill_private_library
  for delete to authenticated using ((select auth.uid()) = owner_id);
commit;
