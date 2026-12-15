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

export type ResultatReassort = { ok: true; lignes: { id: string; ajoute: number; stock: number }[] } | { ok: false; message: string };

// Ajoute les quantités reçues au stock, toutes ensemble ou aucune (fonction SQL renouveler_stock).
// « lot » identifie l'envoi : un double clic ou un nouvel essai après une coupure ne compte qu'une fois.
export async function renouvelerStock(lot: string, lignes: { id: string; quantite: number }[]): Promise<ResultatReassort> {
  try {
    const supabase = await clientAdmin();
    const uuid = /^[0-9a-f-]{36}$/i;
    if (!uuid.test(String(lot)) || !Array.isArray(lignes) || lignes.length === 0 || lignes.length > 500) {
      return { ok: false, message: "Indiquez au moins une quantité reçue." };
    }
    if (!lignes.every((l) => uuid.test(String(l?.id)) && Number.isInteger(l.quantite) && l.quantite >= 1 && l.quantite <= 100000)) {
      return { ok: false, message: "Les quantités reçues sont des nombres entiers (1 ou plus)." };
    }
    const { data, error } = await supabase.rpc("renouveler_stock", {
      p_lot: lot,
      p_lignes: lignes.map(({ id, quantite }) => ({ id, quantite })),
    });
    if (error) {
      console.error(error);
      if (error.code === "PGRST202" || error.code === "42883") {
        return { ok: false, message: "La base n’est pas encore à jour : appliquez d’abord le fichier maj-0008 dans Supabase." };
      }
      return { ok: false, message: error.code === "P0001" ? `${error.message}. Rien n’a été ajouté : rechargez la page et réessayez.` : "Enregistrement impossible. Rien n’a été ajouté. Réessayez." };
    }
    updateTag("catalogue");
    refresh();
    const recu = data as { variant_id: string; ajoute: number; stock: number }[];
    return { ok: true, lignes: recu.map((l) => ({ id: l.variant_id, ajoute: l.ajoute, stock: l.stock })) };
  } catch (e) {
    if (e instanceof ErreurAdmin) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "Une erreur est survenue. Réessayez." };
  }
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

// ---- Formulaire produit en un seul écran -------------------------------------
// Le client enchaîne : enregistrerFiche → organiserPhotos (retraits) → ajouterPhotoProduit (×n)
// → organiserPhotos (ordre final) → publierProduit. Chaque appel reste petit (une photo à la fois).

