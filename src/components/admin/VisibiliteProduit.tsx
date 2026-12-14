"use client";

import { useActionState, useOptimistic, useTransition } from "react";
import { changerVisibilite } from "@/lib/admin/actions-produits";
import { Interrupteur, Retour, Spinner } from "@/components/formulaire/Champs";

// Interrupteur « Visible dans la boutique » : envoi immédiat, retour à l'état réel si le serveur refuse.
export function VisibiliteProduit({ id, visible }: { id: string; visible: boolean }) {
  const [etat, envoyer] = useActionState(changerVisibilite, null);
  // Optimiste pendant l'envoi ; revient ensuite à l'état réel (prop rafraîchie par le serveur).
  const [coche, setCoche] = useOptimistic(visible);
  const [enCours, demarrer] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Interrupteur
          libelle="Visible dans la boutique"
          description={coche ? "Les clients voient ce produit." : "Masqué : les clients ne le voient pas."}
          checked={coche}
          disabled={enCours}
          onChange={(e) => {
            const v = e.currentTarget.checked;
            demarrer(() => {
              setCoche(v);
              const fd = new FormData();
              fd.set("id", id);
              fd.set("visible", v ? "1" : "0");
              envoyer(fd);
            });
          }}
        />
        {enCours && <Spinner className="size-5 text-cuivre" />}
      </div>
      {etat && <Retour ok={etat.ok} message={etat.message} />}
    </div>
  );
}
