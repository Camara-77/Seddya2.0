import type { Categorie, ContenuSite, Produit, QuestionFaq, Referencement, TextesPages } from "./types";

export const textesParDefaut: TextesPages = {
  populaires: "Populaires",
  panierVide: "Votre panier est vide.",
  livraison: "La livraison est convenue avec vous au moment de la confirmation.",
  confirmation: "Nous vous appelons très vite pour confirmer la livraison et le paiement.",
};

// Référencement par défaut (modifiable dans le back-office, rubrique « Référencement Google »).
export const referencementParDefaut: Referencement = {
  titre: "Seddya — Thermos, bouteilles et tasses isothermes à Dakar",
  description:
    "Boutique en ligne à Dakar : thermos, bouteilles, tasses isothermes et articles pour la maison. Commande sur WhatsApp, par téléphone ou en ligne, livraison à Dakar.",
  googleVerification: "",
  gaId: "",
};

export const aProposParDefaut =
  "Seddya est une boutique en ligne basée à Dakar (Sénégal).\n\nNous proposons des thermos, des bouteilles, des tasses isothermes et d’autres articles pratiques pour la maison et le quotidien.\n\nVous pouvez commander sur WhatsApp, par téléphone ou directement sur le site. Nous vous appelons ensuite pour confirmer la commande et convenir de la livraison à Dakar.";

export const faqParDefaut: QuestionFaq[] = [
  { question: "Comment commander ?", reponse: "Ajoutez vos articles au panier, puis choisissez « Commander sur WhatsApp », appelez-nous, ou validez la commande en ligne. Nous vous rappelons pour la confirmer." },
  { question: "Livrez-vous à Dakar ?", reponse: "Oui. La livraison à Dakar est convenue avec vous au moment de l’appel de confirmation (adresse, jour et heure)." },
  { question: "Comment payer ?", reponse: "Le mode de paiement est convenu avec vous lors de l’appel de confirmation." },
  { question: "Comment vous contacter ?", reponse: "Par WhatsApp ou par téléphone (numéros en bas de chaque page), ou avec le bouton « Contacter l’assistance »." },
];

// Bannière affichée tant qu'aucune slide n'est ajoutée dans le back-office (l'accueil n'est jamais vide).
export const slideParDefaut = {
  id: "defaut",
  imageUrl: "/demo/banniere.svg",
  titre: "Le chaud reste chaud, le frais reste frais",
  sousTitre: "Thermos, bouteilles et tasses isothermes livrés à Dakar.",
  bouton: "Voir le catalogue",
  lien: "/catalogue",
};

// Jeu de démonstration utilisé tant que Supabase n'est pas configuré (.env.local absent).

export const categoriesDemo: Categorie[] = [
  { id: "c-thermos", nom: "Thermos", slug: "thermos" },
  { id: "c-tasses", nom: "Tasses", slug: "tasses" },
  { id: "c-bouteilles", nom: "Bouteilles", slug: "bouteilles" },
];

function photos(fichier: string, nom: string) {
  return [1, 2, 3].map((n) => ({ url: `/demo/${fichier}-${n}.svg`, alt: `${nom} — photo ${n}` }));
}

