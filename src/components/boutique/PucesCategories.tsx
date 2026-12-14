import Link from "next/link";
import type { Categorie } from "@/lib/donnees/types";

export function PucesCategories({ categories, active }: { categories: Categorie[]; active?: string | null }) {
  const puces = [{ id: "tout", nom: "Tout", slug: "" }, ...categories];
  return (
    <nav aria-label="Catégories" className="defilement-x -mx-4 flex gap-2 px-4 py-1">
      {puces.map((c) => {
        // active absent (accueil) : aucune puce sélectionnée ; null (catalogue sans filtre) : « Tout ».
        const estActive = active !== undefined && (active ?? "") === c.slug;
        return (
          <Link
            key={c.id}
            href={c.slug ? `/catalogue?categorie=${c.slug}` : "/catalogue"}
            aria-current={estActive ? "page" : undefined}
            className={`flex shrink-0 items-center rounded-full border px-4 text-sm font-medium ${
              estActive ? "border-cuivre bg-cuivre text-sur-cuivre" : "border-bordure bg-surface text-encre"
            }`}
          >
            {c.nom}
          </Link>
        );
      })}
    </nav>
  );
}
