drop trigger if exists shipments_guard_update on shipments;
drop function if exists guard_shipment_update();

drop policy if exists "farm creates own shipments" on shipments;
drop policy if exists "farm and cold storage update shipments" on shipments;
drop policy if exists "supervisor manages farms" on farms;
drop policy if exists "supervisor manages cages" on cages;
drop policy if exists "supervisor manages cold storages" on cold_storages;
drop policy if exists "authenticated users manage vehicles" on vehicles;
drop policy if exists "authenticated users update vehicles" on vehicles;

create type role_new as enum ('admin', 'manager', 'supervisor', 'user');

alter table profiles alter column role drop default;
alter table profiles alter column role type role_new using (
  case role::text
    when 'supervisor' then 'supervisor'
    else 'user'
  end
)::role_new;

drop type role;
alter type role_new rename to role;

alter table profiles drop column if exists farm_id;
alter table profiles drop column if exists cold_storage_id;

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'user');
  return new;
end;
$$;

create policy "editors create shipments" on shipments for insert to authenticated
  with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor'))
  );

create policy "editors update shipments" on shipments for update to authenticated
  using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor'))
  )
  with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor'))
  );

create policy "editors manage farms" on farms for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')));

create policy "editors manage cages" on cages for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')));

create policy "editors manage cold storages" on cold_storages for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')));

create policy "editors manage vehicles" on vehicles for insert to authenticated
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')));

create policy "editors update vehicles" on vehicles for update to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'manager', 'supervisor')));
