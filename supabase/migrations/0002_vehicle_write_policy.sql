create policy "authenticated users manage vehicles" on vehicles for insert to authenticated
  with check (true);

create policy "authenticated users update vehicles" on vehicles for update to authenticated
  using (true);
