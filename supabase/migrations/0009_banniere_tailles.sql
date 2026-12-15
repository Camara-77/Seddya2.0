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
