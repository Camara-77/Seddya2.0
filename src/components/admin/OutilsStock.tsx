"use client";

import { Photo } from "@/components/Photo";
import { STOCK_BAS, type ArticleStock, type GroupeStock } from "@/lib/admin/stock";
import { IcProduits, IcRecherche } from "./Icones";

export function BadgeStock({ stock }: { stock: number }) {
  if (stock > STOCK_BAS) return null;
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stock === 0 ? "bg-cuivre text-sur-cuivre" : "bg-cuivre-doux text-cuivre"}`}>
      {stock === 0 ? "Épuisé" : "Stock bas"}
    </span>
  );
}

// Photo, nom, couleur et stock actuel d'un article.
export function IdentiteArticle({ article: a }: { article: ArticleStock }) {
  return (
    <>
      <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-seddya bg-fond-doux text-encre-douce">
        {a.image ? <Photo src={a.image} alt="" fill sizes="56px" className="object-cover" /> : <IcProduits className="size-6" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold leading-snug">{a.nom}</span>
        <span className="flex items-center gap-1.5 text-sm text-encre-douce">
          {a.teinte && <span className="size-3.5 shrink-0 rounded-full border border-bordure" style={{ background: a.teinte }} aria-hidden="true" />}
          {a.libelle || "Modèle unique"}
        </span>
        <span className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium tabular-nums">{a.stock} en stock</span>
          <BadgeStock stock={a.stock} />
        </span>
      </span>
    </>
  );
}

// Recherche et choix de la catégorie.
export function FiltresStock({
  groupes,
  categorie,
  recherche,
  surCategorie,
  surRecherche,
}: {
  groupes: GroupeStock[];
  categorie: string;
  recherche: string;
  surCategorie: (id: string) => void;
  surRecherche: (texte: string) => void;
}) {
  const total = groupes.reduce((s, g) => s + g.articles.length, 0);
  const choix = [{ id: "", nom: "Tout", nombre: total }, ...groupes.map((g) => ({ id: g.id, nom: g.nom, nombre: g.articles.length }))];
  return (
    <div className="flex flex-col gap-3">
      <label className="champ-recherche px-4">
        <IcRecherche className="size-5 shrink-0 text-encre-douce" />
        <span className="sr-only">Rechercher un article</span>
        <input type="search" value={recherche} onChange={(e) => surRecherche(e.target.value)} placeholder="Rechercher un article…" className="w-full min-w-0 border-0 bg-transparent" />
      </label>
      <div role="group" aria-label="Catégories" className="defilement-x -mx-4 flex gap-2 px-4 md:mx-0 md:flex-wrap md:px-0">
        {choix.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={categorie === c.id}
            onClick={() => surCategorie(c.id)}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium ${categorie === c.id ? "border-encre bg-encre text-sur-cuivre" : "border-bordure bg-surface"}`}
          >
            {c.nom} <span className="opacity-75">({c.nombre})</span>
          </button>
        ))}
      </div>
    </div>
  );
}
