-- Orders: a customer can create and read only their own orders.
-- Payment functions use the service role, so they are not affected.
alter table public.orders enable row level security;

create policy "Customers can create their own orders"
  on public.orders for insert
  to authenticated
  with check (user_id = auth.uid() and status = 'pending');

create policy "Customers can read their own orders"
  on public.orders for select
  to authenticated
  using (user_id = auth.uid());
