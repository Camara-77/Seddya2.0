import type { CategorieAdmin, ProduitAdmin } from "./lecture";
import { libelleVariante } from "@/lib/format";

export const STOCK_BAS = 5;
export const SANS_CATEGORIE = "sans";

export type ArticleStock = { id: string; produitId: string; nom: string; libelle: string; teinte: string | null; image: string | null; stock: number };
export type GroupeStock = { id: string; nom: string; articles: ArticleStock[] };

// Articles rangés par catégorie, dans l'ordre du menu ; « Sans catégorie » à la fin. Les catégories vides sont omises.
export function grouperStock(produits: ProduitAdmin[], categories: CategorieAdmin[]): GroupeStock[] {
  const connues = new Set(categories.map((c) => c.id));
  return [...categories, { id: SANS_CATEGORIE, nom: "Sans catégorie" }]
    .map(({ id, nom }) => ({
      id,
      nom,
      articles: produits
        .filter((p) => (p.category_id && connues.has(p.category_id) ? p.category_id : SANS_CATEGORIE) === id)
        .flatMap((p) =>
          p.variants.map((v) => ({
            id: v.id,
            produitId: p.id,
            nom: p.nom,
            libelle: libelleVariante(v),
            teinte: v.teinte,
            image: p.product_images[0]?.url ?? null,
            stock: v.stock,
          })),
        ),
    }))
    .filter((g) => g.articles.length > 0);
}

const normaliser = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Recherche par nom ou couleur, sans tenir compte des accents ; catégorie vide = toutes.
export function filtrerStock(groupes: GroupeStock[], categorie: string, recherche: string): GroupeStock[] {
  const termes = normaliser(recherche).split(/\s+/).filter(Boolean);
  return groupes
    .filter((g) => !categorie || g.id === categorie)
    .map((g) => ({ ...g, articles: g.articles.filter((a) => termes.every((t) => normaliser(`${a.nom} ${a.libelle}`).includes(t))) }))
    .filter((g) => g.articles.length > 0);
}
