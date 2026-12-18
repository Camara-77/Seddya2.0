import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient, supabaseConfigure } from "@/lib/supabase/public";
import { aProposParDefaut, categoriesDemo, contenuDemo, faqParDefaut, produitsDemo, referencementParDefaut, slideParDefaut, textesParDefaut } from "./demo";
import type { Categorie, ContenuSite, NumeroContact, Produit, SlideBanniere } from "./types";
import { tailleTexte } from "@/lib/banniere";
import { RESEAUX, emailValide, lienSlideValide, urlReseauValide, type LienReseau } from "@/lib/reseaux/reseaux";

// Lecture des données de la boutique : Supabase si configuré, sinon jeu de démonstration.
// Si Supabase est configuré mais ne répond pas (tables pas encore créées, réseau…),
// la boutique ne plante pas : elle bascule sur la démonstration et etatBase() le signale.
// Les erreurs ne sont pas mises en cache : la base est réessayée à chaque rendu.
// Étiquettes de cache : "catalogue" et "contenu" (à invalider depuis le back-office).

type LigneProduit = {
  id: string;
  nom: string;
  slug: string;
  description: string;
  mis_en_avant: boolean;
  pub_meta: boolean;
  categories: { slug: string } | null;
  product_images: { url: string; alt: string; ordre: number }[];
  variants: { id: string; couleur: string | null; teinte: string | null; contenance: string | null; prix_fcfa: number; stock: number }[];
};

const SELECT_PRODUIT =
  "id, nom, slug, description, mis_en_avant, pub_meta, categories(slug), product_images(url, alt, ordre), variants(id, couleur, teinte, contenance, prix_fcfa, stock)";

