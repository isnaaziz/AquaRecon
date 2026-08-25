create extension if not exists "pgcrypto";

create type role as enum ('farm', 'cold_storage', 'supervisor');
create type shipment_status as enum ('sent', 'received', 'verified');

create table farms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null
);

create table cages (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms(id) on delete restrict,
  code text unique not null
);

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  plate_number text not null
);

create table cold_storages (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role role not null,
  farm_id uuid references farms(id),
  cold_storage_id uuid references cold_storages(id)
);

create table shipments (
  id uuid primary key default gen_random_uuid(),
  surat_jalan text unique not null,
  cage_id uuid not null references cages(id) on delete restrict,
  vehicle_id uuid not null references vehicles(id) on delete restrict,
  driver_name text not null,
  kenek_name text,
  sent_count int not null check (sent_count > 0),
  sent_weight_kg numeric(10, 1) not null check (sent_weight_kg > 0),
  departed_at timestamptz not null,
  destination_cold_storage_id uuid not null references cold_storages(id) on delete restrict,
  status shipment_status not null default 'sent',

  received_count int check (received_count >= 0),
  received_weight_kg numeric(10, 1) check (received_weight_kg >= 0),
  dead_count int check (dead_count >= 0),
  dead_weight_kg numeric(10, 1) check (dead_weight_kg >= 0),
  received_at timestamptz,
  received_by uuid references profiles(id),

  reason text,
  verified_by uuid references profiles(id),
  verified_at timestamptz,

  diff_count int generated always as (received_count - sent_count) stored,
  avg_weight_gr numeric generated always as (
    case when received_count is null or received_count = 0 then null
    else received_weight_kg * 1000 / received_count end
  ) stored,
  mortality_pct numeric generated always as (
    case when received_count is null or received_count = 0 then null
    else dead_count::numeric / received_count * 100 end
  ) stored,

  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

create index shipments_status_idx on shipments(status);
create index shipments_destination_idx on shipments(destination_cold_storage_id);
create index shipments_departed_at_idx on shipments(departed_at);

create function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'farm');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

create function guard_shipment_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_role role;
begin
  select role into actor_role from profiles where id = auth.uid();

  if actor_role = 'farm' then
    if new.received_count is distinct from old.received_count
      or new.received_weight_kg is distinct from old.received_weight_kg
      or new.dead_count is distinct from old.dead_count
      or new.dead_weight_kg is distinct from old.dead_weight_kg
      or new.status is distinct from old.status
      or new.reason is distinct from old.reason
    then
      raise exception 'Petugas farm tidak dapat mengubah sisi cold storage';
    end if;
  end if;

  if actor_role = 'cold_storage' then
    if old.status <> 'sent'
      or new.surat_jalan is distinct from old.surat_jalan
      or new.cage_id is distinct from old.cage_id
      or new.sent_count is distinct from old.sent_count
      or new.sent_weight_kg is distinct from old.sent_weight_kg
    then
      raise exception 'Petugas cold storage hanya dapat mengisi penerimaan pada surat jalan berstatus sent';
    end if;
    new.status := 'received';
  end if;

  if actor_role = 'supervisor' then
    if new.status = 'verified' and old.status <> 'received' then
      raise exception 'Hanya surat jalan berstatus received yang dapat diverifikasi';
    end if;
  end if;

  return new;
end;
$$;

create trigger shipments_guard_update
  before update on shipments
  for each row execute function guard_shipment_update();

alter table farms enable row level security;
alter table cages enable row level security;
alter table vehicles enable row level security;
alter table cold_storages enable row level security;
alter table profiles enable row level security;
alter table shipments enable row level security;

create policy "read reference data" on farms for select to authenticated using (true);
create policy "read reference data" on cages for select to authenticated using (true);
create policy "read reference data" on vehicles for select to authenticated using (true);
create policy "read reference data" on cold_storages for select to authenticated using (true);

create policy "read own profile" on profiles for select to authenticated using (id = auth.uid());

create policy "read all shipments" on shipments for select to authenticated using (true);

create policy "farm creates own shipments" on shipments for insert to authenticated
  with check (
    created_by = auth.uid()
    and cage_id in (
      select c.id from cages c
      join profiles p on p.farm_id = c.farm_id
      where p.id = auth.uid() and p.role = 'farm'
    )
  );

create policy "farm and cold storage update shipments" on shipments for update to authenticated
  using (
    exists (
      select 1 from profiles p
      where p.id = auth.uid()
        and (
          p.role = 'supervisor'
          or (p.role = 'farm' and created_by = auth.uid())
          or (p.role = 'cold_storage' and destination_cold_storage_id = p.cold_storage_id)
        )
    )
  );
