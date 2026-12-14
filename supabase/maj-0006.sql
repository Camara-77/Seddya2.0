-- Seddya 2.0 — mise à jour 0006 : bannière en carrousel (jusqu'à 10 photos), réseaux sociaux, e-mail.
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Sans perte de données et rejouable sans risque (idempotent).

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
