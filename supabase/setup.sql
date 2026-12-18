-- Seddya 2.0 — installation complète de la base (0001 à 0005 + numéro WhatsApp).
-- À coller en une fois dans Supabase > SQL Editor, puis « Run ». À lancer une seule fois sur une base vide.

-- Seddya 2.0 — schéma initial
-- Lecture publique : produits visibles (et leurs images/variantes), catégories, contenu du site.
-- Écriture publique : commandes uniquement (statut « reçue »).
-- Tout le reste : réservé aux administrateurs (table admins liée à auth.users).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Administrateurs
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- security definer : évite la récursion RLS quand les politiques interrogent admins.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Mise à jour automatique de updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  nom        text not null,
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ordre      integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id           uuid primary key default gen_random_uuid(),
  nom          text not null,
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description  text not null default '',
  category_id  uuid references public.categories (id) on delete set null,
  visible      boolean not null default false,
  mis_en_avant boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create index products_visible_idx on public.products (visible) where visible;

-- 3 à 4 images par produit : au plus 4 (ordre 1..4, unique par produit).
-- Le minimum de 3 est contrôlé par le back-office avant de rendre un produit visible.
create table public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url        text not null,
  alt        text not null default '',
  ordre      smallint not null check (ordre between 1 and 4),
  created_at timestamptz not null default now(),
  unique (product_id, ordre)
);

create table public.variants (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  couleur    text,
  contenance text,
  prix_fcfa  integer not null check (prix_fcfa >= 0),
  stock      integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index variants_product_idx on public.variants (product_id);

-- ---------------------------------------------------------------------------
-- Commandes
-- ---------------------------------------------------------------------------
create type public.statut_commande as enum ('recue', 'validee', 'livree', 'annulee');
create type public.source_commande as enum ('whatsapp', 'appel', 'formulaire');

create table public.orders (
  id         uuid primary key default gen_random_uuid(),
  statut     public.statut_commande not null default 'recue',
  nom        text not null check (length(trim(nom)) > 0),
  telephone  text not null check (length(trim(telephone)) > 0),
  adresse    text not null default '',
  source     public.source_commande not null default 'formulaire',
  total_fcfa integer not null default 0 check (total_fcfa >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_statut_idx on public.orders (statut, created_at desc);

-- Les lignes copient nom, variante et prix au moment de la commande.
create table public.order_items (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references public.orders (id) on delete cascade,
  variant_id         uuid references public.variants (id) on delete set null,
  produit_nom        text not null,
  variante_libelle   text not null default '',
  prix_unitaire_fcfa integer not null check (prix_unitaire_fcfa >= 0),
  quantite           integer not null check (quantite > 0),
  created_at         timestamptz not null default now()
);
create index order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- Contenu du site (clé / valeur)
-- ---------------------------------------------------------------------------
create table public.site_content (
  cle        text primary key,
  valeur     jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_content (cle, valeur) values
  ('logo',             '{"url": null, "chemin": null, "alt": "Seddya"}'), -- fichier du bucket public « site »
  ('banniere',         '{"titre": "", "texte": "", "image_url": null, "lien": null}'),
  ('textes',           '{}'),
  ('footer',           '{"texte": "", "liens": []}'),
  ('mentions_legales', '{"texte": ""}'),
  ('whatsapp',         '{"numero": ""}');

-- Triggers updated_at
create trigger categories_updated_at   before update on public.categories   for each row execute function public.set_updated_at();
create trigger products_updated_at     before update on public.products     for each row execute function public.set_updated_at();
create trigger variants_updated_at     before update on public.variants     for each row execute function public.set_updated_at();
create trigger orders_updated_at       before update on public.orders       for each row execute function public.set_updated_at();
create trigger site_content_updated_at before update on public.site_content for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.admins         enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.variants       enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.site_content   enable row level security;

-- admins : un admin voit la liste ; l'ajout se fait depuis le tableau de bord Supabase (service role).
create policy admins_select on public.admins
  for select to authenticated using (public.is_admin());

-- categories
create policy categories_public_read on public.categories
  for select to anon, authenticated using (true);
create policy categories_admin_all on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- products : public = visibles seulement
create policy products_public_read on public.products
  for select to anon, authenticated using (visible or public.is_admin());
create policy products_admin_all on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- product_images : public si le produit est visible
create policy product_images_public_read on public.product_images
  for select to anon, authenticated using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.visible)
  );
create policy product_images_admin_all on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- variants : public si le produit est visible
create policy variants_public_read on public.variants
  for select to anon, authenticated using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.visible)
  );
