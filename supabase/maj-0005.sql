-- Seddya 2.0 — mise à jour 0005 (back-office v2) : deux numéros, stock automatique à la validation,
-- commandes en direct, messages « Contacter l'assistance ».
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Sans perte de données et rejouable sans risque (idempotent).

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
