-- À exécuter une fois : Supabase > SQL Editor > New query > Run
create table admins (user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public
as $$ select exists(select 1 from admins where user_id = auth.uid()) $$;

create table products (
  id text primary key default gen_random_uuid()::text,
  nom text not null, cat text not null, prix int not null default 0, image text, description text,
  stock boolean not null default true, nouveau boolean not null default false,
  accueil boolean not null default false, created_at timestamptz not null default now());

create table contacts (
  id int primary key check (id = 1),
  telephone text, whatsapp text, email text, instagram text, tiktok text, snapchat text, maps text);

create table events (
  id bigint generated always as identity primary key,
  type text not null check (type in ('visite','produit','panier','whatsapp')),
  product_id text check (length(product_id) < 80),
  created_at timestamptz not null default now());

alter table products enable row level security;
alter table contacts enable row level security;
alter table events enable row level security;
create policy lire on products for select using (true);
create policy gerer on products for all using (is_admin()) with check (is_admin());
create policy lire on contacts for select using (true);
create policy gerer on contacts for all using (is_admin()) with check (is_admin());
create policy ajouter on events for insert with check (true);
create policy lire on events for select using (is_admin());
grant select on products, contacts to anon, authenticated;
grant insert, update, delete on products, contacts to authenticated;
grant insert on events to anon, authenticated;
grant select on events to authenticated;

create function stats(jours int) returns json language sql stable as $$
  with e as (select * from events where created_at > now() - make_interval(days => jours))
  select json_build_object(
    'totaux', (select coalesce(json_object_agg(type, n), '{}') from (select type, count(*) n from e group by type) t),
    'jours', (select coalesce(json_agg(d order by jour), '[]') from
       (select created_at::date jour, count(*) n from e where type='visite' group by 1) d),
    'top', (select coalesce(json_agg(p order by vues desc), '[]') from
       (select pr.nom, count(*) filter (where e.type='produit') vues, count(*) filter (where e.type='panier') paniers
        from e join products pr on pr.id = e.product_id group by pr.id order by vues desc limit 8) p))
$$;

insert into storage.buckets (id, name, public) values ('produits','produits',true);
create policy "admin images" on storage.objects for all
  using (bucket_id='produits' and public.is_admin()) with check (bucket_id='produits' and public.is_admin());

insert into contacts values (1,'0669 20 92 10','213669209210','lemondesucrepro@gmail.com',
  'le.monde.sucre13','le.monde.sucre13','lemondesucre13','https://maps.app.goo.gl/Kpcs27HCiT292yAR6');

insert into products (id,nom,cat,image,description,nouveau,accueil) values
('bueno','Kinder Bueno','Chocolats','images/q-bueno.jpg','Gaufrette au chocolat au lait avec un cœur fondant à la noisette, deux barres par sachet.',true,true),
('prince','Prince Mini Gâteau','Biscuits','images/q-prince.jpg','Mini gâteau fourré, enrobé de chocolat.',true,true),
('pringles','Pringles Original','Chips','images/q-pringles.jpg','Tuiles salées et croustillantes, saveur originale.',false,true),
('bonbons','Haribo Goldbears','Bonbons','images/q-bonbons.jpg','Les oursons gélifiés Haribo, en boîte à partager.',false,true),
('redbull','Red Bull','Boissons','images/q-redbull.jpg','Boisson énergisante en canette.',false,true),
('fini','Fini Mûres et Framboises','Bonbons','images/q-fini.jpg','Bonbons Fini à la mûre et à la framboise, en sachet refermable.',false,true),
('jus','Pressade Multifruits 1,5 L','Boissons','images/q-jus.jpg','Jus multifruits sans sucres ajoutés, en brique de 1,5 L.',false,true);

alter table products add column if not exists variantes jsonb not null default '[]';

create table categories (
  id int generated always as identity primary key,
  nom text not null unique);
alter table categories enable row level security;
create policy lire on categories for select using (true);
create policy gerer on categories for all using (is_admin()) with check (is_admin());
grant select on categories to anon, authenticated;
grant insert, delete on categories to authenticated;
insert into categories (nom) values ('Bonbons'),('Chocolats'),('Biscuits'),('Chips'),('Boissons'),('Fruits secs'),('Café');

alter table categories add column if not exists image text;
alter table categories add column if not exists accueil boolean not null default false;
grant update on categories to authenticated;
update categories set image='images/cat-bonbons.jpg', accueil=true where nom='Bonbons';
update categories set image='images/cat-chocolats.jpg', accueil=true where nom='Chocolats';
update categories set image='images/cat-biscuits.jpg', accueil=true where nom='Biscuits';
update categories set image='images/cat-chips.jpg', accueil=true where nom='Chips';
update categories set image='images/cat-boissons.jpg', accueil=true where nom='Boissons';
update categories set image='images/cat-fruits-secs.jpg', accueil=true where nom='Fruits secs';
update categories set image='images/cat-cafe.jpg', accueil=true where nom='Café';
