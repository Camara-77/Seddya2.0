"use client";

import { useSyncExternalStore } from "react";

// Petit magasin persistant en localStorage, sans dépendance (synchronisé entre onglets).
export function creerMagasin<T>(cle: string, initial: T) {
  let valeur: T = initial;
  let charge = false;
  const abonnes = new Set<() => void>();

  function charger() {
    if (charge || typeof window === "undefined") return;
    charge = true;
    try {
      const brut = window.localStorage.getItem(cle);
      if (brut) valeur = JSON.parse(brut) as T;
    } catch {
      valeur = initial;
    }
  }

  function notifier() {
    abonnes.forEach((f) => f());
  }

  function lire(): T {
    charger();
    return valeur;
  }

  function ecrire(maj: (precedent: T) => T) {
    charger();
    valeur = maj(valeur);
    try {
      window.localStorage.setItem(cle, JSON.stringify(valeur));
    } catch {
      // Stockage plein ou désactivé : on garde la valeur en mémoire.
    }
    notifier();
  }

  function abonner(f: () => void) {
    abonnes.add(f);
    const surStockage = (e: StorageEvent) => {
      if (e.key !== cle) return;
      charge = false;
      notifier();
    };
    window.addEventListener("storage", surStockage);
    return () => {
      abonnes.delete(f);
      window.removeEventListener("storage", surStockage);
    };
  }

  function useValeur(): T {
    return useSyncExternalStore(abonner, lire, () => initial);
  }

  return { lire, ecrire, useValeur };
}
