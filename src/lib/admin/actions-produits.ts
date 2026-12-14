"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clientAdmin, ErreurAdmin, type ClientAdmin } from "./garde";
import {
  BUCKET,
  cheminDepuisUrl,
  echec,
  entier,
  envoyerImage,
  executer,
  fichierImage,
  reussite,
  slugifier,
  slugLibre,
  texte,
  type EtatAction,
} from "./outils";

const PHOTOS_MIN = 3;
const PHOTOS_MAX = 4;

// Adresse de la page : celle saisie (nettoyée) ou, si vide, créée depuis le nom ; rendue unique (-2, -3…).
async function champsProduit(supabase: ClientAdmin, fd: FormData, id?: string) {
  const nom = texte(fd, "nom", 120);
  if (!nom) throw new ErreurAdmin("Le nom est obligatoire.");
  const base = slugifier(texte(fd, "slug", 80) || nom);
  if (!base) throw new ErreurAdmin("Le nom doit contenir au moins une lettre ou un chiffre.");
  const slug = await slugLibre(supabase, "products", base, id);
  return {
    nom,
    slug,
    description: texte(fd, "description", 5000),
    category_id: texte(fd, "category_id", 40) || null,
    mis_en_avant: fd.get("mis_en_avant") === "on",
    pub_meta: fd.get("pub_meta") === "on",
  };
}

function messageDoublon(code: string | undefined, defaut: string) {
  return code === "23505" ? "Cette adresse de page est déjà utilisée par un autre produit : réessayez." : defaut;
}

export async function creerProduit(_: EtatAction, fd: FormData): Promise<EtatAction> {
  let id: string | null = null;
  const etat = await executer(async () => {
    const supabase = await clientAdmin();
    const { data, error } = await supabase
      .from("products")
      .insert({ ...(await champsProduit(supabase, fd)), visible: false })
      .select("id")
      .single();
    if (error) return echec(messageDoublon(error.code, "Création impossible."));
    id = data.id as string;
    return reussite("Produit créé.");
  });
  if (id) redirect(`/admin/produits/${id}`);
  return etat;
}

export async function modifierProduit(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const { error } = await supabase.from("products").update(await champsProduit(supabase, fd, id)).eq("id", id);
    if (error) return echec(messageDoublon(error.code, "Enregistrement impossible."));
    updateTag("catalogue");
    return reussite("Produit enregistré.");
  });
}

async function compter(supabase: ClientAdmin, table: "product_images" | "variants", produitId: string) {
  const { count, error } = await supabase.from(table).select("id", { count: "exact", head: true }).eq("product_id", produitId);
  if (error) throw error;
  return count ?? 0;
}

async function estVisible(supabase: ClientAdmin, produitId: string) {
  const { data } = await supabase.from("products").select("visible").eq("id", produitId).single();
  return Boolean(data?.visible);
}

export async function changerVisibilite(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const visible = fd.get("visible") === "1";
    if (visible) {
      const photos = await compter(supabase, "product_images", id);
      if (photos < PHOTOS_MIN) return echec(`Ajoutez au moins ${PHOTOS_MIN} photos avant de rendre le produit visible (${photos} pour l’instant).`);
      const variantes = await compter(supabase, "variants", id);
      if (variantes === 0) return echec("Ajoutez au moins une variante avec un prix avant de rendre le produit visible.");
    }
    const { error } = await supabase.from("products").update({ visible }).eq("id", id);
    if (error) return echec("Changement impossible.");
    updateTag("catalogue");
    return reussite(visible ? "Le produit est visible dans la boutique." : "Le produit est masqué.");
  });
}

// ---- Photos ----------------------------------------------------------------

export async function envoyerPhoto(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const produitId = texte(fd, "product_id", 40);
    const fichier = fichierImage(fd, "fichier");
    if (!fichier) return echec("Choisissez une photo.");

    const { data: existantes, error } = await supabase.from("product_images").select("ordre").eq("product_id", produitId);
    if (error) throw error;
    const pris = new Set((existantes ?? []).map((p) => p.ordre as number));
    const ordre = [1, 2, 3, 4].find((o) => !pris.has(o));
    if (!ordre) return echec(`${PHOTOS_MAX} photos maximum : supprimez-en une d’abord.`);

    const { url } = await envoyerImage(supabase, fichier, `produits/${produitId}`);
    const { error: e2 } = await supabase
      .from("product_images")
      .insert({ product_id: produitId, url, alt: texte(fd, "alt", 200), ordre });
    if (e2) return echec("Photo envoyée mais non enregistrée. Réessayez.");
    updateTag("catalogue");
    return reussite("Photo ajoutée.");
  });
}