create policy variants_admin_all on public.variants
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- orders : insertion publique (toujours au statut « reçue »), le reste aux admins
create policy orders_public_insert on public.orders
  for insert to anon, authenticated with check (statut = 'recue');
create policy orders_admin_all on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- order_items : réservé aux admins ; le public passe par public.creer_commande()
create policy order_items_admin_all on public.order_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- site_content : lecture publique, écriture admin
create policy site_content_public_read on public.site_content
  for select to anon, authenticated using (true);
create policy site_content_admin_all on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Passage de commande public : prix et total recalculés côté base
-- (le client ne peut pas imposer un prix). articles = [{"variant_id": "...", "quantite": 2}, ...]
-- ---------------------------------------------------------------------------
create or replace function public.creer_commande(
  p_nom       text,
  p_telephone text,
  p_adresse   text,
  p_source    public.source_commande,
  p_articles  jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_total    integer := 0;
  v_article  jsonb;
  v_quantite integer;
  v_variant  record;
begin
  if p_articles is null or jsonb_typeof(p_articles) <> 'array' or jsonb_array_length(p_articles) = 0 then
    raise exception 'Commande vide';
  end if;

  insert into public.orders (statut, nom, telephone, adresse, source)
  values ('recue', p_nom, p_telephone, coalesce(p_adresse, ''), p_source)
  returning id into v_order_id;

  for v_article in select * from jsonb_array_elements(p_articles) loop
    v_quantite := (v_article ->> 'quantite')::integer;
    if v_quantite is null or v_quantite <= 0 then
      raise exception 'Quantité invalide';
    end if;

    select v.id, v.prix_fcfa, v.couleur, v.contenance, p.nom as produit_nom
      into v_variant
      from public.variants v
      join public.products p on p.id = v.product_id
     where v.id = (v_article ->> 'variant_id')::uuid
       and p.visible;

    if not found then
      raise exception 'Article indisponible';
    end if;

    insert into public.order_items (order_id, variant_id, produit_nom, variante_libelle, prix_unitaire_fcfa, quantite)
    values (
      v_order_id,
      v_variant.id,
      v_variant.produit_nom,
      concat_ws(' · ', v_variant.couleur, v_variant.contenance),
      v_variant.prix_fcfa,
      v_quantite
    );

    v_total := v_total + v_variant.prix_fcfa * v_quantite;
  end loop;

  update public.orders set total_fcfa = v_total where id = v_order_id;
  return v_order_id;
end;
$$;

revoke all on function public.creer_commande(text, text, text, public.source_commande, jsonb) from public;
grant execute on function public.creer_commande(text, text, text, public.source_commande, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Stockage : bucket public « site » (logo, bannière, images produits)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('site', 'site', true)
on conflict (id) do nothing;

create policy site_bucket_public_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'site');
create policy site_bucket_admin_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'site' and public.is_admin());
create policy site_bucket_admin_update on storage.objects
  for update to authenticated using (bucket_id = 'site' and public.is_admin())
  with check (bucket_id = 'site' and public.is_admin());
create policy site_bucket_admin_delete on storage.objects
  for delete to authenticated using (bucket_id = 'site' and public.is_admin());

-- =========================================================================

