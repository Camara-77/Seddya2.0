"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Champ } from "./Champs";
import { IcChevronBas, IcLien, IcSlug } from "./Icones";
import { slugifier } from "@/lib/slug";

const rien = () => () => {};

// Adresse de la page produit : créée automatiquement depuis le nom, avec aperçu du lien.
// Le champ n'est visible que dans « Options avancées » ; vide = le serveur la crée depuis le nom.
export function ChampSlug({ actuel }: { actuel?: string }) {
  const ancre = useRef<HTMLDivElement>(null);
  const [nom, setNom] = useState("");
  const [saisi, setSaisi] = useState(actuel ?? "");
  const hote = useSyncExternalStore(rien, () => window.location.host, () => "seddya.com");
  const idApercu = useId();

  useEffect(() => {
    const champNom = ancre.current?.closest("form")?.querySelector<HTMLInputElement>('input[name="nom"]');
    if (!champNom) return;
    const lire = () => setNom(champNom.value);
    lire();
    champNom.addEventListener("input", lire);
    return () => champNom.removeEventListener("input", lire);
  }, []);

  // En création, l'adresse suit le nom ; en modification, elle reste celle déjà en ligne (liens et pubs).
  const adresse = slugifier(saisi) || slugifier(nom);

  return (
    <div ref={ancre} className="flex flex-col gap-2 sm:col-span-2">
      <p id={idApercu} className="flex flex-wrap items-center gap-2 rounded-seddya bg-fond px-3 py-2 text-sm">
        <IcLien className="size-4 text-cuivre" />
        <span className="text-encre-douce">Lien de la page :</span>
        <span className="font-medium [overflow-wrap:anywhere]">
          {hote}/produit/{adresse || "…"}
        </span>
      </p>
      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-encre-douce">
          <IcChevronBas className="size-4 transition-transform group-open:rotate-180" /> Options avancées
        </summary>
        <Champ
          libelle="Fin du lien (facultatif)"
          icone={<IcSlug />}
          name="slug"
          maxLength={80}
          value={saisi}
          onChange={(e) => setSaisi(e.target.value)}
          placeholder={slugifier(nom) || "thermos-inox-1l"}
          aide={
            actuel
              ? "C’est la fin de l’adresse de la page. Évitez de la changer : les liens déjà partagés ne marcheraient plus."
              : "Rien à faire : elle est créée toute seule à partir du nom. Vous pouvez la changer ici si vous voulez."
          }
        />
      </details>
    </div>
  );
}
