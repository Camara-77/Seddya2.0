// Adresse de page (« slug ») : minuscules, sans accents, mots séparés par des tirets.
// « Thermos Inox 1 L » → « thermos-inox-1-l ».
export function slugifier(valeur: string): string {
  return valeur
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}
