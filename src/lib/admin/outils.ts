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

export { slugifier } from "@/lib/slug";

type TableSlug = "products" | "categories";

// Adresse libre : « base », sinon « base-2 », « base-3 »… (en ignorant la ligne « exclure » lors d'une modification).
export async function slugLibre(supabase: ClientAdmin, table: TableSlug, base: string, exclure?: string): Promise<string> {
  const racine = base.slice(0, 74).replace(/-+$/g, "") || "page";
  const { data, error } = await supabase.from(table).select("id, slug").like("slug", `${racine}%`);
  if (error) throw error;
  const pris = new Set((data ?? []).filter((l) => l.id !== exclure).map((l) => l.slug as string));
  if (!pris.has(racine)) return racine;
  for (let n = 2; n < 1000; n++) {
    const candidat = `${racine}-${n}`;
    if (!pris.has(candidat)) return candidat;
  }
  return `${racine}-${crypto.randomUUID().slice(0, 6)}`;
}

// Formats acceptés : JPEG, PNG, WebP (pas de SVG, qui peut contenir du script).
const TYPES_IMAGES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Vérifie la signature binaire du fichier : le type annoncé par le navigateur ne suffit pas.
function signatureValide(octets: Uint8Array, type: string): boolean {
  const debut = (...o: number[]) => o.every((v, i) => octets[i] === v);
  if (type === "image/jpeg") return debut(0xff, 0xd8, 0xff);
  if (type === "image/png") return debut(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
  if (type === "image/webp")
    return debut(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...octets.slice(8, 12)) === "WEBP";
  return false;
}
const TAILLE_MAX = 5 * 1024 * 1024;
export const BUCKET = "site";

export function fichierImage(fd: FormData, cle: string): File | null {
  const f = fd.get(cle);
  return f instanceof File && f.size > 0 ? f : null;
}

// Envoie une image dans le bucket public « site » et renvoie son URL publique.
export async function envoyerImage(supabase: ClientAdmin, fichier: File, dossier: string) {
  const ext = TYPES_IMAGES[fichier.type];
  if (!ext) throw new ErreurAdmin("Format accepté : JPEG, PNG ou WebP.");
  if (fichier.size > TAILLE_MAX) throw new ErreurAdmin("Image trop lourde (5 Mo maximum).");
  const octets = new Uint8Array(await fichier.arrayBuffer());
  if (!signatureValide(octets, fichier.type)) throw new ErreurAdmin("Ce fichier n’est pas une image valide.");
  // Nom de fichier généré : le nom d'origine n'est jamais utilisé.
  const chemin = `${dossier}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(chemin, octets, {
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
