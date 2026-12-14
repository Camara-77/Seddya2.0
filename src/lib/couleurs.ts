// Teinte des pastilles de couleur (nom de variante → couleur affichée).
// À remplacer plus tard par un champ hexadécimal sur la variante, saisi dans le back-office.
const TEINTES: Record<string, string> = {
  cuivre: "#a8390a",
  noir: "#141516",
  blanc: "#f4f1ec",
  argent: "#b9bcc0",
  inox: "#b9bcc0",
  bleu: "#2f5d8a",
  vert: "#3f7a4f",
  rouge: "#b3261e",
  rose: "#d98a9b",
  gris: "#7d8086",
  beige: "#d9c6a8",
  or: "#c9a227",
};

export function teinte(couleur: string): string | null {
  return TEINTES[couleur.trim().toLowerCase()] ?? null;
}
