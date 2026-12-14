import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient, supabaseConfigure } from "@/lib/supabase/public";
import { categoriesDemo, contenuDemo, produitsDemo, textesParDefaut } from "./demo";
import type { Categorie, ContenuSite, Produit } from "./types";

// Lecture des données de la boutique : Supabase si configuré, sinon jeu de démonstration.
// Étiquettes de cache : "catalogue" et "contenu" (à invalider depuis le back-office).

type LigneProduit = {
  id: string;
  nom: string;
  slug: string;
  description: string;
  mis_en_avant: boolean;
  categories: { slug: string } | null;
  product_images: { url: string; alt: string; ordre: number }[];
  variants: { id: string; couleur: string | null; teinte: string | null; contenance: string | null; prix_fcfa: number; stock: number }[];
};

const SELECT_PRODUIT =
  "id, nom, slug, description, mis_en_avant, categories(slug), product_images(url, alt, ordre), variants(id, couleur, teinte, contenance, prix_fcfa, stock)";

function versProduit(l: LigneProduit): Produit {
  return {
    id: l.id,
    nom: l.nom,
    slug: l.slug,
    description: l.description,
    categorieSlug: l.categories?.slug ?? null,
    misEnAvant: l.mis_en_avant,
    images: [...l.product_images]
      .sort((a, b) => a.ordre - b.ordre)
      .map((i) => ({ url: i.url, alt: i.alt || l.nom })),
    variantes: [...l.variants]
      .sort((a, b) => a.prix_fcfa - b.prix_fcfa)
      .map((v) => ({
        id: v.id,
        couleur: v.couleur,
        teinte: v.teinte,
        contenance: v.contenance,
        prixFcfa: v.prix_fcfa,
        stock: v.stock,
      })),
  };
}

export async function listerProduits(): Promise<Produit[]> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  if (!supabaseConfigure()) return produitsDemo;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(SELECT_PRODUIT)
    .eq("visible", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Lecture des produits impossible : ${error.message}`);
  return (data as unknown as LigneProduit[]).map(versProduit);
}

export async function produitParSlug(slug: string): Promise<Produit | null> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  if (!supabaseConfigure()) return produitsDemo.find((p) => p.slug === slug) ?? null;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(SELECT_PRODUIT)
    .eq("visible", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Lecture du produit impossible : ${error.message}`);
  return data ? versProduit(data as unknown as LigneProduit) : null;
}

export async function listerCategories(): Promise<Categorie[]> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  if (!supabaseConfigure()) return categoriesDemo;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, nom, slug")
    .order("ordre");
  if (error) throw new Error(`Lecture des catégories impossible : ${error.message}`);
  return data;
}

type Valeur = Record<string, unknown>;
const texte = (v: unknown, defaut = ""): string => (typeof v === "string" ? v : defaut);
const texteOuNull = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

export async function lireContenu(): Promise<ContenuSite> {
  "use cache";
  cacheTag("contenu");
  cacheLife("hours");
  if (!supabaseConfigure()) return contenuDemo;

  const { data, error } = await createPublicClient().from("site_content").select("cle, valeur");
  if (error) throw new Error(`Lecture du contenu impossible : ${error.message}`);
  const parCle = new Map<string, Valeur>(data.map((l) => [l.cle as string, (l.valeur ?? {}) as Valeur]));
  const logo = parCle.get("logo") ?? {};
  const banniere = parCle.get("banniere") ?? {};
  const whatsapp = parCle.get("whatsapp") ?? {};
  const footer = parCle.get("footer") ?? {};
  const mentions = parCle.get("mentions_legales") ?? {};
  const textes = parCle.get("textes") ?? {};
  return {
    logo: { url: texteOuNull(logo.url), alt: texte(logo.alt, "Seddya") },
    banniere: {
      titre: texte(banniere.titre),
      texte: texte(banniere.texte),
      imageUrl: texteOuNull(banniere.image_url),
    },
    whatsapp: { numero: texte(whatsapp.numero) },
    footer: { texte: texte(footer.texte) },
    mentionsLegales: { texte: texte(mentions.texte) },
    textes: {
      populaires: texte(textes.populaires) || textesParDefaut.populaires,
      panierVide: texte(textes.panier_vide) || textesParDefaut.panierVide,
      livraison: texte(textes.livraison) || textesParDefaut.livraison,
      confirmation: texte(textes.confirmation) || textesParDefaut.confirmation,
    },
  };
}
