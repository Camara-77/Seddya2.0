-- Seddya 2.0 — mise à jour 0010 : une photo de la bannière peut ouvrir la fiche d'un article.
-- À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- Sans perte de données et rejouable sans risque (idempotent).

-- Seddya 2.0 — bannière : une photo peut ouvrir la fiche d'un article (idempotent, sans perte de données)
alter table public.banner_slides
  add column if not exists product_id uuid references public.products (id) on delete set null;
create index if not exists banner_slides_product_idx on public.banner_slides (product_id);

-- L'application voit la nouvelle colonne tout de suite.
notify pgrst, 'reload schema';
