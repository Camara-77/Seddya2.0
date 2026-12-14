import { clientAdmin } from "./garde";

// Lectures du back-office (session admin, données non mises en cache).

export type CategorieAdmin = { id: string; nom: string; slug: string };
export type PhotoAdmin = { id: string; url: string; alt: string; ordre: number };
export type VarianteAdmin = {
  id: string;
  couleur: string | null;
  teinte: string | null;
  contenance: string | null;
  prix_fcfa: number;
  stock: number;
};
export type ProduitAdmin = {
  id: string;
  nom: string;
  slug: string;
  description: string;
  category_id: string | null;
  visible: boolean;
  mis_en_avant: boolean;
  pub_meta: boolean;
  product_images: PhotoAdmin[];
  variants: VarianteAdmin[];
};

const SELECT =
  "id, nom, slug, description, category_id, visible, mis_en_avant, pub_meta, product_images(id, url, alt, ordre), variants(id, couleur, teinte, contenance, prix_fcfa, stock)";

function trier(p: ProduitAdmin): ProduitAdmin {
  return {
    ...p,
    product_images: [...p.product_images].sort((a, b) => a.ordre - b.ordre),
    variants: [...p.variants].sort((a, b) => a.prix_fcfa - b.prix_fcfa),
  };
}

export async function produitsAdmin(): Promise<ProduitAdmin[]> {
  const supabase = await clientAdmin();
  const { data, error } = await supabase.from("products").select(SELECT).order("nom");
  if (error) throw error;
  return (data as unknown as ProduitAdmin[]).map(trier);
}

export async function produitAdmin(id: string): Promise<ProduitAdmin | null> {
  const supabase = await clientAdmin();
  const { data, error } = await supabase.from("products").select(SELECT).eq("id", id).maybeSingle();
  if (error) return null;
  return data ? trier(data as unknown as ProduitAdmin) : null;
}

export async function categoriesAdmin(): Promise<CategorieAdmin[]> {
  const supabase = await clientAdmin();
  const { data, error } = await supabase.from("categories").select("id, nom, slug").order("ordre");
  if (error) throw error;
  return data as CategorieAdmin[];
}

export type Statut = "recue" | "validee" | "livree" | "annulee";
export const STATUTS: { valeur: Statut; libelle: string }[] = [
  { valeur: "recue", libelle: "Reçue" },
  { valeur: "validee", libelle: "Validée" },
  { valeur: "livree", libelle: "Livrée" },
  { valeur: "annulee", libelle: "Annulée" },
];

export type CommandeAdmin = {
  id: string;
  statut: Statut;
  nom: string;
  telephone: string;
  adresse: string;
  source: "whatsapp" | "appel" | "formulaire";
  total_fcfa: number;
  created_at: string;
  utm: string | null;
  order_items: { id: string; produit_nom: string; variante_libelle: string; quantite: number; prix_unitaire_fcfa: number }[];
};

export async function commandesAdmin(statut: Statut | null): Promise<CommandeAdmin[]> {
  const supabase = await clientAdmin();
  let requete = supabase
    .from("orders")
    .select("id, statut, nom, telephone, adresse, source, total_fcfa, created_at, utm, order_items(id, produit_nom, variante_libelle, quantite, prix_unitaire_fcfa)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (statut) requete = requete.eq("statut", statut);
  const { data, error } = await requete;
  if (error) throw error;
  return data as unknown as CommandeAdmin[];
}

export type Periode = {
  libelle: string;
  commandes: number;
  chiffreAffaires: number;
  meta: { commandes: number; chiffreAffaires: number };
};

// Dakar est à UTC+0 : les bornes de jour/semaine/mois sont calculées en UTC.
export async function ventes(maintenant = new Date()): Promise<Periode[]> {
  const jour = new Date(Date.UTC(maintenant.getUTCFullYear(), maintenant.getUTCMonth(), maintenant.getUTCDate()));
  const semaine = new Date(jour);
  semaine.setUTCDate(jour.getUTCDate() - ((jour.getUTCDay() + 6) % 7)); // lundi
  const mois = new Date(Date.UTC(maintenant.getUTCFullYear(), maintenant.getUTCMonth(), 1));
  const debut = semaine < mois ? semaine : mois;

  const supabase = await clientAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("total_fcfa, created_at, utm")
    .neq("statut", "annulee")
    .gte("created_at", debut.toISOString());
  if (error) throw error;
  const lignes = (data ?? []) as { total_fcfa: number; created_at: string; utm: string | null }[];

  const calcul = (libelle: string, depuis: Date): Periode => {
    const dedans = lignes.filter((l) => new Date(l.created_at) >= depuis);
    const meta = dedans.filter((l) => l.utm?.startsWith("meta") || l.utm?.startsWith("facebook") || l.utm?.startsWith("instagram"));
    const somme = (ls: typeof lignes) => ls.reduce((s, l) => s + l.total_fcfa, 0);
    return {
      libelle,
      commandes: dedans.length,
      chiffreAffaires: somme(dedans),
      meta: { commandes: meta.length, chiffreAffaires: somme(meta) },
    };
  };
  return [calcul("Aujourd’hui", jour), calcul("Cette semaine", semaine), calcul("Ce mois-ci", mois)];
}
