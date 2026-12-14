// Règles partagées par le panier (navigateur) et le serveur. La base les revérifie (creer_commande).

export const QUANTITE_MAX = 20;
export const LIGNES_MAX = 30;

export const LIMITES = { nom: [2, 80], telephone: [9, 20], adresse: [5, 300] } as const;

// Mobile (70, 75, 76, 77, 78) ou fixe (33, 30) sénégalais, indicatif 221 facultatif.
const TELEPHONE_SN = /^(221)?(7[05678]|3[03])\d{7}$/;

export function telephoneSenegalValide(valeur: string): boolean {
  return TELEPHONE_SN.test(valeur.replace(/\D/g, ""));
}

// Messages de la base que l'on peut montrer tels quels au client.
const MESSAGES_PUBLICS = [
  "Nom invalide",
  "Téléphone invalide",
  "Adresse manquante",
  "Adresse trop longue",
  "Stock insuffisant",
  "Article indisponible",
  "Quantité invalide (1 à 20)",
  "Trop de commandes : réessayez dans quelques minutes",
];

export function messagePublic(erreur: string | undefined): string | null {
  return MESSAGES_PUBLICS.find((m) => erreur?.includes(m)) ?? null;
}
