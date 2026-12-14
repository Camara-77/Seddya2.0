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
const magasin = creerMagasin<LignePanier[]>("seddya:panier", VIDE);

export const usePanier = magasin.useValeur;

export function ajouterAuPanier(ligne: Omit<LignePanier, "quantite">, quantite = 1) {
  magasin.ecrire((lignes) => {
    const existante = lignes.find((l) => l.variantId === ligne.variantId);
    if (existante) {
      return lignes.map((l) =>
        l.variantId === ligne.variantId ? { ...l, quantite: Math.min(QUANTITE_MAX, l.quantite + quantite) } : l,
      );
    }
    return [...lignes, { ...ligne, quantite }];
  });
}

export function changerQuantite(variantId: string, quantite: number) {
  magasin.ecrire((lignes) =>
    quantite <= 0
      ? lignes.filter((l) => l.variantId !== variantId)
      : lignes.map((l) => (l.variantId === variantId ? { ...l, quantite: Math.min(QUANTITE_MAX, quantite) } : l)),
  );
}

export function viderPanier() {
  magasin.ecrire(() => VIDE);
}

export function nombreArticles(lignes: LignePanier[]): number {
  return lignes.reduce((s, l) => s + l.quantite, 0);
}

export function totalPanier(lignes: LignePanier[]): number {
  return lignes.reduce((s, l) => s + l.prixFcfa * l.quantite, 0);
}