// La contenance n'est plus saisie (elle va dans la description) ; la colonne reste en base, inchangée.
export type VarianteSaisie = { id?: string; couleur: string; teinte: string | null; prix: string; stock: string };
export type FicheSaisie = {
  id?: string;
  nom: string;
  categorieId: string;
  nouvelleCategorie: string;
  description: string;
  misEnAvant: boolean;
  pubMeta: boolean;
  variantes: VarianteSaisie[];
};
export type ResultatFiche = { ok: boolean; message: string; id?: string; champ?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const chaine = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const nombre = (v: unknown): number | null => {
  const brut = chaine(v, 20).replace(/[\s.]/g, "");
  if (!/^\d+$/.test(brut)) return null;
  const n = Number(brut);
  return Number.isSafeInteger(n) ? n : null;
};

// Catégorie existante (même nom, sans tenir compte des majuscules) ou nouvelle.
async function categorieParNom(supabase: ClientAdmin, nom: string): Promise<string> {
  const { data: meme } = await supabase.from("categories").select("id").ilike("nom", nom.replace(/[%_\\]/g, "\\$&")).maybeSingle();
  if (meme) return meme.id as string;
  const base = slugifier(nom);
  if (!base) throw new ErreurAdmin("Le nom de la catégorie doit contenir au moins une lettre ou un chiffre.");
  const { count } = await supabase.from("categories").select("id", { count: "exact", head: true });
  const slug = await slugLibre(supabase, "categories", base);
  const { data, error } = await supabase.from("categories").insert({ nom, slug, ordre: count ?? 0 }).select("id").single();
  if (error || !data) throw new ErreurAdmin("Création de la catégorie impossible.");
  return data.id as string;
}

function lireVariantes(brutes: unknown) {
  if (!Array.isArray(brutes)) return [];
  if (brutes.length > 20) throw new ErreurAdmin("20 variantes maximum.");
  const lignes = [];
  for (const [i, b] of brutes.entries()) {
    const v = (b ?? {}) as Record<string, unknown>;
    const couleur = chaine(v.couleur, 60);
    const prixBrut = chaine(v.prix, 20);
    const stockBrut = chaine(v.stock, 20);
    if (!prixBrut && !couleur) continue; // ligne vide : ignorée (brouillon)
    const prix = nombre(prixBrut);
    if (prix === null) throw new ErreurAdmin(`Ligne ${i + 1} : indiquez le prix en chiffres (FCFA, sans centimes).`);
    const stock = stockBrut ? nombre(stockBrut) : 0;
    if (stock === null || stock > 100000) throw new ErreurAdmin(`Ligne ${i + 1} : le stock est un nombre entier (0 ou plus).`);
    const teinte = chaine(v.teinte, 7);
    const id = chaine(v.id, 40);
    lignes.push({
      id: UUID.test(id) ? id : undefined,
      couleur: couleur || null,
      teinte: /^#[0-9a-fA-F]{6}$/.test(teinte) ? teinte : null,
      prix_fcfa: prix,
      stock,
    });
  }
  return lignes;
}

export async function enregistrerFiche(saisie: FicheSaisie): Promise<ResultatFiche> {
  try {
    const supabase = await clientAdmin();
    const s = (saisie ?? {}) as Partial<FicheSaisie>;
    const nom = chaine(s.nom, 120);
    if (nom.length < 2) return { ok: false, message: "Indiquez le nom du produit (2 caractères minimum).", champ: "nom" };
    const variantes = lireVariantes(s.variantes);

    let categoryId: string | null = null;
    const nouvelle = chaine(s.nouvelleCategorie, 60);
    if (nouvelle) categoryId = await categorieParNom(supabase, nouvelle);
    else if (UUID.test(chaine(s.categorieId, 40))) categoryId = chaine(s.categorieId, 40);

    const champs = {
      nom,
      description: chaine(s.description, 5000),
      category_id: categoryId,
      mis_en_avant: s.misEnAvant === true,
      pub_meta: s.pubMeta === true,
    };

    let id = chaine(s.id, 40);
    if (id) {
      if (!UUID.test(id)) return { ok: false, message: "Produit introuvable : rechargez la page." };
      const { error } = await supabase.from("products").update(champs).eq("id", id);
      if (error) return { ok: false, message: "Enregistrement impossible. Réessayez." };
    } else {
      // L'adresse de la page est créée depuis le nom (et ne change plus ensuite, pour ne pas casser les liens partagés).
      const base = slugifier(nom);
      if (!base) return { ok: false, message: "Le nom doit contenir au moins une lettre ou un chiffre.", champ: "nom" };
      const slug = await slugLibre(supabase, "products", base);
      const { data, error } = await supabase.from("products").insert({ ...champs, slug, visible: false }).select("id").single();
      if (error || !data) return { ok: false, message: messageDoublon(error?.code, "Création impossible. Réessayez.") };
      id = data.id as string;
    }

    // Variantes : mise à jour, ajout, retrait.
    const { data: existantes, error: e1 } = await supabase.from("variants").select("id").eq("product_id", id);
    if (e1) throw e1;
    const connues = new Set((existantes ?? []).map((v) => v.id as string));
    const gardees = new Set<string>();
    for (const { id: vid, ...v } of variantes) {
      if (vid && connues.has(vid)) {
        gardees.add(vid);
        const { error } = await supabase.from("variants").update(v).eq("id", vid);
        if (error) return { ok: false, id, message: "Une variante n’a pas pu être enregistrée. Réessayez." };
      } else {
        const { error } = await supabase.from("variants").insert({ ...v, product_id: id });
        if (error) return { ok: false, id, message: "Une variante n’a pas pu être ajoutée. Réessayez." };
      }
    }
    const aRetirer = [...connues].filter((v) => !gardees.has(v));
    if (aRetirer.length) {
      const { error } = await supabase.from("variants").delete().in("id", aRetirer);
      if (error) return { ok: false, id, message: "Une variante n’a pas pu être retirée. Réessayez." };
    }
    updateTag("catalogue");
    return { ok: true, id, message: "Informations enregistrées." };
  } catch (e) {
    if (e instanceof ErreurAdmin) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "Une erreur est survenue. Réessayez." };
  }
}

