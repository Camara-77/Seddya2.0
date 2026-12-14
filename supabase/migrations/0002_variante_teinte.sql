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
