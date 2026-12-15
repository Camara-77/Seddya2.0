"use client";

import { useActionState, useState } from "react";
import { majStock } from "@/lib/admin/actions-produits";
import type { ArticleStock } from "@/lib/admin/stock";
import { BoutonEnvoi } from "./Formulaire";
import { IcMoins, IcPlus, IcValider } from "./Icones";
import { IdentiteArticle } from "./OutilsStock";
import { Retour } from "@/components/formulaire/Champs";

// Article du stock : la quantité se corrige à la main en cas d'erreur de comptage.
export function LigneStock({ article }: { article: ArticleStock }) {
  const { id, stock } = article;
  const libelle = [article.nom, article.libelle].filter(Boolean).join(" ");
  const [etat, envoyer] = useActionState(majStock, null);
  const [ouvert, setOuvert] = useState(false);
  const [valeur, setValeur] = useState(String(stock));
  // Le stock a changé ailleurs (réassort, commande) : on repart de la nouvelle valeur.
  const [connu, setConnu] = useState(stock);
  if (connu !== stock) {
    setConnu(stock);
    setValeur(String(stock));
  }
  const n = Number(valeur);
  const valide = /^\d+$/.test(valeur);
  const modifie = valide && n !== stock;
  const changer = (delta: number) => setValeur(String(Math.max(0, (valide ? n : stock) + delta)));

  return (
    <div className="flex flex-col gap-3 py-3">
      <div className="flex items-center gap-3">
        <IdentiteArticle article={article} />
        <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} aria-label={`Corriger le stock de ${libelle}`} className="min-h-11 shrink-0 rounded-full px-3 text-sm font-medium text-cuivre underline underline-offset-4">
          {ouvert ? "Fermer" : "Corriger"}
        </button>
      </div>
      {ouvert && (
        <form action={envoyer} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-seddya bg-fond p-3">
          <input type="hidden" name="id" value={id} />
          <span className="mr-auto text-sm font-medium">Quantité réelle</span>
          <div className="flex items-center rounded-full border border-bordure bg-surface">
            <button type="button" onClick={() => changer(-1)} disabled={valide && n <= 0} aria-label={`Retirer 1 au stock de ${libelle}`} className="flex items-center justify-center rounded-full disabled:opacity-40">
              <IcMoins className="size-4" />
            </button>
            <label>
              <span className="sr-only">Stock de {libelle}</span>
              <input
                name="stock"
                inputMode="numeric"
                pattern="[0-9]*"
                value={valeur}
                onChange={(e) => setValeur(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-16 border-0 bg-transparent text-center font-semibold tabular-nums"
              />
            </label>
            <button type="button" onClick={() => changer(1)} aria-label={`Ajouter 1 au stock de ${libelle}`} className="flex items-center justify-center rounded-full">
              <IcPlus className="size-4" />
            </button>
          </div>
          <BoutonEnvoi variante={modifie ? "principal" : "secondaire"} icone={<IcValider />}>Enregistrer</BoutonEnvoi>
          {!valide && <p role="alert" className="basis-full text-sm font-medium text-cuivre">Indiquez un nombre entier (0 ou plus).</p>}
          {valide && etat && <Retour ok={etat.ok} message={etat.message} />}
        </form>
      )}
    </div>
  );
}
