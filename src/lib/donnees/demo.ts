import type { Categorie, ContenuSite, Produit } from "./types";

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
    images: photos("azim", "Thermos Azim 2 L"),
    variantes: [
      { id: "v-azim-cuivre", couleur: "Cuivre", contenance: "2 L", prixFcfa: 12000, stock: 8 },
      { id: "v-azim-noir", couleur: "Noir", contenance: "2 L", prixFcfa: 12000, stock: 5 },
    ],
  },
  {
    id: "p-inox",
    nom: "Thermos Inox",
    slug: "thermos-inox",
    description: "Double paroi en acier inoxydable, léger et facile à nettoyer.",
    categorieSlug: "thermos",
    misEnAvant: true,
    images: photos("inox", "Thermos Inox"),
    variantes: [
      { id: "v-inox-1l", couleur: "Argent", contenance: "1 L", prixFcfa: 8500, stock: 10 },
      { id: "v-inox-1-5l", couleur: "Argent", contenance: "1,5 L", prixFcfa: 10500, stock: 4 },
    ],
  },
  {
    id: "p-tasse",
    nom: "Tasse isotherme",
    slug: "tasse-isotherme",
    description: "Tasse avec couvercle coulissant, idéale pour le trajet.",
    categorieSlug: "tasses",
    misEnAvant: true,
    images: photos("tasse", "Tasse isotherme"),
    variantes: [
      { id: "v-tasse-blanc", couleur: "Blanc", contenance: "350 ml", prixFcfa: 6000, stock: 12 },
      { id: "v-tasse-encre", couleur: "Noir", contenance: "350 ml", prixFcfa: 6000, stock: 7 },
    ],
  },
  {
    id: "p-cuivre",
    nom: "Bouteille cuivre",
    slug: "bouteille-cuivre",
    description: "Bouteille isotherme finition cuivre, garde l’eau fraîche toute la journée.",
    categorieSlug: "bouteilles",
    misEnAvant: true,
    images: photos("cuivre", "Bouteille cuivre"),
    variantes: [
      { id: "v-cuivre-750", couleur: "Cuivre", contenance: "750 ml", prixFcfa: 10000, stock: 6 },
    ],
  },
  {
    id: "p-gourde",
    nom: "Gourde sport",
    slug: "gourde-sport",
    description: "Gourde légère avec bec sport, pour la salle ou la route.",
    categorieSlug: "bouteilles",
    misEnAvant: false,
    images: photos("gourde", "Gourde sport"),
    variantes: [
      { id: "v-gourde-bleu", couleur: "Bleu", contenance: "600 ml", prixFcfa: 7500, stock: 9 },
      { id: "v-gourde-vert", couleur: "Vert", contenance: "600 ml", prixFcfa: 7500, stock: 3 },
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
  // Vide en démo : le lien wa.me laisse alors choisir le contact.
  whatsapp: { numero: "" },
  footer: { texte: "Seddya — Dakar" },
};
