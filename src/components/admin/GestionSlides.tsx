import { BoutonEnvoi, Formulaire } from "./Formulaire";
import { Champ, DeposerImage, Interrupteur } from "./Champs";
import { IcChevronBas, IcLien, IcSupprimer, IcTexte, IcValider } from "./Icones";
import { AjoutPhotoCarrousel } from "./AjoutPhotoCarrousel";
import { deplacerSlide, modifierSlide, supprimerSlide } from "@/lib/admin/actions-banniere";
import type { SlideAdmin } from "@/lib/admin/lecture";
import { SLIDES_MAX } from "@/lib/banniere";

const petitBouton = "flex size-11 items-center justify-center rounded-full border border-bordure bg-surface disabled:opacity-40";

function BoutonOrdre({ id, sens, desactive, libelle }: { id: string; sens: "haut" | "bas"; desactive: boolean; libelle: string }) {
  return (
    <Formulaire action={deplacerSlide}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="sens" value={sens} />
      <button type="submit" disabled={desactive} aria-label={libelle} title={libelle} className={petitBouton}>
        <IcChevronBas className={`size-4 ${sens === "haut" ? "rotate-90" : "-rotate-90"}`} />
      </button>
    </Formulaire>
  );
}

// Carrousel de la bannière : ajout direct de photos, vignettes réordonnables, textes facultatifs.
export function GestionSlides({ slides }: { slides: SlideAdmin[] }) {
  const actives = slides.filter((s) => s.actif).length;
  const places = SLIDES_MAX - slides.length;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-semibold" role="status">
          {slides.length} / {SLIDES_MAX} photos
        </p>
        <p className="text-sm text-encre-douce">
          {actives} active{actives > 1 ? "s" : ""} · {actives >= 2 ? "elles défilent sur l’accueil" : actives === 1 ? "ajoutez-en une autre pour le défilement" : "bannière par défaut affichée"}
        </p>
      </div>

      {places > 0 ? (
        <AjoutPhotoCarrousel places={places} />
      ) : (
        <p className="rounded-seddya bg-fond p-3 text-sm text-encre-douce">Maximum atteint ({SLIDES_MAX} photos) : supprimez-en une pour en ajouter une autre.</p>
      )}

      {slides.length > 0 && (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {slides.map((s, i) => (
            <li key={s.id} className={`flex flex-col gap-2 rounded-seddya border border-bordure bg-fond p-2 ${s.actif ? "" : "opacity-70"}`}>
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-fond-doux">
                {/* eslint-disable-next-line @next/next/no-img-element -- vignette du back-office */}
                {s.image_url && <img src={s.image_url} alt="" className="size-full object-cover" />}
                <span className="absolute left-2 top-2 rounded-full bg-encre/80 px-2 text-xs font-semibold text-sur-cuivre">{i + 1}</span>
                {!s.actif && <span className="absolute right-2 top-2 rounded-full bg-surface px-2 text-xs font-semibold">Désactivée</span>}
              </div>
              <p className="truncate px-1 text-sm font-medium">{s.titre || <span className="text-encre-douce">Sans titre</span>}</p>
              <div className="flex items-center gap-1">
                <BoutonOrdre id={s.id} sens="haut" desactive={i === 0} libelle={`Avancer la photo ${i + 1}`} />
                <BoutonOrdre id={s.id} sens="bas" desactive={i === slides.length - 1} libelle={`Reculer la photo ${i + 1}`} />
                <Formulaire action={supprimerSlide} confirmer="Supprimer cette photo du carrousel ?" className="ml-auto">
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" aria-label={`Supprimer la photo ${i + 1}`} title="Supprimer" className={`${petitBouton} text-cuivre hover:bg-cuivre-doux`}>
                    <IcSupprimer className="size-4" />
                  </button>
                </Formulaire>
              </div>
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-1 text-sm font-medium text-cuivre">
                  <IcChevronBas className="size-4 transition-transform group-open:rotate-180" /> Textes et bouton
                </summary>
                <Formulaire action={modifierSlide} className="mt-2 flex flex-col gap-3">
                  <input type="hidden" name="id" value={s.id} />
                  <Champ libelle="Titre (facultatif)" icone={<IcTexte />} name="titre" defaultValue={s.titre} maxLength={160} compteur />
                  <Champ libelle="Sous-titre (facultatif)" icone={<IcTexte />} name="sous_titre" defaultValue={s.sous_titre} maxLength={300} compteur />
                  <Champ libelle="Texte du bouton" icone={<IcTexte />} name="bouton" defaultValue={s.bouton} maxLength={40} placeholder="Voir le catalogue" />
                  <Champ
                    libelle="Lien du bouton"
                    icone={<IcLien />}
                    name="lien"
                    defaultValue={s.lien ?? ""}
                    maxLength={300}
                    placeholder="/catalogue"
                    pattern="/.*|https://.+"
                    messageErreur="Une page du site (ex. /catalogue) ou une adresse en https://."
                    aide="Une page du site (/catalogue, /produit/…) ou une adresse en https://."
                  />
                  <DeposerImage libelle="Changer la photo (facultatif)" name="fichier" apercuActuel={s.image_url} aide="Laissez vide pour garder la photo actuelle." />
                  <Interrupteur name="actif" defaultChecked={s.actif} libelle="Active" description="Désactivée : gardée ici mais pas affichée sur la boutique." />
                  <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer</BoutonEnvoi>
                </Formulaire>
              </details>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
