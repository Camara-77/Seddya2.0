-- Seddya 2.0 — mise à jour 0008 : bouton « Renouveler le stock » et historique du stock.
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Sans perte de données et rejouable sans risque (idempotent).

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
