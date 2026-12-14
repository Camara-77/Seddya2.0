"use client";

import { useState, useTransition } from "react";
import { Retour, Spinner } from "@/components/formulaire/Champs";
import { supprimerProduit } from "@/lib/admin/actions-produits";
import { IcSupprimer } from "./Icones";

// Suppression définitive d'un produit (photos et couleurs comprises), après confirmation.
export function SupprimerProduit({ id, nom }: { id: string; nom: string }) {
  const [enCours, demarrer] = useTransition();
  const [retour, setRetour] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={enCours}
        onClick={() => {
          if (!window.confirm(`Supprimer définitivement « ${nom} » ?\nSes photos et ses prix seront effacés. Les commandes passées restent dans l’historique.`)) return;
          demarrer(async () => setRetour(await supprimerProduit(id)));
        }}
        className="flex min-h-11 items-center gap-2 self-start rounded-full border border-cuivre px-5 font-semibold text-cuivre hover:bg-cuivre-doux disabled:opacity-60"
      >
        {enCours ? <Spinner /> : <IcSupprimer className="size-5" />} Supprimer ce produit
      </button>
      {retour && !retour.ok && <Retour ok={false} message={retour.message} />}
    </div>
  );
}
