// Réseaux sociaux de la boutique : liste fermée, chaque adresse doit être en https sur le domaine attendu.

export const RESEAUX = [
  { id: "facebook", nom: "Facebook", domaines: ["facebook.com", "fb.com"], exemple: "https://www.facebook.com/seddya" },
  { id: "instagram", nom: "Instagram", domaines: ["instagram.com"], exemple: "https://www.instagram.com/seddya" },
  { id: "tiktok", nom: "TikTok", domaines: ["tiktok.com"], exemple: "https://www.tiktok.com/@seddya" },
  { id: "whatsapp", nom: "WhatsApp", domaines: ["whatsapp.com", "wa.me"], exemple: "https://whatsapp.com/channel/…" },
  { id: "youtube", nom: "YouTube", domaines: ["youtube.com", "youtu.be"], exemple: "https://www.youtube.com/@seddya" },
  { id: "x", nom: "X", domaines: ["x.com", "twitter.com"], exemple: "https://x.com/seddya" },
  { id: "linkedin", nom: "LinkedIn", domaines: ["linkedin.com"], exemple: "https://www.linkedin.com/company/seddya" },
  { id: "snapchat", nom: "Snapchat", domaines: ["snapchat.com"], exemple: "https://www.snapchat.com/add/seddya" },
] as const;

export type ReseauId = (typeof RESEAUX)[number]["id"];
export type LienReseau = { id: ReseauId; nom: string; url: string };

/** Renvoie l'URL normalisée si elle est en https sur un domaine attendu, sinon null. */
export function urlReseauValide(id: ReseauId, brut: string): string | null {
  const reseau = RESEAUX.find((r) => r.id === id);
  if (!reseau) return null;
  let url: URL;
  try {
    url = new URL(brut.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const hote = url.hostname.toLowerCase();
  const ok = reseau.domaines.some((d) => hote === d || hote.endsWith(`.${d}`));
  return ok && brut.length <= 300 ? url.toString() : null;
}

const EMAIL = /^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]{2,}$/;
export const emailValide = (v: string) => v.length <= 254 && EMAIL.test(v);

/** Lien de slide : chemin interne (/catalogue…) ou https://. */
export function lienSlideValide(brut: string): string | null {
  const v = brut.trim();
  if (!v) return null;
  if (/^\/(?!\/)[^\s]*$/.test(v)) return v.slice(0, 300);
  try {
    const u = new URL(v);
    return u.protocol === "https:" && !u.username && !u.password ? u.toString().slice(0, 300) : null;
  } catch {
    return null;
  }
}
