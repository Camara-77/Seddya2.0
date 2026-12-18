"use client";

import { useState } from "react";
import { modifierSlide } from "@/lib/admin/actions-banniere";
import type { SlideAdmin } from "@/lib/admin/lecture";
import { TAILLES_TEXTE, tailleTexte, type TailleTexte } from "@/lib/banniere";
import { TexteSlide } from "@/components/boutique/TexteSlide";
import { Champ, DeposerImage, Interrupteur, Zone } from "./Champs";
import { BoutonEnvoi, Formulaire } from "./Formulaire";
import { ChoixArticle, type ArticleChoix } from "./ChoixArticle";
import { IcFleche, IcLien, IcMoins, IcPlus, IcTexte, IcValider } from "./Icones";

// « − Moyen + » : diminue ou augmente la taille du texte.
function ReglageTaille({ nom, libelle, valeur, changer }: { nom: string; libelle: string; valeur: TailleTexte; changer: (t: TailleTexte) => void }) {
  const i = TAILLES_TEXTE.findIndex((t) => t.valeur === valeur);
  const bouton = "flex size-11 items-center justify-center rounded-full disabled:opacity-35";
  return (
    <div role="group" aria-label={libelle} className="flex flex-wrap items-center justify-between gap-2">
      <input type="hidden" name={nom} value={valeur} />
      <span className="text-sm font-medium">{libelle}</span>
      <div className="flex items-center rounded-full border border-bordure bg-surface">
        <button type="button" disabled={i === 0} onClick={() => changer(TAILLES_TEXTE[i - 1].valeur)} aria-label={`Diminuer : ${libelle}`} className={bouton}>
          <IcMoins className="size-4" />
        </button>
        <span aria-live="polite" className="w-24 text-center text-sm font-semibold">{TAILLES_TEXTE[i].libelle}</span>
        <button type="button" disabled={i === TAILLES_TEXTE.length - 1} onClick={() => changer(TAILLES_TEXTE[i + 1].valeur)} aria-label={`Augmenter : ${libelle}`} className={bouton}>
          <IcPlus className="size-4" />
        </button>
      </div>
    </div>
  );
}

// Textes d'une photo de la bannière, avec aperçu en direct (tel qu'affiché sur un téléphone).
export function EditeurSlide({ slide: s, articles }: { slide: SlideAdmin; articles: ArticleChoix[] }) {
  const [titre, setTitre] = useState(s.titre);
  const [description, setDescription] = useState(s.sous_titre);
  const [bouton, setBouton] = useState(s.bouton);
  const [tailleTitre, setTailleTitre] = useState(tailleTexte(s.taille_titre));
  const [tailleDescription, setTailleDescription] = useState(tailleTexte(s.taille_description));

  return (
    <div className="mt-2 grid gap-5 md:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-1.5 md:order-2">
        <p className="text-sm font-medium">Aperçu sur téléphone</p>
        <div className="@container relative isolate flex min-h-96 flex-col justify-end overflow-hidden rounded-[28px] bg-encre md:sticky md:top-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- aperçu du back-office */}
          {s.image_url && <img src={s.image_url} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_30%]" />}
          <TexteSlide
            titre={titre}
            description={description}
            tailleTitre={tailleTitre}
            tailleDescription={tailleDescription}
            bouton={
              <span className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cuivre px-6 font-semibold">
                {bouton || (s.lien ? "Découvrir" : "Voir le catalogue")} <IcFleche className="size-5" />
              </span>
            }
          />
        </div>
      </div>
      <Formulaire action={modifierSlide} className="flex min-w-0 flex-col gap-3">
        <input type="hidden" name="id" value={s.id} />
        <Champ libelle="Titre (facultatif)" icone={<IcTexte />} name="titre" value={titre} onChange={(e) => setTitre(e.target.value)} maxLength={80} compteur />
        <ReglageTaille nom="taille_titre" libelle="Taille du titre" valeur={tailleTitre} changer={setTailleTitre} />
        <Zone libelle="Description (facultatif)" name="sous_titre" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
        <ReglageTaille nom="taille_description" libelle="Taille de la description" valeur={tailleDescription} changer={setTailleDescription} />
        <Champ libelle="Texte du bouton" icone={<IcTexte />} name="bouton" value={bouton} onChange={(e) => setBouton(e.target.value)} maxLength={40} placeholder="Voir le catalogue" />
        <Champ
          libelle="Lien du bouton"
          icone={<IcLien />}
          name="lien"
          defaultValue={s.lien ?? ""}
          maxLength={300}
          placeholder="/catalogue"
          pattern="/.*|https://.+"
          messageErreur="Une page du site (ex. /catalogue) ou une adresse en https://."
          aide="Laissez vide pour ouvrir le catalogue."
        />
        <ChoixArticle articles={articles} initial={s.product_id ?? null} />
        <DeposerImage libelle="Changer la photo (facultatif)" name="fichier" apercuActuel={s.image_url} aide="Laissez vide pour garder la photo actuelle." />
        <Interrupteur name="actif" defaultChecked={s.actif} libelle="Afficher sur la boutique" description="Décochez pour la garder ici sans l’afficher." />
        <BoutonEnvoi icone={<IcValider />} className="min-h-12 self-start">Enregistrer</BoutonEnvoi>
      </Formulaire>
    </div>
  );
}
