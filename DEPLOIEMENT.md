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

   Base déjà en service : lancez seulement le dernier fichier `supabase/maj-….sql` (`maj-0008.sql` : « Renouveler le stock » ; `maj-0009.sql` : taille du texte de la bannière ; `maj-0010.sql` : photo de la bannière liée à un article).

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
Ajoutez aussi dans Vercel la variable `NEXT_PUBLIC_SITE_URL` = `https://seddya.sn` (votre domaine) puis redéployez :
Google, WhatsApp et Facebook utiliseront alors cette adresse dans les liens et les aperçus.

## 5. Après la mise en ligne

- Ouvrez `/admin`, connectez-vous, ajoutez le logo, la bannière et les produits (3 photos minimum pour publier).
- Les changements faits dans le back-office apparaissent immédiatement dans la boutique.
- Sécurité déjà en place : RLS sur toutes les tables, commandes validées par la base (téléphone, quantités 1 à 20, stock),
  limite de fréquence, champ anti-robots, en-têtes HTTP (CSP, HSTS, X-Frame-Options…), photos JPEG/PNG/WebP de 5 Mo maximum.

## 6. Lancer une pub Meta (Facebook / Instagram)

À faire une fois le site en ligne (Meta doit pouvoir lire votre adresse publique).

**Une seule fois :**

1. Sur business.facebook.com, ouvrez **Events Manager > Sources de données > Ajouter > Web > Pixel Meta**.
   Copiez l'**ID du Pixel** (une suite de chiffres).
2. Dans le back-office : **Contenu > Pixel Meta**, collez l'ID, puis **Enregistrer**.
   Le site envoie alors automatiquement : vue de page, vue d'un produit, ajout au panier, clic sur « Commander »,
   contact WhatsApp/appel et formulaire envoyé.
3. Dans **Commerce Manager > Catalogue > Sources de données > Ajouter des articles > Flux de données**,
   choisissez « URL programmée » et collez l'URL du flux (back-office : **Produits > Copier l'URL du flux**),
   par exemple `https://seddya.com/api/meta-catalogue.csv`. Mise à jour : tous les jours.

**Pour chaque pub :**

1. Back-office > **Produits** > ouvrez le produit > **Informations** : cochez **Mettre en pub Meta** > **Enregistrer**.
   (Le produit doit être visible.)
2. Dans la carte **Publicité Meta**, cliquez sur **Copier le lien pub**.
3. Dans **Ads Manager**, créez une campagne (objectif « Ventes » ou « Trafic »), et collez ce lien comme
   **URL du site web** de la publicité.
4. Suivez les résultats dans le back-office : **Ventes > Venues de Meta** (nombre de commandes et chiffre d'affaires),
   et la provenance « meta/paid/… » sur chaque commande.

## 7. Être trouvé sur Google

Le site est déjà prêt : titre et description, aperçus de partage, plan du site (`/sitemap.xml`), fichier pour les robots
(`/robots.txt`), fiches produits décrites pour Google (prix en FCFA, stock, photos), pages « À propos » et « Questions fréquentes ».

1. **Titre et description** : back-office > Contenu > **Référencement Google**. Mettez ce que vous vendez et « Dakar ».
2. **Google Search Console** (gratuit) : search.google.com/search-console > **Ajouter une propriété** > « Préfixe de l'URL »
   > l'adresse du site > méthode **Balise HTML**. Copiez le code, collez-le dans Référencement Google > « Code de vérification »,
   enregistrez, puis cliquez sur **Valider** dans Search Console.
3. Dans Search Console > **Sitemaps**, ajoutez `sitemap.xml` et envoyez. Google découvre alors tous vos produits.
4. **Fiche Google Business Profile** (gratuit, très utile à Dakar) : business.google.com > créez la fiche « Seddya »,
   catégorie « Boutique en ligne » ou « Magasin d'articles ménagers », zone desservie « Dakar », numéro WhatsApp,
   lien vers le site, photos. C'est ce qui vous fait apparaître sur Google Maps et dans « près de moi ».
5. Pour chaque produit : un nom clair (« Thermos inox 2 L »), une vraie description (matière, contenance, usage), 3 à 4 belles photos.

## 8. Être cité par les assistants IA (ChatGPT, Gemini, Perplexity, Claude)

- Le site publie `/llms.txt` : une présentation factuelle de Seddya (produits, prix, rayons, livraison, contact)
  mise à jour automatiquement. Les robots des IA ne sont pas bloqués.
- Remplissez bien **À propos** et **Questions fréquentes** (back-office > Contenu) : phrases simples et précises
  (ville, zones de livraison, façon de commander, paiement). Ce sont ces textes que les IA reprennent.
- La fiche Google Business Profile et vos réseaux sociaux (Contenu > Réseaux sociaux) renforcent la confiance des IA.

## 9. Publicité et réseaux sociaux (SEM / SMO)

- **Partages WhatsApp / Facebook / Instagram** : chaque page a son aperçu (titre, description, photo principale du produit).
- **Pixel Meta** : back-office > Contenu > Suivi des publicités Facebook / Instagram (voir la partie 6).
- **Google Analytics ou Google Ads** : collez l'identifiant (`G-…` ou `AW-…`) dans Contenu > Référencement Google.
  Il est chargé après l'affichage de la page, sans ralentir le site.
- **Liens de pub** : ajoutez `?utm_source=facebook&utm_campaign=nom-de-la-pub` à vos liens ; la provenance est gardée jusqu'à la commande.
  Pour un produit, le back-office donne un lien de pub prêt à copier (option « Publicité Facebook / Instagram »).