export async function supprimerPhoto(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const { data: photo, error } = await supabase.from("product_images").select("url, product_id").eq("id", id).single();
    if (error || !photo) return echec("Photo introuvable.");
    const produitId = photo.product_id as string;
    if ((await estVisible(supabase, produitId)) && (await compter(supabase, "product_images", produitId)) <= PHOTOS_MIN) {
      return echec(`Un produit visible garde au moins ${PHOTOS_MIN} photos : ajoutez-en une ou masquez le produit d’abord.`);
    }
    const { error: e2 } = await supabase.from("product_images").delete().eq("id", id);
    if (e2) return echec("Suppression impossible.");
    const chemin = cheminDepuisUrl(photo.url as string);
    if (chemin) await supabase.storage.from(BUCKET).remove([chemin]);
    updateTag("catalogue");
    return reussite("Photo supprimée.");
  });
}

// Échange la photo avec la première (photo principale).
export async function photoPrincipale(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const { data: photo } = await supabase.from("product_images").select("*").eq("id", id).single();
    if (!photo) return echec("Photo introuvable.");
    const { data: premiere } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", photo.product_id)
      .order("ordre")
      .limit(1)
      .single();
    if (!premiere || premiere.id === photo.id) return reussite("C’est déjà la photo principale.");
    const { error } = await supabase.from("product_images").upsert([
      { ...photo, ordre: premiere.ordre },
      { ...premiere, ordre: photo.ordre },
    ]);
    if (error) return echec("Réorganisation impossible.");
    updateTag("catalogue");
    return reussite("Photo principale changée.");
  });
}

// ---- Variantes -------------------------------------------------------------

function champsVariante(fd: FormData) {
  const prix = entier(fd, "prix_fcfa");
  const stock = entier(fd, "stock");
  if (prix === null) throw new ErreurAdmin("Prix invalide : un nombre entier en FCFA.");
  if (stock === null) throw new ErreurAdmin("Stock invalide : un nombre entier.");
  const teinte = texte(fd, "teinte", 7);
  return {
    couleur: texte(fd, "couleur", 60) || null,
    teinte: /^#[0-9a-fA-F]{6}$/.test(teinte) && fd.get("sans_teinte") !== "on" ? teinte : null,
    contenance: texte(fd, "contenance", 60) || null,
    prix_fcfa: prix,
    stock,
  };
}

export async function ajouterVariante(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const { error } = await supabase
      .from("variants")
      .insert({ ...champsVariante(fd), product_id: texte(fd, "product_id", 40) });
    if (error) return echec("Ajout impossible.");
    updateTag("catalogue");
    return reussite("Variante ajoutée.");
  });
}

export async function modifierVariante(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const { error } = await supabase.from("variants").update(champsVariante(fd)).eq("id", texte(fd, "id", 40));
    if (error) return echec("Enregistrement impossible.");
    updateTag("catalogue");
    return reussite("Variante enregistrée.");
  });
}

export async function supprimerVariante(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const id = texte(fd, "id", 40);
    const { data: v } = await supabase.from("variants").select("product_id").eq("id", id).single();
    if (!v) return echec("Variante introuvable.");
    const produitId = v.product_id as string;
    if ((await estVisible(supabase, produitId)) && (await compter(supabase, "variants", produitId)) <= 1) {
      return echec("Un produit visible garde au moins une variante : masquez-le d’abord.");
    }
    const { error } = await supabase.from("variants").delete().eq("id", id);
    if (error) return echec("Suppression impossible.");
    updateTag("catalogue");
    return reussite("Variante supprimée.");
  });
}

export async function majStock(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const stock = entier(fd, "stock");
    if (stock === null) return echec("Stock invalide.");
    if (stock > 100000) return echec("Stock trop élevé (100 000 max).");
    const { data, error } = await supabase.from("variants").update({ stock }).eq("id", texte(fd, "id", 40)).select("id");
    if (error) return echec("Enregistrement impossible. Réessayez.");
    if (!data?.length) return echec("Variante introuvable : rechargez la page.");
    updateTag("catalogue");
    refresh();
    return reussite(`Stock enregistré : ${stock}.`);
  });
}

// ---- Catégories ------------------------------------------------------------

export async function creerCategorie(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const nom = texte(fd, "nom", 60);
    if (!nom) return echec("Indiquez un nom de catégorie.");
    const { count } = await supabase.from("categories").select("id", { count: "exact", head: true });
    const base = slugifier(nom);
    if (!base) return echec("Le nom doit contenir au moins une lettre ou un chiffre.");
    const { data: meme } = await supabase.from("categories").select("id").ilike("nom", nom.replace(/[%_\\]/g, "\\$&")).maybeSingle();
    if (meme) return echec("Cette catégorie existe déjà.");
    const slug = await slugLibre(supabase, "categories", base);
    const { error } = await supabase.from("categories").insert({ nom, slug, ordre: count ?? 0 });
    if (error) return echec(error.code === "23505" ? "Cette catégorie existe déjà." : "Création impossible.");
    updateTag("catalogue");
    return reussite("Catégorie ajoutée.");
  });
}

export async function supprimerCategorie(_: EtatAction, fd: FormData): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    const { error } = await supabase.from("categories").delete().eq("id", texte(fd, "id", 40));
    if (error) return echec("Suppression impossible.");
    updateTag("catalogue");
    return reussite("Catégorie supprimée (ses produits restent, sans catégorie).");
  });
}
