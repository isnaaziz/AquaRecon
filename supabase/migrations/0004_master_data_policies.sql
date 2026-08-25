create policy "supervisor manages farms" on farms for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'supervisor'))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'supervisor'));

create policy "supervisor manages cages" on cages for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'supervisor'))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'supervisor'));

create policy "supervisor manages cold storages" on cold_storages for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'supervisor'))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'supervisor'));
