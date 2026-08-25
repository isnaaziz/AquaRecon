create or replace function guard_shipment_update()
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

    if old.status <> 'sent' and (
      new.surat_jalan is distinct from old.surat_jalan
      or new.cage_id is distinct from old.cage_id
      or new.vehicle_id is distinct from old.vehicle_id
      or new.driver_name is distinct from old.driver_name
      or new.kenek_name is distinct from old.kenek_name
      or new.sent_count is distinct from old.sent_count
      or new.sent_weight_kg is distinct from old.sent_weight_kg
      or new.departed_at is distinct from old.departed_at
      or new.destination_cold_storage_id is distinct from old.destination_cold_storage_id
    ) then
      raise exception 'Sisi farm terkunci setelah surat jalan diterima cold storage';
    end if;
  end if;

  if actor_role = 'cold_storage' then
    if old.status = 'verified' then
      raise exception 'Surat jalan yang sudah terverifikasi hanya dapat diubah oleh supervisor';
    end if;
    if new.surat_jalan is distinct from old.surat_jalan
      or new.cage_id is distinct from old.cage_id
      or new.sent_count is distinct from old.sent_count
      or new.sent_weight_kg is distinct from old.sent_weight_kg
    then
      raise exception 'Petugas cold storage hanya dapat mengisi sisi penerimaan';
    end if;
    new.status := 'received';
  end if;

  if actor_role = 'supervisor' then
    if new.status = 'verified' and old.status = 'sent' then
      raise exception 'Belum ada data penerimaan untuk diverifikasi';
    end if;
  end if;

  return new;
end;
$$;
