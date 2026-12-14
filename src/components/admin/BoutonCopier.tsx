"use client";

import { useState } from "react";

// Copie une adresse du site (chemin relatif complété avec l'origine courante).
export function BoutonCopier({ chemin, libelle }: { chemin: string; libelle: string }) {
  const [copie, setCopie] = useState(false);
  async function copier() {
    const url = new URL(chemin, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copiez ce lien :", url);
    }
    setCopie(true);
    window.setTimeout(() => setCopie(false), 2500);
  }
  return (
    <button type="button" onClick={copier} className="rounded-full border border-bordure bg-surface px-4 text-sm font-semibold">
      <span aria-live="polite">{copie ? "Lien copié ✓" : libelle}</span>
    </button>
  );
}