export const produitsDemo: Produit[] = [
  {
    id: "p-azim",
    nom: "Thermos Azim 2 L",
    slug: "thermos-azim-2l",
    description: "Garde le thé et le café chauds jusqu’à 24 heures. Bouchon verseur, poignée solide.",
    categorieSlug: "thermos",
    misEnAvant: true,
    pubMeta: true,
    images: photos("azim", "Thermos Azim 2 L"),
    variantes: [
      { id: "v-azim-cuivre", couleur: "Cuivre", teinte: null, contenance: "2 L", prixFcfa: 12000, stock: 8 },
      { id: "v-azim-noir", couleur: "Noir", teinte: null, contenance: "2 L", prixFcfa: 12000, stock: 5 },
    ],
  },
  {
    id: "p-inox",
    nom: "Thermos Inox",
    slug: "thermos-inox",
    description: "Double paroi en acier inoxydable, léger et facile à nettoyer.",
    categorieSlug: "thermos",
    misEnAvant: true,
    pubMeta: true,
    images: photos("inox", "Thermos Inox"),
    variantes: [
      { id: "v-inox-1l", couleur: "Argent", teinte: null, contenance: "1 L", prixFcfa: 8500, stock: 10 },
      { id: "v-inox-1-5l", couleur: "Argent", teinte: null, contenance: "1,5 L", prixFcfa: 10500, stock: 4 },
    ],
  },
  {
    id: "p-tasse",
    nom: "Tasse isotherme",
    slug: "tasse-isotherme",
    description: "Tasse avec couvercle coulissant, idéale pour le trajet.",
    categorieSlug: "tasses",
    misEnAvant: true,
    pubMeta: true,
    images: photos("tasse", "Tasse isotherme"),
    variantes: [
      { id: "v-tasse-blanc", couleur: "Blanc", teinte: null, contenance: "350 ml", prixFcfa: 6000, stock: 12 },
      { id: "v-tasse-encre", couleur: "Noir", teinte: null, contenance: "350 ml", prixFcfa: 6000, stock: 7 },
    ],
  },
  {
    id: "p-cuivre",
    nom: "Bouteille cuivre",
    slug: "bouteille-cuivre",
    description: "Bouteille isotherme finition cuivre, garde l’eau fraîche toute la journée.",
    categorieSlug: "bouteilles",
    misEnAvant: true,
    pubMeta: true,
    images: photos("cuivre", "Bouteille cuivre"),
    variantes: [
      { id: "v-cuivre-750", couleur: "Cuivre", teinte: null, contenance: "750 ml", prixFcfa: 10000, stock: 6 },
    ],
  },
  {
    id: "p-gourde",
    nom: "Gourde sport",
    slug: "gourde-sport",
    description: "Gourde légère avec bec sport, pour la salle ou la route.",
    categorieSlug: "bouteilles",
    misEnAvant: false,
    pubMeta: false,
    images: photos("gourde", "Gourde sport"),
    variantes: [
      { id: "v-gourde-bleu", couleur: "Bleu", teinte: null, contenance: "600 ml", prixFcfa: 7500, stock: 9 },
      { id: "v-gourde-vert", couleur: "Vert", teinte: null, contenance: "600 ml", prixFcfa: 7500, stock: 3 },
    ],
  },
];

export const contenuDemo: ContenuSite = {
  logo: { url: null, alt: "Seddya" },
  banniere: {
    titre: "Le chaud reste chaud, le frais reste frais",
    texte: "Thermos, bouteilles et tasses isothermes livrés à Dakar.",
    imageUrl: "/demo/banniere.svg",
  },
  slides: [
    {
      id: "s-1",
      imageUrl: "/demo/banniere.svg",
      titre: "Le chaud reste chaud, le frais reste frais",
      sousTitre: "Thermos, bouteilles et tasses isothermes livrés à Dakar.",
      bouton: "Voir le catalogue",
      lien: "/catalogue",
    },
    {
      id: "s-2",
      imageUrl: "/demo/azim-1.svg",
      titre: "Thermos Azim 2 L",
      sousTitre: "Thé et café chauds jusqu’à 24 heures.",
      bouton: "Découvrir",
      lien: "/produit/thermos-azim-2l",
    },
    {
      id: "s-3",
      imageUrl: "/demo/cuivre-1.svg",
      titre: "Bouteilles isothermes",
      sousTitre: "De l’eau fraîche toute la journée.",
      bouton: "Voir les bouteilles",
      lien: "/catalogue?categorie=bouteilles",
    },
  ],
  reseaux: [
    { id: "facebook", nom: "Facebook", url: "https://www.facebook.com/" },
    { id: "instagram", nom: "Instagram", url: "https://www.instagram.com/" },
    { id: "tiktok", nom: "TikTok", url: "https://www.tiktok.com/" },
  ],
  email: "contact@exemple.com",
  // Vide en démo : le lien wa.me laisse alors choisir le contact.
  whatsapp: { numero: "" },
  footer: { texte: "Seddya — Dakar" },
  mentionsLegales: { texte: "Seddya, boutique en ligne à Dakar (Sénégal)." },
  textes: textesParDefaut,
  meta: { pixelId: "" },
  telephones: [],
  referencement: referencementParDefaut,
  aPropos: aProposParDefaut,
  faq: faqParDefaut,
};
