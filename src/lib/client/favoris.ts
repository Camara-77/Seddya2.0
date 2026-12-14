"use client";

import { creerMagasin } from "./stockage";

const VIDE: string[] = [];
const magasin = creerMagasin<string[]>("seddya:favoris", VIDE);

export const useFavoris = magasin.useValeur;

export function basculerFavori(slug: string) {
  magasin.ecrire((slugs) => (slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug]));
}
