// Adresse publique du site : NEXT_PUBLIC_SITE_URL (ex. https://seddya.com) si réglée,
// sinon l'adresse de production Vercel, sinon le serveur local.
export function urlSite(): string {
  const brut =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000";
  return brut.replace(/\/+$/, "");
}

export const urlAbsolue = (chemin: string) => (/^https?:\/\//.test(chemin) ? chemin : `${urlSite()}${chemin.startsWith("/") ? "" : "/"}${chemin}`);

// Description courte (≤ 155 caractères), coupée au dernier mot entier.
export function resume(texte: string, max = 155): string {
  const plat = texte.replace(/\s+/g, " ").trim();
  if (plat.length <= max) return plat;
  const coupe = plat.slice(0, max - 1);
  return `${coupe.slice(0, Math.max(coupe.lastIndexOf(" "), 60)).replace(/[,;:.\s]+$/, "")}…`;
}