function versProduit(l: LigneProduit): Produit {
  return {
    id: l.id,
    nom: l.nom,
    slug: l.slug,
    description: l.description,
    categorieSlug: l.categories?.slug ?? null,
    misEnAvant: l.mis_en_avant,
    pubMeta: l.pub_meta,
    images: [...l.product_images]
      .sort((a, b) => a.ordre - b.ordre)
      .map((i, n) => ({ url: i.url, alt: n === 0 ? i.alt || l.nom : `${i.alt || l.nom} – photo ${n + 1}` })),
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

async function listerProduitsBase(): Promise<Produit[]> {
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

async function produitParSlugBase(slug: string): Promise<Produit | null> {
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

async function listerCategoriesBase(): Promise<Categorie[]> {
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

type LigneSlide = { id: string; image_url: string | null; titre: string; sous_titre: string; bouton: string; lien: string | null; taille_titre?: string; taille_description?: string; product_id?: string | null };

// Slides actives ; null si la table n'existe pas encore (maj-0006 pas appliquée).
async function lireSlides(): Promise<SlideBanniere[] | null> {
  const { data, error } = await createPublicClient()
    .from("banner_slides")
    // « * » : les colonnes de taille n'existent qu'après maj-0009.
    .select("*")
    .eq("actif", true)
    .order("ordre")
    .limit(10);
  if (error) return null;
  const lignes = data as LigneSlide[];
  // Articles liés (maj-0010) : la RLS ne renvoie que les produits visibles ; un article masqué rend la photo non cliquable.
  const ids = [...new Set(lignes.map((l) => l.product_id).filter((id): id is string => Boolean(id)))];
  const articles = new Map<string, { slug: string; nom: string }>();
  if (ids.length > 0) {
    const { data: produits } = await createPublicClient().from("products").select("id, slug, nom").in("id", ids).eq("visible", true);
    for (const p of (produits ?? []) as { id: string; slug: string; nom: string }[]) articles.set(p.id, { slug: p.slug, nom: p.nom });
  }
  return lignes.map((l) => ({
    id: l.id,
    imageUrl: l.image_url,
    titre: l.titre,
    sousTitre: l.sous_titre,
    bouton: l.bouton,
    lien: l.lien ? lienSlideValide(l.lien) : null,
    tailleTitre: tailleTexte(l.taille_titre),
    tailleDescription: tailleTexte(l.taille_description),
    article: l.product_id ? (articles.get(l.product_id) ?? null) : null,
  }));
}

async function lireContenuBase(): Promise<ContenuSite> {
  "use cache";
  cacheTag("contenu");
  cacheLife("hours");
  if (!supabaseConfigure()) return contenuDemo;

  const [{ data, error }, slidesBase] = await Promise.all([createPublicClient().from("site_content").select("cle, valeur"), lireSlides()]);
  if (error) throw new Error(`Lecture du contenu impossible : ${error.message}`);
  const parCle = new Map<string, Valeur>(data.map((l) => [l.cle as string, (l.valeur ?? {}) as Valeur]));
  const logo = parCle.get("logo") ?? {};
  const banniere = parCle.get("banniere") ?? {};
  const whatsapp = parCle.get("whatsapp") ?? {};
  const footer = parCle.get("footer") ?? {};
  const mentions = parCle.get("mentions_legales") ?? {};
  const textes = parCle.get("textes") ?? {};
  const meta = parCle.get("meta") ?? {};
  const tels = parCle.get("telephones") ?? {};
  const lireNumero = (role: NumeroContact["role"]): NumeroContact | null => {
    const v = (tels[role] ?? {}) as Valeur;
    const numero = texte(v.numero).replace(/\D/g, "");
    if (!numero) return null;
    return { role, numero, libelle: texte(v.libelle), whatsapp: v.whatsapp === true, appel: v.appel !== false };
  };
  const telephones = [lireNumero("principal"), lireNumero("secondaire")].filter((n): n is NumeroContact => n !== null);
  const numeroCommandes = telephones.find((n) => n.role === "principal")?.numero ?? texte(whatsapp.numero);
  const pixelId = texte(meta.pixel_id);
  const reseauxBruts = parCle.get("reseaux") ?? {};
  const reseaux = RESEAUX.flatMap((r): LienReseau[] => {
    const url = urlReseauValide(r.id, texte(reseauxBruts[r.id]));
    return url ? [{ id: r.id, nom: r.nom, url }] : [];
  });
  const email = texte((parCle.get("contact") ?? {}).email).trim();
  const ref = parCle.get("referencement") ?? {};
  const verification = texte(ref.google_verification).trim();
  const gaId = texte(ref.ga_id).trim().toUpperCase();
  const faqBrute = Array.isArray((parCle.get("faq") ?? {}).questions) ? ((parCle.get("faq") ?? {}).questions as Valeur[]) : null;
  const faq = faqBrute
    ? faqBrute.map((q) => ({ question: texte(q.question).trim(), reponse: texte(q.reponse).trim() })).filter((q) => q.question && q.reponse)
    : faqParDefaut;
  const ancienneBanniere = {
    titre: texte(banniere.titre),
    texte: texte(banniere.texte),
    imageUrl: texteOuNull(banniere.image_url),
  };
  // Sans slide active (ou avant maj-0006), l'ancienne bannière unique sert de slide.
  const slides: SlideBanniere[] =
    slidesBase && slidesBase.length > 0
      ? slidesBase
      : ancienneBanniere.titre || ancienneBanniere.imageUrl
        ? [{ id: "banniere", imageUrl: ancienneBanniere.imageUrl, titre: ancienneBanniere.titre, sousTitre: ancienneBanniere.texte, bouton: "", lien: null }]
        : [slideParDefaut];
  return {
    logo: { url: texteOuNull(logo.url), alt: texte(logo.alt, "Seddya") },
    banniere: ancienneBanniere,
    slides,
    reseaux,
    email: emailValide(email) ? email : "",
    whatsapp: { numero: numeroCommandes },
    footer: { texte: texte(footer.texte) },
    mentionsLegales: { texte: texte(mentions.texte) },
    meta: { pixelId: /^\d{5,20}$/.test(pixelId) ? pixelId : "" },
    telephones:
      telephones.length > 0
        ? telephones
        : numeroCommandes
          ? [{ role: "principal", numero: numeroCommandes, libelle: "", whatsapp: true, appel: true }]
          : [],
    referencement: {
      titre: texte(ref.titre).trim() || referencementParDefaut.titre,
      description: texte(ref.description).trim() || referencementParDefaut.description,
      googleVerification: /^[\w-]{10,100}$/.test(verification) ? verification : "",
      gaId: /^(G|AW)-[A-Z0-9]{4,20}$/.test(gaId) ? gaId : "",
    },
    aPropos: texte((parCle.get("a_propos") ?? {}).texte).trim() || aProposParDefaut,
    faq,
    textes: {
      populaires: texte(textes.populaires) || textesParDefaut.populaires,
      panierVide: texte(textes.panier_vide) || textesParDefaut.panierVide,
      livraison: texte(textes.livraison) || textesParDefaut.livraison,
      confirmation: texte(textes.confirmation) || textesParDefaut.confirmation,
    },
  };
}

// ---- Points d'entrée publics : repli sur la démonstration en cas d'échec ----

function signaler(e: unknown) {
  console.warn(`[Seddya] Base Supabase indisponible, données de démonstration utilisées : ${e instanceof Error ? e.message : e}`);
}

async function avecRepli<T>(lecture: () => Promise<T>, demo: () => T): Promise<T> {
  if (!supabaseConfigure()) return demo();
  try {
    return await lecture();
  } catch (e) {
    signaler(e);
    return demo();
  }
}

export const listerProduits = () => avecRepli(listerProduitsBase, () => produitsDemo);
export const produitParSlug = (slug: string) =>
  avecRepli(() => produitParSlugBase(slug), () => produitsDemo.find((p) => p.slug === slug) ?? null);
export const listerCategories = () => avecRepli(listerCategoriesBase, () => categoriesDemo);
export const lireContenu = () => avecRepli(lireContenuBase, () => contenuDemo);

export type EtatBase = "demo" | "ok" | "indisponible";

async function verifierBase(): Promise<true> {
  "use cache";
  cacheTag("contenu");
  cacheLife("hours");
  const { error } = await createPublicClient().from("site_content").select("cle").limit(1);
  if (error) throw new Error(error.message);
  return true;
}

// « demo » : Supabase non configuré ; « indisponible » : configuré mais tables absentes ou injoignable.
export async function etatBase(): Promise<EtatBase> {
  if (!supabaseConfigure()) return "demo";
  try {
    await verifierBase();
    return "ok";
  } catch {
    return "indisponible";
  }
}
