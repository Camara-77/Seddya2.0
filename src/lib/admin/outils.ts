import { ErreurAdmin, type ClientAdmin } from "./garde";

export type EtatAction = { ok: boolean; message: string } | null;

export const reussite = (message: string): EtatAction => ({ ok: true, message });
export const echec = (message: string): EtatAction => ({ ok: false, message });

// Exécute une action admin et transforme les erreurs en message lisible.
export async function executer(fn: () => Promise<EtatAction>): Promise<EtatAction> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ErreurAdmin) return echec(e.message);
    console.error(e);
    return echec("Une erreur est survenue. Réessayez.");
  }
}

export function texte(fd: FormData, cle: string, max = 2000): string {
  const v = fd.get(cle);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function entier(fd: FormData, cle: string): number | null {
  const brut = texte(fd, cle, 20).replace(/[\s.]/g, "");
  if (!/^\d+$/.test(brut)) return null;
  const n = Number(brut);
  return Number.isSafeInteger(n) ? n : null;
}

export function slugifier(valeur: string): string {
  return valeur
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const TYPES_IMAGES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};
const TAILLE_MAX = 5 * 1024 * 1024;
export const BUCKET = "site";

export function fichierImage(fd: FormData, cle: string): File | null {
  const f = fd.get(cle);
  return f instanceof File && f.size > 0 ? f : null;
}

// Envoie une image dans le bucket public « site » et renvoie son URL publique.
export async function envoyerImage(supabase: ClientAdmin, fichier: File, dossier: string) {
  const ext = TYPES_IMAGES[fichier.type];
  if (!ext) throw new ErreurAdmin("Format accepté : JPEG, PNG, WebP, AVIF ou SVG.");
  if (fichier.size > TAILLE_MAX) throw new ErreurAdmin("Image trop lourde (5 Mo maximum).");
  const chemin = `${dossier}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(chemin, fichier, {
    contentType: fichier.type,
    cacheControl: "31536000",
  });
  if (error) throw new ErreurAdmin(`Envoi de l’image impossible : ${error.message}`);
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(chemin);
  return { url: data.publicUrl, chemin };
}

export function cheminDepuisUrl(url: string): string | null {
  const repere = `/object/public/${BUCKET}/`;
  const i = url.indexOf(repere);
  return i >= 0 ? decodeURIComponent(url.slice(i + repere.length)) : null;
}
