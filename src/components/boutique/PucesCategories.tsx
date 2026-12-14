import Link from "next/link";
import type { Categorie } from "@/lib/donnees/types";

export function PucesCategories({ categories, active }: { categories: Categorie[]; active?: string | null }) {
  const puces = [{ id: "tout", nom: "Tout", slug: "" }, ...categories];
  return (
    <nav aria-label="Catégories" className="defilement-x -mx-3 flex gap-2.5 px-3 py-2 md:mx-0 md:flex-wrap md:px-0">
      {puces.map((c) => {
        // active absent (accueil) : aucune puce sélectionnée ; null (catalogue sans filtre) : « Tout ».
        const estActive = active !== undefined && (active ?? "") === c.slug;
        return (
          <Link
            key={c.id}
            href={c.slug ? `/catalogue?categorie=${c.slug}` : "/catalogue"}
            aria-current={estActive ? "page" : undefined}
            className={`anime flex shrink-0 snap-start items-center rounded-full px-5 text-sm font-medium ${
              estActive ? "bg-cuivre text-sur-cuivre" : "neo-leger text-encre hover:text-cuivre active:shadow-none"
            }`}
          >
            {c.nom}
          </Link>
        );
      })}
    </nav>
  );
}
