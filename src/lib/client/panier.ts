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

// Remet le panier d'accord avec la boutique : retire les articles disparus, met à jour prix, noms et photos.
// Renvoie le nombre d'articles retirés.
export function synchroniserPanier(
  verifies: { variantId: string; nom: string; produitSlug: string; libelle: string; prixFcfa: number; image: string | null }[],
  ids: string[],
): number {
  const parId = new Map(verifies.map((v) => [v.variantId, v]));
  const verifiesIds = new Set(ids);
  let retires = 0;
  magasin.ecrire((lignes) => {
    const suivantes = lignes.flatMap((l) => {
      if (!verifiesIds.has(l.variantId)) return [l];
      const v = parId.get(l.variantId);
      if (!v) {
        retires += 1;
        return [];
      }
      const maj = { ...l, nom: v.nom, produitSlug: v.produitSlug, libelle: v.libelle, prixFcfa: v.prixFcfa, image: v.image ?? l.image };
      return [maj];
    });
    const change = retires > 0 || suivantes.some((l, i) => JSON.stringify(l) !== JSON.stringify(lignes[i]));
    return change ? suivantes : lignes;
  });
  return retires;
}

export function retirerDuPanier(ids: string[]) {
  const set = new Set(ids);
  magasin.ecrire((lignes) => lignes.filter((l) => !set.has(l.variantId)));
}
