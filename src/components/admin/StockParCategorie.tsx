"use client";

import { useState } from "react";
import Link from "next/link";
import { filtrerStock, type GroupeStock } from "@/lib/admin/stock";
import { IcChevronBas, IcPlus } from "./Icones";
import { LigneStock } from "./LigneStock";
import { FiltresStock } from "./OutilsStock";

export function StockParCategorie({ groupes }: { groupes: GroupeStock[] }) {
  const [categorie, setCategorie] = useState("");
  const [recherche, setRecherche] = useState("");
  const visibles = filtrerStock(groupes, categorie, recherche);

  return (
    <>
      <FiltresStock groupes={groupes} categorie={categorie} recherche={recherche} surCategorie={setCategorie} surRecherche={setRecherche} />
      {visibles.length === 0 && <p role="status" className="rounded-seddya bg-surface p-4 text-encre-douce">Aucun article ne correspond à cette recherche.</p>}
      {visibles.map((g) => (
        <details key={g.id} open className="group rounded-seddya border border-bordure bg-surface">
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 flex-1 flex-col">
              <h2 className="text-lg font-semibold leading-tight">{g.nom}</h2>
              <span className="text-sm text-encre-douce">{g.articles.length} article{g.articles.length > 1 ? "s" : ""}</span>
            </span>
            <Link
              href={`/admin/stock/renouveler?categorie=${g.id}`}
              aria-label={`Renouveler le stock : ${g.nom}`}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-bordure px-4 text-sm font-semibold text-cuivre hover:bg-cuivre-doux"
            >
              <IcPlus className="size-4" /> Renouveler
            </Link>
            <IcChevronBas className="size-5 shrink-0 text-encre-douce transition-transform group-open:rotate-180" />
          </summary>
          <ul className="flex flex-col divide-y divide-bordure border-t border-bordure px-4">
            {g.articles.map((a) => (
              <li key={a.id}>
                <LigneStock article={a} />
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  );
}
