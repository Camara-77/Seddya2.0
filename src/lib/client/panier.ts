"use client";

import { creerMagasin } from "./stockage";
import { QUANTITE_MAX } from "@/lib/commande/validation";

export type LignePanier = {
  variantId: string;
  produitSlug: string;
  nom: string;
  libelle: string;
  prixFcfa: number;
  image: string | null;
  quantite: number;
};

const VIDE: LignePanier[] = [];

type ArticleAJour = { variantId: string; nom: string; produitSlug: string; libelle: string; prixFcfa: number; image: string | null };

// Une liste d'articles gardée dans le navigateur.
function creerListe(cle: string) {
  const magasin = creerMagasin<LignePanier[]>(cle, VIDE);
  return {
    useLignes: magasin.useValeur,
    ecrire: magasin.ecrire,
    changerQuantite(variantId: string, quantite: number) {
      magasin.ecrire((lignes) =>
        quantite <= 0
          ? lignes.filter((l) => l.variantId !== variantId)
          : lignes.map((l) => (l.variantId === variantId ? { ...l, quantite: Math.min(QUANTITE_MAX, quantite) } : l)),
      );
    },
    vider() {
      magasin.ecrire(() => VIDE);
    },
    retirer(ids: string[]) {
      magasin.ecrire((lignes) => lignes.filter((l) => !ids.includes(l.variantId)));
    },
    // Remet la liste d'accord avec la boutique : retire les articles disparus, met à jour prix, noms et photos.
    // Renvoie le nombre d'articles retirés.
    synchroniser(verifies: ArticleAJour[], ids: string[]): number {
      const parId = new Map(verifies.map((v) => [v.variantId, v]));
      let retires = 0;
      magasin.ecrire((lignes) => {
        const suivantes = lignes.flatMap((l) => {
          if (!ids.includes(l.variantId)) return [l];
          const v = parId.get(l.variantId);
          if (!v) return [];
          return [{ ...l, nom: v.nom, produitSlug: v.produitSlug, libelle: v.libelle, prixFcfa: v.prixFcfa, image: v.image ?? l.image }];
        });
        retires = lignes.length - suivantes.length;
        return JSON.stringify(suivantes) === JSON.stringify(lignes) ? lignes : suivantes;
      });
      return retires;
    },
  };
}

export type ListeArticles = ReturnType<typeof creerListe>;

export const panier = creerListe("seddya:panier");
// « Commander » depuis une fiche : un seul article, à part, pour ne pas toucher au panier en cours.
export const achatDirect = creerListe("seddya:achat-direct");

export const usePanier = panier.useLignes;

export function ajouterAuPanier(ligne: Omit<LignePanier, "quantite">, quantite = 1) {
  panier.ecrire((lignes) => {
    const existante = lignes.find((l) => l.variantId === ligne.variantId);
    if (existante) {
      return lignes.map((l) =>
        l.variantId === ligne.variantId ? { ...l, quantite: Math.min(QUANTITE_MAX, l.quantite + quantite) } : l,
      );
    }
    return [...lignes, { ...ligne, quantite }];
  });
}

export function choisirAchatDirect(ligne: Omit<LignePanier, "quantite">) {
  achatDirect.ecrire(() => [{ ...ligne, quantite: 1 }]);
}

export function nombreArticles(lignes: LignePanier[]): number {
  return lignes.reduce((s, l) => s + l.quantite, 0);
}

export function totalPanier(lignes: LignePanier[]): number {
  return lignes.reduce((s, l) => s + l.prixFcfa * l.quantite, 0);
}
