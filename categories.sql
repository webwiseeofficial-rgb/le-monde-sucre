create table categories (
  id int generated always as identity primary key,
  nom text not null unique);
alter table categories enable row level security;
create policy lire on categories for select using (true);
create policy gerer on categories for all using (is_admin()) with check (is_admin());
grant select on categories to anon, authenticated;
grant insert, delete on categories to authenticated;
insert into categories (nom) values ('Bonbons'),('Chocolats'),('Biscuits'),('Chips'),('Boissons'),('Fruits secs'),('Café');
