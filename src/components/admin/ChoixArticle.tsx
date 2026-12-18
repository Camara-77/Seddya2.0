"use client";

import { useState } from "react";
import { IcProduits, IcRecherche } from "./Icones";

export type ArticleChoix = { id: string; nom: string; visible: boolean; image: string | null };

const normaliser = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Vignette({ image }: { image: string | null }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-fond-doux text-encre-douce">
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette du back-office */}
      {image ? <img src={image} alt="" className="size-full object-cover" /> : <IcProduits className="size-5" />}
    </span>
  );
}

// « Article lié à cette photo » : un appui sur la photo de la bannière ouvre sa fiche.
export function ChoixArticle({ articles, initial }: { articles: ArticleChoix[]; initial: string | null }) {
  const [choisi, setChoisi] = useState(initial && articles.some((a) => a.id === initial) ? initial : "");
  const [recherche, setRecherche] = useState("");
  const termes = normaliser(recherche).split(/\s+/).filter(Boolean);
  const visibles = articles.filter((a) => a.id === choisi || termes.every((t) => normaliser(a.nom).includes(t)));
  const options = [{ id: "", nom: "Aucun", visible: true, image: null }, ...visibles];

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">Article lié à cette photo</legend>
      <p className="text-xs text-encre-douce">Un appui sur la photo ouvre la fiche de cet article. Le bouton garde son propre lien.</p>
      <input type="hidden" name="product_id" value={choisi} />
      {articles.length > 6 && (
        <label className="champ-recherche px-3.5">
          <IcRecherche className="size-4 shrink-0 text-encre-douce" />
          <span className="sr-only">Rechercher un article</span>
          <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un article…" className="w-full min-w-0 border-0 bg-transparent" />
        </label>
      )}
      <div role="radiogroup" aria-label="Article lié à cette photo" className="flex max-h-72 flex-col gap-1 overflow-y-auto rounded-seddya border border-bordure bg-surface p-1">
        {options.map((a) => {
          const actif = choisi === a.id;
          return (
            <button
              key={a.id || "aucun"}
              type="button"
              role="radio"
              aria-checked={actif}
              onClick={() => setChoisi(a.id)}
              className={`flex min-h-12 items-center gap-3 rounded-lg px-2 py-1.5 text-left ${actif ? "bg-cuivre-doux font-semibold text-cuivre" : "hover:bg-fond"}`}
            >
              {a.id ? <Vignette image={a.image} /> : <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-bordure text-sm text-encre-douce">—</span>}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{a.nom}</span>
                {a.id && !a.visible && <span className="text-xs font-normal text-encre-douce">Masqué : la photo ne sera pas cliquable</span>}
              </span>
              <span aria-hidden className={`size-5 shrink-0 rounded-full border-2 ${actif ? "border-[6px] border-cuivre" : "border-bordure"}`} />
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
