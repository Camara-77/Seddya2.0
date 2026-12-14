"use client";

import { useRef, useState, useTransition } from "react";
import { ajouterSlide } from "@/lib/admin/actions-banniere";
import { Retour, Spinner } from "@/components/formulaire/Champs";
import { IcImage, IcPlus } from "./Icones";

const FORMATS = ["image/jpeg", "image/png", "image/webp"];
const TAILLE_MAX = 5 * 1024 * 1024;

// Gros bouton « Ajouter une photo au carrousel » : glisser-déposer ou choix de fichiers (plusieurs possibles).
// Chaque photo est envoyée tout de suite et devient une slide active ; les textes se règlent ensuite.
export function AjoutPhotoCarrousel({ places }: { places: number }) {
  const champ = useRef<HTMLInputElement>(null);
  const [enCours, demarrer] = useTransition();
  const [survol, setSurvol] = useState(false);
  const [retour, setRetour] = useState<{ ok: boolean; message: string } | null>(null);
  const [progression, setProgression] = useState("");

  function envoyer(liste: FileList | File[] | null) {
    const fichiers = [...(liste ?? [])];
    if (fichiers.length === 0) return;
    const refuse = fichiers.find((f) => !FORMATS.includes(f.type) || f.size > TAILLE_MAX);
    if (refuse) return setRetour({ ok: false, message: `« ${refuse.name} » refusé : JPEG, PNG ou WebP de 5 Mo maximum.` });
    const aEnvoyer = fichiers.slice(0, places);
    demarrer(async () => {
      setRetour(null);
      let ajoutees = 0;
      for (const [i, f] of aEnvoyer.entries()) {
        setProgression(`Envoi ${i + 1} / ${aEnvoyer.length}…`);
        const fd = new FormData();
        fd.set("fichier", f);
        fd.set("actif", "on");
        const r = await ajouterSlide(null, fd);
        if (!r?.ok) {
          setRetour({ ok: false, message: r?.message ?? "Envoi impossible." });
          break;
        }
        ajoutees++;
      }
      setProgression("");
      if (champ.current) champ.current.value = "";
      if (ajoutees > 0) {
        const reste = fichiers.length - aEnvoyer.length;
        setRetour({
          ok: true,
          message: `${ajoutees} photo${ajoutees > 1 ? "s ajoutées" : " ajoutée"} au carrousel.${reste > 0 ? ` ${reste} ignorée${reste > 1 ? "s" : ""} : 10 maximum.` : ""}`,
        });
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          envoyer(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center gap-3 rounded-[var(--seddya-rayon-champ)] border-2 border-dashed p-6 text-center transition-colors ${
          survol ? "border-cuivre bg-cuivre-doux" : "border-bordure bg-[var(--seddya-champ-fond)]"
        }`}
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">
          {enCours ? <Spinner className="size-6" /> : <IcImage className="size-7" />}
        </span>
        <label
          htmlFor="photos-carrousel"
          aria-disabled={enCours}
          className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce ${enCours ? "pointer-events-none opacity-70" : ""}`}
        >
          <IcPlus className="size-5" /> Ajouter une photo au carrousel
        </label>
        <p className="text-sm text-encre-douce" aria-live="polite">
          {enCours ? progression : "ou glissez vos photos ici · plusieurs à la fois possible · JPEG, PNG ou WebP, 5 Mo max."}
        </p>
        <input
          ref={champ}
          id="photos-carrousel"
          type="file"
          multiple
          accept={FORMATS.join(",")}
          disabled={enCours}
          onChange={(e) => envoyer(e.target.files)}
          className="sr-only"
        />
      </div>
      {retour && <Retour ok={retour.ok} message={retour.message} />}
    </div>
  );
}
