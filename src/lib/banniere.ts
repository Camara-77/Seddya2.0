// Nombre maximal de slides dans la bannière (vérifié aussi par la base, maj-0006).
export const SLIDES_MAX = 10;

// Tailles de texte au choix, photo par photo (colonnes ajoutées par maj-0009).
export const TAILLES_TEXTE = [
  { valeur: "petit", libelle: "Petit" },
  { valeur: "moyen", libelle: "Moyen" },
  { valeur: "grand", libelle: "Grand" },
  { valeur: "tres-grand", libelle: "Très grand" },
] as const;
export type TailleTexte = (typeof TAILLES_TEXTE)[number]["valeur"];

export const tailleTexte = (v: unknown): TailleTexte => TAILLES_TEXTE.find((t) => t.valeur === v)?.valeur ?? "moyen";

// Tailles bornées, relatives à la largeur de la bannière (cqw) : l'aperçu du back-office est donc fidèle.
export const CLASSE_TITRE: Record<TailleTexte, string> = {
  petit: "text-[clamp(1.375rem,3cqw,2rem)]",
  moyen: "text-[clamp(1.75rem,4.2cqw,2.875rem)]",
  grand: "text-[clamp(2.125rem,5.2cqw,3.5rem)]",
  "tres-grand": "text-[clamp(2.5rem,6.2cqw,4.25rem)]",
};
export const CLASSE_DESCRIPTION: Record<TailleTexte, string> = {
  petit: "text-[clamp(0.875rem,1.4cqw,0.9375rem)]",
  moyen: "text-[clamp(1rem,1.7cqw,1.125rem)]",
  grand: "text-[clamp(1.125rem,2.1cqw,1.375rem)]",
  "tres-grand": "text-[clamp(1.25rem,2.5cqw,1.625rem)]",
};
