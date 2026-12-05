-- Run only against an isolated OnBill test database after applying migration.
-- Synthetic test users and data are rolled back; no email is sent.
begin;
insert into auth.users (id, email) values
 ('a1000000-0000-4000-8000-000000000001', 'onbill-alpha@example.invalid'),
 ('a1000000-0000-4000-8000-000000000002', 'onbill-beta@example.invalid');
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
insert into public.onbill_private_library (item_id,kind,content)
values ('b1000000-0000-4000-8000-000000000001','favorite_shot','{"name":"Alpha"}');
do $$begin
  if (select count(*) from public.onbill_private_library) <> 1 then
    raise exception 'Owner A cannot read own favorite';
  end if;
end$$;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000002',true);
do $$declare affected integer; begin
  if exists (select 1 from public.onbill_private_library) then
    raise exception 'Account B sees account A’s favorites';
  end if;
  update public.onbill_private_library set content='{"name":"Edited"}';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Account B changed account A’s favorite'; end if;
  delete from public.onbill_private_library;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Account B deleted account A’s favorite'; end if;
  begin
    insert into public.onbill_private_library(owner_id,item_id,kind,content) values (
      'a1000000-0000-4000-8000-000000000001',
      'b1000000-0000-4000-8000-000000000002','favorite_shot','{}');
    raise exception 'Account B could supply another owner ID';
  exception when insufficient_privilege then null;
  end;
end$$;
insert into public.onbill_private_library(item_id,kind,content)
values ('b1000000-0000-4000-8000-000000000001','favorite_shot','{"name":"Beta"}');
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
do $$begin
  if (select count(*) from public.onbill_private_library) <> 1
     or not exists (select 1 from public.onbill_private_library where content->>'name'='Alpha') then
    raise exception 'Account A sees unexpected data or its favorite was changed';
  end if;
end$$;
reset role;
set local role anon;
do $$begin
  begin
    perform 1 from public.onbill_private_library;
    raise exception 'Anonymous users may read favorites';
  exception when insufficient_privilege then null;
  end;
end$$;
rollback;
