# Seddya 2.0

Boutique Seddya (Dakar) et son back-office : une seule application Next.js (App Router, TypeScript, Tailwind) avec Supabase.

## Démarrer

1. `npm install`
2. Copier `.env.example` en `.env.local` et renseigner l'URL et la clé publique (« publishable », `sb_publishable_…`) du projet Supabase. L'ancienne variable `NEXT_PUBLIC_SUPABASE_ANON_KEY` reste acceptée.
   Pour une nouvelle base, coller `supabase/setup.sql` (0001 + 0002 réunis) dans le SQL Editor de Supabase.
3. Appliquer dans l'ordre `supabase/migrations/0001_init.sql` puis `0002_variante_teinte.sql` (éditeur SQL de Supabase ou `supabase db push`).
4. Créer un utilisateur dans Supabase Auth, puis l'ajouter comme admin :
   `insert into public.admins (user_id) values ('<uuid de l''utilisateur>');`
5. `npm run dev`

## Routes

- `/`, `/catalogue`, `/produit/[slug]`, `/favoris`, `/panier` : boutique
- `/mentions-legales`
- `/admin` : back-office (connexion sur `/admin/connexion`, accès vérifié par `is_admin()`) — Ventes, Commandes, Produits (photos, variantes, visibilité, catégories), Stock, Contenu du site

## Données

- Prix en FCFA entiers, portés par les variantes.
- Commandes publiques via la fonction `creer_commande()` : prix et total recalculés en base.
- Tout le contenu affiché (logo, bannière, textes, footer, mentions légales, numéro WhatsApp) est dans `site_content` ; les fichiers vont dans le bucket public `site`.
