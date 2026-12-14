-- Seddya 2.0 — pubs Meta (migration 0004). À coller dans Supabase > SQL Editor, puis « Run ».
-- À lancer APRÈS setup.sql (ou setup-securite.sql). Peut être relancé sans risque.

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