// Ajoute une photo et renvoie son identifiant (pour l'ordre final).
export async function ajouterPhotoProduit(fd: FormData): Promise<ResultatFiche> {
  try {
    const supabase = await clientAdmin();
    const produitId = texte(fd, "product_id", 40);
    if (!UUID.test(produitId)) return { ok: false, message: "Produit introuvable." };
    const fichier = fichierImage(fd, "fichier");
    if (!fichier) return { ok: false, message: "Choisissez une photo." };
    const { data: existantes, error } = await supabase.from("product_images").select("ordre").eq("product_id", produitId);
    if (error) throw error;
    const pris = new Set((existantes ?? []).map((p) => p.ordre as number));
    const ordre = [1, 2, 3, 4].find((o) => !pris.has(o));
    if (!ordre) return { ok: false, message: `${PHOTOS_MAX} photos maximum.` };
    const { url } = await envoyerImage(supabase, fichier, `produits/${produitId}`);
    const { data, error: e2 } = await supabase
      .from("product_images")
      .insert({ product_id: produitId, url, alt: texte(fd, "alt", 200), ordre })
      .select("id")
      .single();
    if (e2 || !data) {
      const chemin = cheminDepuisUrl(url);
      if (chemin) await supabase.storage.from(BUCKET).remove([chemin]);
      return { ok: false, message: "Photo envoyée mais non enregistrée. Réessayez." };
    }
    updateTag("catalogue");
    return { ok: true, id: data.id as string, message: "Photo ajoutée." };
  } catch (e) {
    if (e instanceof ErreurAdmin) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "Envoi de la photo impossible. Réessayez." };
  }
}

// Garde les photos « ids » dans cet ordre (la première est la principale) et supprime les autres.
export async function organiserPhotos(produitId: string, ids: string[]): Promise<EtatAction> {
  return executer(async () => {
    const supabase = await clientAdmin();
    if (!UUID.test(String(produitId)) || !Array.isArray(ids) || ids.length > PHOTOS_MAX) return echec("Photos invalides.");
    const { data: photos, error } = await supabase.from("product_images").select("*").eq("product_id", produitId);
    if (error) throw error;
    const parId = new Map((photos ?? []).map((p) => [p.id as string, p]));
    const voulues = ids.filter((i) => parId.has(i));
    const aSupprimer = (photos ?? []).filter((p) => !voulues.includes(p.id as string));
    if (aSupprimer.length) {
      const { error: e1 } = await supabase.from("product_images").delete().in("id", aSupprimer.map((p) => p.id));
      if (e1) return echec("Suppression d’une photo impossible.");
      const chemins = aSupprimer.map((p) => cheminDepuisUrl(p.url as string)).filter((c): c is string => Boolean(c));
      if (chemins.length) await supabase.storage.from(BUCKET).remove(chemins);
    }
    if (voulues.length) {
      // Un seul upsert : la contrainte d'unicité (produit, ordre) est vérifiée en fin d'instruction.
      const { error: e2 } = await supabase
        .from("product_images")
        .upsert(voulues.map((i, n) => ({ ...parId.get(i), ordre: n + 1 })));
      if (e2) return echec("Réorganisation des photos impossible.");
    }
    updateTag("catalogue");
    return reussite("Photos enregistrées.");
  });
}

export async function publierProduit(id: string, visible: boolean): Promise<EtatAction> {
  const fd = new FormData();
  fd.set("id", String(id));
  fd.set("visible", visible ? "1" : "0");
  return changerVisibilite(null, fd);
}

export async function supprimerProduit(id: string): Promise<EtatAction> {
  const etat = await executer(async () => {
    const supabase = await clientAdmin();
    if (!UUID.test(String(id))) return echec("Produit introuvable.");
    const { data: photos } = await supabase.from("product_images").select("url").eq("product_id", id);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return echec("Suppression impossible. Réessayez.");
    const chemins = (photos ?? []).map((p) => cheminDepuisUrl(p.url as string)).filter((c): c is string => Boolean(c));
    if (chemins.length) await supabase.storage.from(BUCKET).remove(chemins);
    updateTag("catalogue");
    return reussite("Produit supprimé.");
  });
  if (etat?.ok) redirect("/admin/produits");
  return etat;
}
