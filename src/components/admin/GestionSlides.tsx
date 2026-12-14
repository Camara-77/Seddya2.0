import { BoutonEnvoi, Formulaire } from "./Formulaire";
import { Champ, DeposerImage, Interrupteur } from "./Champs";
import { IcChevronBas, IcLien, IcPlus, IcSupprimer, IcTexte, IcValider } from "./Icones";
import { ajouterSlide, deplacerSlide, modifierSlide, supprimerSlide } from "@/lib/admin/actions-banniere";
import type { SlideAdmin } from "@/lib/admin/lecture";
import { SLIDES_MAX } from "@/lib/banniere";

function ChampsSlide({ s }: { s?: SlideAdmin }) {
  return (
    <>
      <DeposerImage
        libelle="Photo"
        name="fichier"
        required={!s}
        apercuActuel={s?.image_url}
        aide={s ? "Laissez vide pour garder la photo actuelle. JPEG, PNG ou WebP · 5 Mo max." : "Format paysage conseillé · JPEG, PNG ou WebP · 5 Mo max."}
      />
      <Champ libelle="Titre (facultatif)" icone={<IcTexte />} name="titre" defaultValue={s?.titre ?? ""} maxLength={160} compteur />
      <Champ libelle="Sous-titre (facultatif)" icone={<IcTexte />} name="sous_titre" defaultValue={s?.sous_titre ?? ""} maxLength={300} compteur />
      <div className="grid gap-3 sm:grid-cols-2">
        <Champ libelle="Texte du bouton (facultatif)" icone={<IcTexte />} name="bouton" defaultValue={s?.bouton ?? ""} maxLength={40} placeholder="Voir le catalogue" />
        <Champ
          libelle="Lien du bouton (facultatif)"
          icone={<IcLien />}
          name="lien"
          defaultValue={s?.lien ?? ""}
          maxLength={300}
          placeholder="/catalogue"
          pattern="/.*|https://.+"
          messageErreur="Une page du site (ex. /catalogue) ou une adresse en https://."
          aide="Une page du site (/catalogue, /produit/…) ou une adresse en https://."
        />
      </div>
      <Interrupteur name="actif" defaultChecked={s ? s.actif : true} libelle="Active" description="Une slide désactivée est gardée mais n’apparaît pas sur la boutique." />
    </>
  );
}

// Gestion des slides : ajout (10 max), modification, ordre, activation, suppression.
export function GestionSlides({ slides }: { slides: SlideAdmin[] }) {
  const actives = slides.filter((s) => s.actif).length;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-encre-douce" role="status">
        {slides.length} slide{slides.length > 1 ? "s" : ""} sur {SLIDES_MAX} · {actives} active{actives > 1 ? "s" : ""}.
        {actives === 0 && " Sans slide active, une bannière par défaut est affichée sur la boutique."}
      </p>

      <ol className="flex flex-col gap-3">
        {slides.map((s, i) => (
          <li key={s.id} className="flex flex-col gap-3 rounded-seddya border border-bordure bg-fond p-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- miniature du back-office */}
              {s.image_url && <img src={s.image_url} alt="" width={96} height={54} className="h-14 w-24 rounded-lg object-cover" />}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">Slide {i + 1}{s.titre ? ` · ${s.titre}` : ""}</span>
                <span className={`text-xs font-medium ${s.actif ? "text-vert" : "text-encre-douce"}`}>{s.actif ? "Active" : "Désactivée"}</span>
              </div>
              <div className="flex items-center gap-1">
                <Formulaire action={deplacerSlide}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="sens" value="haut" />
                  <button type="submit" disabled={i === 0} aria-label={`Monter la slide ${i + 1}`} className="flex items-center justify-center rounded-full border border-bordure bg-surface disabled:opacity-40">
                    <IcChevronBas className="size-4 rotate-180" />
                  </button>
                </Formulaire>
                <Formulaire action={deplacerSlide}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="sens" value="bas" />
                  <button type="submit" disabled={i === slides.length - 1} aria-label={`Descendre la slide ${i + 1}`} className="flex items-center justify-center rounded-full border border-bordure bg-surface disabled:opacity-40">
                    <IcChevronBas className="size-4" />
                  </button>
                </Formulaire>
                <Formulaire action={supprimerSlide} confirmer="Supprimer cette slide et sa photo ?">
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" aria-label={`Supprimer la slide ${i + 1}`} className="flex items-center justify-center rounded-full border border-bordure bg-surface text-cuivre hover:bg-cuivre-doux">
                    <IcSupprimer className="size-4" />
                  </button>
                </Formulaire>
              </div>
            </div>
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-cuivre">
                <IcChevronBas className="size-4 transition-transform group-open:rotate-180" /> Modifier
              </summary>
              <Formulaire action={modifierSlide} className="mt-2 flex flex-col gap-4">
                <input type="hidden" name="id" value={s.id} />
                <ChampsSlide s={s} />
                <BoutonEnvoi icone={<IcValider />} className="self-start">Enregistrer la slide</BoutonEnvoi>
              </Formulaire>
            </details>
          </li>
        ))}
      </ol>

      {slides.length < SLIDES_MAX ? (
        <details className="group rounded-seddya border border-dashed border-bordure p-3" open={slides.length === 0}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold">
            <IcPlus className="size-5 text-cuivre" /> Ajouter une slide
          </summary>
          <Formulaire action={ajouterSlide} className="mt-2 flex flex-col gap-4">
            <ChampsSlide />
            <BoutonEnvoi icone={<IcPlus />} className="self-start">Ajouter la slide</BoutonEnvoi>
          </Formulaire>
        </details>
      ) : (
        <p className="text-sm text-encre-douce">Maximum atteint ({SLIDES_MAX} slides) : supprimez une slide pour en ajouter une autre.</p>
      )}
    </div>
  );
}