-- Teinte de la pastille de couleur, saisie dans le back-office (#rrggbb).
alter table public.variants
  add column teinte text check (teinte is null or teinte ~ '^#[0-9a-fA-F]{6}$');

-- Textes des pages : valeurs par défaut (modifiables dans le back-office).
update public.site_content
   set valeur = '{"populaires": "Populaires", "panier_vide": "Votre panier est vide.", "livraison": "La livraison est convenue avec vous au moment de la confirmation.", "confirmation": "Nous vous appelons très vite pour confirmer la livraison et le paiement."}'::jsonb
 where cle = 'textes' and valeur = '{}'::jsonb;

-- Ordre des photos : contrainte vérifiée en fin d'instruction, pour pouvoir échanger deux photos.
alter table public.product_images drop constraint product_images_product_id_ordre_key;
alter table public.product_images
  add constraint product_images_product_id_ordre_key unique (product_id, ordre) deferrable initially immediate;

-- =========================================================================
-- Numéro WhatsApp des commandes (modifiable ensuite dans /admin > Contenu)
update public.site_content set valeur = '{"numero": "221773852651"}'::jsonb where cle = 'whatsapp';

-- =========================================================================
-- Sécurité (0003) — inclus ici pour une installation en une fois

-- Seddya 2.0 — renforcement de la sécurité
-- 1. Les commandes publiques passent UNIQUEMENT par creer_commande() (plus d'insertion directe).
-- 2. creer_commande() valide tout : longueurs, téléphone sénégalais, quantités 1..20, stock,
--    produits visibles, et limite la fréquence (par téléphone et globalement).
-- 3. Bucket « site » : JPEG/PNG/WebP uniquement, 5 Mo maximum, liste des fichiers réservée aux admins.

-- ---------------------------------------------------------------------------
-- 1. Plus d'insertion directe dans orders par le public
-- ---------------------------------------------------------------------------
drop policy if exists orders_public_insert on public.orders;

-- Index pour la limite de fréquence
create index if not exists orders_telephone_recent_idx on public.orders (telephone, created_at desc);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- ---------------------------------------------------------------------------
-- 2. creer_commande() durcie (même signature : le site n'a rien à changer)
-- ---------------------------------------------------------------------------
create or replace function public.creer_commande(
  p_nom       text,
  p_telephone text,
  p_adresse   text,
  p_source    public.source_commande,
  p_articles  jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nom       text := btrim(coalesce(p_nom, ''));
  v_telephone text := btrim(coalesce(p_telephone, ''));
  v_adresse   text := btrim(coalesce(p_adresse, ''));
  v_chiffres  text;
  v_order_id  uuid;
  v_total     integer := 0;
  v_article   jsonb;
  v_quantite  integer;
  v_variant   record;
  v_vus       uuid[] := '{}';
begin
  -- Le public ne peut créer que des commandes WhatsApp ou formulaire (les appels sont saisis par un admin).
  if p_source is null or (p_source = 'appel' and not public.is_admin()) then
    raise exception 'Source invalide';
  end if;

  -- Longueurs
  if length(v_nom) < 2 or length(v_nom) > 80 then raise exception 'Nom invalide'; end if;
  if length(v_telephone) > 30 then raise exception 'Téléphone invalide'; end if;
  if length(v_adresse) > 300 then raise exception 'Adresse trop longue'; end if;

  -- Téléphone sénégalais obligatoire pour le formulaire : 9 chiffres (7x ou 33), indicatif 221 facultatif.
  if p_source = 'formulaire' then
    v_chiffres := regexp_replace(v_telephone, '[^0-9]', '', 'g');
    if v_chiffres !~ '^(221)?(7[05678]|3[03])[0-9]{7}$' then
      raise exception 'Téléphone invalide';
    end if;
    if length(v_adresse) < 5 then raise exception 'Adresse manquante'; end if;
  end if;

  -- Articles : 1 à 30 lignes
  if p_articles is null or jsonb_typeof(p_articles) <> 'array'
     or jsonb_array_length(p_articles) = 0 or jsonb_array_length(p_articles) > 30 then
    raise exception 'Commande vide ou trop longue';
  end if;

  -- Limite de fréquence : 3 commandes par téléphone en 10 minutes (formulaire),
  -- et 30 commandes publiques par minute au total (protège contre un robot).
  if p_source = 'formulaire' and (
    select count(*) from public.orders o
     where o.telephone = v_telephone and o.created_at > now() - interval '10 minutes'
  ) >= 3 then
    raise exception 'Trop de commandes : réessayez dans quelques minutes';
  end if;
  if (select count(*) from public.orders o where o.created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Trop de commandes : réessayez dans quelques minutes';
  end if;

  insert into public.orders (statut, nom, telephone, adresse, source)
  values ('recue', v_nom, v_telephone, v_adresse, p_source)
  returning id into v_order_id;

  for v_article in select * from jsonb_array_elements(p_articles) loop
    if jsonb_typeof(v_article -> 'quantite') <> 'number' then raise exception 'Quantité invalide'; end if;
    v_quantite := (v_article ->> 'quantite')::integer;
    if v_quantite is null or v_quantite < 1 or v_quantite > 20 then
      raise exception 'Quantité invalide (1 à 20)';
    end if;

    select v.id, v.prix_fcfa, v.stock, v.couleur, v.contenance, p.nom as produit_nom
      into v_variant
      from public.variants v
      join public.products p on p.id = v.product_id
     where v.id = (v_article ->> 'variant_id')::uuid
       and p.visible;

    if not found then raise exception 'Article indisponible'; end if;
    if v_variant.id = any (v_vus) then raise exception 'Article en double'; end if;
    v_vus := v_vus || v_variant.id;
    if v_quantite > v_variant.stock then raise exception 'Stock insuffisant'; end if;

    insert into public.order_items (order_id, variant_id, produit_nom, variante_libelle, prix_unitaire_fcfa, quantite)
    values (
      v_order_id,
      v_variant.id,
      v_variant.produit_nom,
      concat_ws(' · ', v_variant.couleur, v_variant.contenance),
      v_variant.prix_fcfa,
      v_quantite
    );

    v_total := v_total + v_variant.prix_fcfa * v_quantite;
  end loop;

  update public.orders set total_fcfa = v_total where id = v_order_id;
  return v_order_id;
end;
$$;

revoke all on function public.creer_commande(text, text, text, public.source_commande, jsonb) from public;
grant execute on function public.creer_commande(text, text, text, public.source_commande, jsonb) to anon, authenticated;

-- Les fonctions utilitaires ne sont pas appelables par le public.
revoke all on function public.set_updated_at() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Stockage
-- ---------------------------------------------------------------------------
update storage.buckets
   set file_size_limit = 5242880,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'site';

-- Les fichiers restent lisibles par leur URL publique ; seule la LISTE des fichiers est réservée aux admins.
drop policy if exists site_bucket_public_read on storage.objects;
drop policy if exists site_bucket_admin_read on storage.objects;
create policy site_bucket_admin_read on storage.objects
  for select to authenticated using (bucket_id = 'site' and public.is_admin());

-- =========================================================================
-- Pubs Meta (0004) — inclus ici pour une installation en une fois

-- Seddya 2.0 — publicités Meta
-- 1. Case « Mettre en pub Meta » sur les produits (flux catalogue /api/meta-catalogue.csv).
-- 2. Provenance (utm) enregistrée sur chaque commande.
-- 3. Identifiant du Pixel Meta dans le contenu du site (vide = Pixel désactivé).

alter table public.products add column if not exists pub_meta boolean not null default false;

alter table public.orders add column if not exists utm text
  check (utm is null or (length(utm) <= 100 and utm ~ '^[a-z0-9_./-]+$'));
create index if not exists orders_utm_idx on public.orders (utm, created_at desc) where utm is not null;

insert into public.site_content (cle, valeur) values ('meta', '{"pixel_id": ""}')
on conflict (cle) do nothing;

-- creer_commande() : même logique que 0003, avec la provenance en plus (paramètre facultatif).
drop function if exists public.creer_commande(text, text, text, public.source_commande, jsonb);

create or replace function public.creer_commande(
  p_nom       text,
  p_telephone text,
  p_adresse   text,
  p_source    public.source_commande,
  p_articles  jsonb,
  p_utm       text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nom       text := btrim(coalesce(p_nom, ''));
  v_telephone text := btrim(coalesce(p_telephone, ''));
  v_adresse   text := btrim(coalesce(p_adresse, ''));
  v_chiffres  text;
  v_order_id  uuid;
  v_total     integer := 0;
  v_article   jsonb;
  v_quantite  integer;
  v_variant   record;
  v_vus       uuid[] := '{}';
  -- Provenance publicitaire (ex. meta/paid/thermos-azim-2l) : caractères sûrs uniquement, 100 max.
  v_utm       text := nullif(left(regexp_replace(lower(coalesce(p_utm, '')), '[^a-z0-9_./-]', '', 'g'), 100), '');
begin
  -- Le public ne peut créer que des commandes WhatsApp ou formulaire (les appels sont saisis par un admin).
  if p_source is null or (p_source = 'appel' and not public.is_admin()) then
    raise exception 'Source invalide';
  end if;

  -- Longueurs
  if length(v_nom) < 2 or length(v_nom) > 80 then raise exception 'Nom invalide'; end if;
  if length(v_telephone) > 30 then raise exception 'Téléphone invalide'; end if;
  if length(v_adresse) > 300 then raise exception 'Adresse trop longue'; end if;

  -- Téléphone sénégalais obligatoire pour le formulaire : 9 chiffres (7x ou 33), indicatif 221 facultatif.
  if p_source = 'formulaire' then
    v_chiffres := regexp_replace(v_telephone, '[^0-9]', '', 'g');
    if v_chiffres !~ '^(221)?(7[05678]|3[03])[0-9]{7}$' then
      raise exception 'Téléphone invalide';
    end if;
    if length(v_adresse) < 5 then raise exception 'Adresse manquante'; end if;
  end if;

  -- Articles : 1 à 30 lignes
  if p_articles is null or jsonb_typeof(p_articles) <> 'array'
     or jsonb_array_length(p_articles) = 0 or jsonb_array_length(p_articles) > 30 then
    raise exception 'Commande vide ou trop longue';
  end if;

  -- Limite de fréquence : 3 commandes par téléphone en 10 minutes (formulaire),
  -- et 30 commandes publiques par minute au total (protège contre un robot).
  if p_source = 'formulaire' and (
    select count(*) from public.orders o
     where o.telephone = v_telephone and o.created_at > now() - interval '10 minutes'
  ) >= 3 then
    raise exception 'Trop de commandes : réessayez dans quelques minutes';
  end if;
  if (select count(*) from public.orders o where o.created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Trop de commandes : réessayez dans quelques minutes';
  end if;

  insert into public.orders (statut, nom, telephone, adresse, source, utm)
  values ('recue', v_nom, v_telephone, v_adresse, p_source, v_utm)
  returning id into v_order_id;

  for v_article in select * from jsonb_array_elements(p_articles) loop
    if jsonb_typeof(v_article -> 'quantite') <> 'number' then raise exception 'Quantité invalide'; end if;
    v_quantite := (v_article ->> 'quantite')::integer;
    if v_quantite is null or v_quantite < 1 or v_quantite > 20 then
      raise exception 'Quantité invalide (1 à 20)';
    end if;

    select v.id, v.prix_fcfa, v.stock, v.couleur, v.contenance, p.nom as produit_nom
      into v_variant
      from public.variants v
      join public.products p on p.id = v.product_id
     where v.id = (v_article ->> 'variant_id')::uuid
       and p.visible;

    if not found then raise exception 'Article indisponible'; end if;
    if v_variant.id = any (v_vus) then raise exception 'Article en double'; end if;
    v_vus := v_vus || v_variant.id;
    if v_quantite > v_variant.stock then raise exception 'Stock insuffisant'; end if;

    insert into public.order_items (order_id, variant_id, produit_nom, variante_libelle, prix_unitaire_fcfa, quantite)
    values (
      v_order_id,
      v_variant.id,
      v_variant.produit_nom,
      concat_ws(' · ', v_variant.couleur, v_variant.contenance),
      v_variant.prix_fcfa,
      v_quantite
    );

    v_total := v_total + v_variant.prix_fcfa * v_quantite;
  end loop;

  update public.orders set total_fcfa = v_total where id = v_order_id;
  return v_order_id;
end;
$$;

revoke all on function public.creer_commande(text, text, text, public.source_commande, jsonb, text) from public;
grant execute on function public.creer_commande(text, text, text, public.source_commande, jsonb, text) to anon, authenticated;


-- Seddya 2.0 — back-office v2 (idempotent, sans perte de données)
-- 1. Deux numéros de téléphone (WhatsApp et/ou appel) dans site_content.telephones.
-- 2. Stock mis à jour automatiquement : retiré quand une commande est validée (ou livrée),
--    remis si elle est annulée ou remise en « reçue » après validation. Dans la base, atomique.
-- 3. Temps réel sur les commandes pour le back-office (Supabase Realtime, filtré par la RLS).

-- ---------------------------------------------------------------------------
-- 1. Numéros
-- ---------------------------------------------------------------------------
insert into public.site_content (cle, valeur)
select 'telephones', jsonb_build_object(
  'principal', jsonb_build_object(
    'numero', coalesce((select valeur ->> 'numero' from public.site_content where cle = 'whatsapp'), ''),
    'libelle', '', 'whatsapp', true, 'appel', true),
  'secondaire', jsonb_build_object('numero', '', 'libelle', '', 'whatsapp', false, 'appel', true)
)
on conflict (cle) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Stock automatique
-- ---------------------------------------------------------------------------
alter table public.orders add column if not exists stock_deduit boolean not null default false;

create or replace function public.commande_maj_stock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ligne record;
  v_nom   text;
begin
  if new.statut = old.statut then
    return new;
  end if;

  -- Validée ou livrée : on retire le stock une seule fois.
  if new.statut in ('validee', 'livree') and not old.stock_deduit then
    for v_ligne in
      select oi.variant_id, sum(oi.quantite)::integer as quantite, min(oi.produit_nom) as produit_nom
        from public.order_items oi
       where oi.order_id = new.id and oi.variant_id is not null
       group by oi.variant_id
    loop
      update public.variants v
         set stock = v.stock - v_ligne.quantite
       where v.id = v_ligne.variant_id and v.stock >= v_ligne.quantite;
      if not found then
        v_nom := v_ligne.produit_nom;
        raise exception 'Stock insuffisant pour %', v_nom using errcode = 'P0001';
      end if;
    end loop;
    new.stock_deduit := true;

  -- Annulée ou remise en « reçue » après validation : on remet le stock.
  elsif new.statut in ('annulee', 'recue') and old.stock_deduit then
    update public.variants v
       set stock = v.stock + l.quantite
      from (
        select oi.variant_id, sum(oi.quantite)::integer as quantite
          from public.order_items oi
         where oi.order_id = new.id and oi.variant_id is not null
         group by oi.variant_id
      ) l
     where v.id = l.variant_id;
    new.stock_deduit := false;
  end if;

  return new;
end;
$$;

revoke all on function public.commande_maj_stock() from public, anon, authenticated;

drop trigger if exists orders_maj_stock on public.orders;
create trigger orders_maj_stock
  before update of statut on public.orders
  for each row execute function public.commande_maj_stock();

-- ---------------------------------------------------------------------------
-- 3. Temps réel (les admins reçoivent les nouvelles commandes ; la RLS filtre les autres)
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
     ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Messages « Contacter l'assistance »
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'statut_message' and typnamespace = 'public'::regnamespace) then
    create type public.statut_message as enum ('nouveau', 'traite', 'archive');
  end if;
end;
$$;

create table if not exists public.support_messages (
  id         uuid primary key default gen_random_uuid(),
  telephone  text check (telephone is null or length(telephone) <= 20),
  email      text check (email is null or length(email) <= 254),
  message    text not null check (length(message) between 10 and 1000),
  statut     public.statut_message not null default 'nouveau',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (telephone is not null or email is not null)
);
create index if not exists support_messages_statut_idx on public.support_messages (statut, created_at desc);
create index if not exists support_messages_contact_idx on public.support_messages (telephone, email, created_at desc);

alter table public.support_messages enable row level security;

-- Lecture et modification : admins uniquement. Aucune insertion directe (passe par la fonction).
drop policy if exists support_admin_select on public.support_messages;
create policy support_admin_select on public.support_messages
  for select to authenticated using (public.is_admin());
drop policy if exists support_admin_update on public.support_messages;
create policy support_admin_update on public.support_messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists support_admin_delete on public.support_messages;
create policy support_admin_delete on public.support_messages
  for delete to authenticated using (public.is_admin());

drop trigger if exists support_messages_updated_at on public.support_messages;
create trigger support_messages_updated_at before update on public.support_messages
  for each row execute function public.set_updated_at();

create or replace function public.creer_message_support(
  p_telephone text,
  p_email     text,
  p_message   text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tel     text := nullif(regexp_replace(coalesce(p_telephone, ''), '[^0-9]', '', 'g'), '');
  v_email   text := nullif(lower(btrim(coalesce(p_email, ''))), '');
  v_message text := btrim(coalesce(p_message, ''));
  v_id      uuid;
begin
  if v_tel is null and v_email is null then
    raise exception 'Indiquez un téléphone ou un e-mail';
  end if;
  if v_tel is not null and v_tel !~ '^(221)?(7[05678]|3[03])[0-9]{7}$' then
    raise exception 'Téléphone invalide';
  end if;
  if v_email is not null and (length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'E-mail invalide';
  end if;
  if length(v_message) < 10 or length(v_message) > 1000 then
    raise exception 'Message entre 10 et 1000 caractères';
  end if;

  -- Limite : 3 messages par contact en 10 minutes, 20 par minute au total.
  if (
    select count(*) from public.support_messages s
     where s.created_at > now() - interval '10 minutes'
       and ((v_tel is not null and s.telephone = v_tel) or (v_email is not null and s.email = v_email))
  ) >= 3
  or (select count(*) from public.support_messages s where s.created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Trop de messages : réessayez dans quelques minutes';
  end if;

  insert into public.support_messages (telephone, email, message)
  values (v_tel, v_email, v_message)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.creer_message_support(text, text, text) from public;
grant execute on function public.creer_message_support(text, text, text) to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'support_messages'
     ) then
    alter publication supabase_realtime add table public.support_messages;
  end if;
end;
$$;

-- Seddya 2.0 — bannière en carrousel (1 à 10 slides), réseaux sociaux et e-mail de la boutique.
-- Idempotent, sans perte de données.

-- ---------------------------------------------------------------------------
-- 1. Slides de la bannière
-- ---------------------------------------------------------------------------
create table if not exists public.banner_slides (
  id         uuid primary key default gen_random_uuid(),
  ordre      integer not null default 0,
  actif      boolean not null default true,
  image_url  text,
  titre      text not null default '' check (char_length(titre) <= 160),
  sous_titre text not null default '' check (char_length(sous_titre) <= 300),
  bouton     text not null default '' check (char_length(bouton) <= 40),
  -- Lien interne (/catalogue…) ou https:// ; vérifié aussi par le serveur.
  lien       text check (lien is null or lien ~ '^(/[^/]|https://)'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists banner_slides_ordre on public.banner_slides (ordre);

drop trigger if exists banner_slides_updated_at on public.banner_slides;
create trigger banner_slides_updated_at before update on public.banner_slides
  for each row execute function public.set_updated_at();

-- 10 slides au maximum (vérifié aussi par le serveur).
create or replace function public.banner_slides_limite()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.banner_slides) >= 10 then
    raise exception '10 slides maximum' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists banner_slides_limite on public.banner_slides;
create trigger banner_slides_limite before insert on public.banner_slides
  for each row execute function public.banner_slides_limite();

alter table public.banner_slides enable row level security;

drop policy if exists banner_slides_public_read on public.banner_slides;
create policy banner_slides_public_read on public.banner_slides
  for select to anon, authenticated using (actif or public.is_admin());

drop policy if exists banner_slides_admin_all on public.banner_slides;
create policy banner_slides_admin_all on public.banner_slides
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Reprise de l'ancienne bannière unique comme première slide (une seule fois).
insert into public.banner_slides (ordre, image_url, titre, sous_titre)
select 1, b.valeur ->> 'image_url', coalesce(b.valeur ->> 'titre', ''), coalesce(b.valeur ->> 'texte', '')
  from public.site_content b
 where b.cle = 'banniere'
   and (coalesce(b.valeur ->> 'titre', '') <> '' or b.valeur ->> 'image_url' is not null)
   and not exists (select 1 from public.banner_slides);

-- ---------------------------------------------------------------------------
-- 2. Réseaux sociaux et e-mail (dans site_content)
-- ---------------------------------------------------------------------------
insert into public.site_content (cle, valeur) values
  ('reseaux', '{}'),
  ('contact', '{"email": ""}')
on conflict (cle) do nothing;

-- Seddya 2.0 — renouveler le stock et garder l'historique des mouvements (idempotent, sans perte de données)
-- 1. Table stock_mouvements : chaque changement de stock d'un article (réassort, commande, correction).
-- 2. Remplissage automatique par un trigger sur variants : rien n'est oublié, d'où que vienne le changement.
-- 3. Fonction renouveler_stock : ajoute toutes les quantités reçues d'un coup, ou aucune.

-- ---------------------------------------------------------------------------
-- 1. Historique
-- ---------------------------------------------------------------------------
create table if not exists public.stock_mouvements (
  id               bigint generated always as identity primary key,
  variant_id       uuid references public.variants (id) on delete set null,
  -- Copie des noms : l'historique reste lisible si le produit est supprimé.
  produit_nom      text not null default '',
  variante_libelle text not null default '',
  quantite         integer not null check (quantite <> 0),
  stock_apres      integer not null,
  motif            text not null check (motif in ('reassort', 'commande', 'correction')),
  -- Identifiant du réassort, pour ne jamais l'enregistrer deux fois.
  lot              uuid,
  created_at       timestamptz not null default now()
);
create index if not exists stock_mouvements_date_idx on public.stock_mouvements (created_at desc, id desc);
create index if not exists stock_mouvements_variante_idx on public.stock_mouvements (variant_id);
create index if not exists stock_mouvements_lot_idx on public.stock_mouvements (lot) where lot is not null;

alter table public.stock_mouvements enable row level security;

-- Lecture : admins uniquement. Aucune écriture directe (passe par le trigger).
drop policy if exists stock_mouvements_admin_select on public.stock_mouvements;
create policy stock_mouvements_admin_select on public.stock_mouvements
  for select to authenticated using (public.is_admin());

revoke all on public.stock_mouvements from anon, authenticated;
grant select on public.stock_mouvements to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Remplissage automatique
-- ---------------------------------------------------------------------------
create or replace function public.noter_mouvement_stock()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lot uuid := nullif(current_setting('seddya.lot', true), '')::uuid;
begin
  insert into public.stock_mouvements (variant_id, produit_nom, variante_libelle, quantite, stock_apres, motif, lot)
  values (
    new.id,
    coalesce((select p.nom from public.products p where p.id = new.product_id), ''),
    concat_ws(' · ', nullif(new.couleur, ''), nullif(new.contenance, '')),
    new.stock - old.stock,
    new.stock,
    case
      when v_lot is not null then 'reassort'
      -- Profondeur > 1 : le changement vient du trigger des commandes.
      when pg_trigger_depth() > 1 then 'commande'
      else 'correction'
    end,
    v_lot
  );
  return null;
end;
$$;

revoke all on function public.noter_mouvement_stock() from public, anon, authenticated;

drop trigger if exists variants_mouvement_stock on public.variants;
create trigger variants_mouvement_stock
  after update of stock on public.variants
  for each row when (old.stock is distinct from new.stock)
  execute function public.noter_mouvement_stock();

-- ---------------------------------------------------------------------------
-- 3. Réassort
-- ---------------------------------------------------------------------------
create or replace function public.renouveler_stock(p_lot uuid, p_lignes jsonb)
returns table (variant_id uuid, ajoute integer, stock integer)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_ligne record;
  v_stock integer;
begin
  if not public.is_admin() then
    raise exception 'Accès réservé à l''administration' using errcode = '42501';
  end if;
  if p_lot is null or p_lignes is null or jsonb_typeof(p_lignes) <> 'array'
     or jsonb_array_length(p_lignes) not between 1 and 500 then
    raise exception 'Réassort vide ou trop long' using errcode = 'P0001';
  end if;

  -- Double clic ou réseau coupé : le même réassort n'est compté qu'une fois.
  perform pg_advisory_xact_lock(hashtextextended(p_lot::text, 0));
  if exists (select 1 from public.stock_mouvements m where m.lot = p_lot) then
    return query
      select m.variant_id, m.quantite, m.stock_apres from public.stock_mouvements m where m.lot = p_lot order by m.id;
    return;
  end if;
  perform set_config('seddya.lot', p_lot::text, true);

  -- Ordre fixe : deux réassorts en même temps ne se bloquent pas.
  for v_ligne in
    select (l ->> 'id')::uuid as id, (l ->> 'quantite')::integer as quantite
      from jsonb_array_elements(p_lignes) l
     order by 1
  loop
    if v_ligne.quantite is null or v_ligne.quantite not between 1 and 100000 then
      raise exception 'Quantité invalide' using errcode = 'P0001';
    end if;
    update public.variants v
       set stock = v.stock + v_ligne.quantite
     where v.id = v_ligne.id and v.stock + v_ligne.quantite <= 100000
    returning v.stock into v_stock;
    if not found then
      raise exception 'Article introuvable ou stock trop élevé' using errcode = 'P0001';
    end if;
    variant_id := v_ligne.id;
    ajoute := v_ligne.quantite;
    stock := v_stock;
    return next;
  end loop;

  perform set_config('seddya.lot', '', true);
end;
$$;

revoke all on function public.renouveler_stock(uuid, jsonb) from public, anon;
grant execute on function public.renouveler_stock(uuid, jsonb) to authenticated;

-- L'application voit la nouvelle fonction tout de suite.
notify pgrst, 'reload schema';

-- Seddya 2.0 — bannière : taille du titre et de la description, photo par photo (idempotent, sans perte de données)
alter table public.banner_slides add column if not exists taille_titre text not null default 'moyen';
alter table public.banner_slides add column if not exists taille_description text not null default 'moyen';

alter table public.banner_slides drop constraint if exists banner_slides_taille_titre_check;
alter table public.banner_slides add constraint banner_slides_taille_titre_check
  check (taille_titre in ('petit', 'moyen', 'grand', 'tres-grand'));
alter table public.banner_slides drop constraint if exists banner_slides_taille_description_check;
alter table public.banner_slides add constraint banner_slides_taille_description_check
  check (taille_description in ('petit', 'moyen', 'grand', 'tres-grand'));

-- L'application voit les nouvelles colonnes tout de suite.
notify pgrst, 'reload schema';

-- Seddya 2.0 — bannière : une photo peut ouvrir la fiche d'un article (idempotent, sans perte de données)
alter table public.banner_slides
  add column if not exists product_id uuid references public.products (id) on delete set null;
create index if not exists banner_slides_product_idx on public.banner_slides (product_id);

-- L'application voit la nouvelle colonne tout de suite.
notify pgrst, 'reload schema';
