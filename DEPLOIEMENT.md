# Mettre Seddya en ligne (Vercel)

## 1. Préparer la base Supabase (une seule fois)

1. Supabase > **SQL Editor** > **New query** : collez tout `supabase/setup.sql`, puis **Run**.
   (Si `setup.sql` a déjà été lancé avant la sécurité, lancez seulement `supabase/setup-securite.sql`.)
2. **Authentication > Users > Add user** : créez votre compte admin (e-mail + mot de passe choisis par vous).
3. SQL Editor :
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'votre-email@exemple.com';
   ```

## 2. Créer le site sur Vercel

1. vercel.com > **Add New… > Project** > importez le dépôt GitHub `Camara-77/Seddya2.0`.
2. Choisissez la branche à publier (par exemple `main` une fois les branches fusionnées).
3. **Environment Variables** (Production et Preview) :

   | Nom | Valeur |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://ubnhmvtzrehjfwoexpkq.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | la clé `sb_publishable_…` |

   Ne mettez **jamais** la clé `service_role` / `sb_secret_…` : le site n'en a pas besoin.
4. **Deploy**. Vercel donne une adresse du type `https://seddya.vercel.app`.

## 3. Régler Supabase Auth pour l'adresse du site

Supabase > **Authentication > URL Configuration** :

- **Site URL** : l'adresse Vercel (ou votre nom de domaine), par exemple `https://seddya.vercel.app`
- **Redirect URLs** : ajoutez `https://seddya.vercel.app/**` et, pour travailler en local, `http://localhost:3000/**`

## 4. Nom de domaine (facultatif)

Vercel > Project > **Settings > Domains** > ajoutez `seddya.sn` (ou autre) et suivez les instructions DNS.
Pensez à mettre ce domaine dans **Site URL** et **Redirect URLs** de Supabase.

## 5. Après la mise en ligne

- Ouvrez `/admin`, connectez-vous, ajoutez le logo, la bannière et les produits (3 photos minimum pour publier).
- Les changements faits dans le back-office apparaissent immédiatement dans la boutique.
- Sécurité déjà en place : RLS sur toutes les tables, commandes validées par la base (téléphone, quantités 1 à 20, stock),
  limite de fréquence, champ anti-robots, en-têtes HTTP (CSP, HSTS, X-Frame-Options…), photos JPEG/PNG/WebP de 5 Mo maximum.
