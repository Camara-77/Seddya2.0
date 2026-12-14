"use client";

import { useActionState, useState } from "react";
import { enregistrerContenu } from "@/lib/admin/actions-site";
import { DeposerImage, Retour } from "@/components/formulaire/Champs";
import { BoutonEnvoi } from "./Formulaire";
import { IcReinitialiser, IcValider } from "./Icones";

const PAR_DEFAUT = "/logo-seddya.png";

// Import du logo : glisser-déposer ou bouton, aperçu immédiat, envoi au stockage Supabase, retour au logo par défaut.
export function ImportLogo({ url, alt }: { url: string | null; alt: string }) {
  const [etat, envoyer] = useActionState(enregistrerContenu, null);
  const [etatRetour, revenir] = useActionState(enregistrerContenu, null);
  const [choisi, setChoisi] = useState(false);
  const retour = etatRetour ?? etat;

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-center gap-2 text-sm text-encre-douce">
        <span aria-hidden="true" className={`size-2 rounded-full ${url ? "bg-vert" : "bg-gris"}`} />
        {url ? "Logo personnalisé en ligne." : "Logo par défaut en ligne."}
      </p>
      <form action={envoyer} className="flex flex-col gap-3" onReset={() => setChoisi(false)}>
        <input type="hidden" name="cle" value="logo" />
        <input type="hidden" name="alt" value={alt} />
        <DeposerImage
          libelle="Fichier du logo"
          name="fichier"
          required
          apercuActuel={url ?? PAR_DEFAUT}
          aide="PNG transparent conseillé · JPEG ou WebP · 5 Mo max."
          onChoix={(f) => setChoisi(Boolean(f))}
        />
        {choisi && (
          <BoutonEnvoi icone={<IcValider />} className="self-start">
            Enregistrer le logo
          </BoutonEnvoi>
        )}
      </form>
      {url && (
        <form action={revenir}>
          <input type="hidden" name="cle" value="logo" />
          <input type="hidden" name="alt" value={alt} />
          <input type="hidden" name="retirer" value="on" />
          <BoutonEnvoi variante="secondaire" icone={<IcReinitialiser />}>
            Revenir au logo par défaut
          </BoutonEnvoi>
        </form>
      )}
      {retour && <Retour ok={retour.ok} message={retour.message} />}
    </div>
  );
}
