"use client";

import { useActionState, useState } from "react";
import { majStock } from "@/lib/admin/actions-produits";
import { BoutonEnvoi } from "./Formulaire";
import { IcMoins, IcPlus, IcValider } from "./Icones";
import { Retour } from "@/components/formulaire/Champs";

// Ligne de stock : − / champ / + et Enregistrer, avec confirmation ou erreur visible.
export function LigneStock({ id, libelle, stock }: { id: string; libelle: string; stock: number }) {
  const [etat, envoyer] = useActionState(majStock, null);
  const [valeur, setValeur] = useState(String(stock));
  const n = Number(valeur);
  const valide = /^\d+$/.test(valeur);
  const modifie = valide && n !== stock;
  const changer = (delta: number) => setValeur(String(Math.max(0, (valide ? n : stock) + delta)));

  return (
    <form action={envoyer} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
      <input type="hidden" name="id" value={id} />
      <span className="mr-auto flex min-w-40 flex-col">
        <span className="font-medium">{libelle}</span>
        <span className={`text-xs font-semibold ${stock === 0 ? "text-cuivre" : stock <= 3 ? "text-bleu" : "text-encre-douce"}`}>
          {stock === 0 ? "Épuisé" : stock <= 3 ? `Bientôt épuisé · ${stock} en stock` : `${stock} en stock`}
        </span>
      </span>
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
  );
}
