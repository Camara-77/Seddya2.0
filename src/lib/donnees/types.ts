import type { TailleTexte } from "@/lib/banniere";
export type Categorie = {
  id: string;
  nom: string;
  slug: string;
};

export type Photo = {
  url: string;
  alt: string;
};

export type Variante = {
  id: string;
  couleur: string | null;
  teinte: string | null;
  contenance: string | null;
  prixFcfa: number;
  stock: number;
};

export type Produit = {
  id: string;
  nom: string;
  slug: string;
  description: string;
  categorieSlug: string | null;
  misEnAvant: boolean;
  pubMeta: boolean;
  images: Photo[];
  variantes: Variante[];
};

import type { LienReseau } from "@/lib/reseaux/reseaux";

export type SlideBanniere = {
  id: string;
  imageUrl: string | null;
  titre: string;
  sousTitre: string;
  bouton: string;
  lien: string | null;
  tailleTitre?: TailleTexte;
  tailleDescription?: TailleTexte;
  /** Article ouvert par un appui sur la photo (absent si aucun, ou s'il est masqué). */
  article?: { slug: string; nom: string } | null;
};

export type ContenuSite = {
  logo: { url: string | null; alt: string };
  banniere: { titre: string; texte: string; imageUrl: string | null };
  /** Slides actives de la bannière, dans l'ordre (1 à 10). */
  slides: SlideBanniere[];
  /** Réseaux sociaux renseignés, dans l'ordre de RESEAUX. */
  reseaux: LienReseau[];
  /** E-mail de la boutique (vide si non renseigné). */
  email: string;
  whatsapp: { numero: string };
  footer: { texte: string };
  mentionsLegales: { texte: string };
  meta: { pixelId: string };
  /** Numéros affichés (principal en premier), sans les numéros vides. */
  telephones: NumeroContact[];
  textes: TextesPages;
  /** Référencement : titre et description du site, vérification Google, mesure Google Analytics / Ads. */
  referencement: Referencement;
  /** Texte de la page « À propos » (paragraphes séparés par une ligne vide). */
  aPropos: string;
  /** Questions fréquentes (page FAQ). */
  faq: QuestionFaq[];
};

export type Referencement = { titre: string; description: string; googleVerification: string; gaId: string };
export type QuestionFaq = { question: string; reponse: string };

export type NumeroContact = {
  role: "principal" | "secondaire";
  numero: string;
  libelle: string;
  whatsapp: boolean;
  appel: boolean;
};

export type TextesPages = {
  populaires: string;
  panierVide: string;
  livraison: string;
  confirmation: string;
};

export type ArticleCommande = { variantId: string; quantite: number };
