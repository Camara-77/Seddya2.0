"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { envoyerMessageSupport } from "@/lib/support/actions";
import { suivre } from "@/lib/client/meta";
import { Champ, Spinner, Zone } from "@/components/formulaire/Champs";
import { IcAlerte, IcAnnuler, IcCoche, IcEmail, IcEnvoi, IcMessage, IcTelephone } from "@/components/Pictos";

// Bouton + fenêtre native <dialog> (accessible, Échap pour fermer, sans animation).
export function ContacterAssistance() {
  const dialogue = useRef<HTMLDialogElement>(null);
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);

  function ouvrir() {
    setErreur(null);
    setEnvoye(false);
    dialogue.current?.showModal();
  }

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const telephone = String(fd.get("telephone") ?? "");
    const email = String(fd.get("email") ?? "");
    if (!telephone.trim() && !email.trim()) {
      setErreur("Indiquez votre téléphone ou votre e-mail.");
      return;
    }
    setErreur(null);
    demarrer(async () => {
      const r = await envoyerMessageSupport({
        telephone,
        email,
        message: String(fd.get("message") ?? ""),
        piege: String(fd.get("site_web") ?? ""),
      });
      if (!r.ok) return setErreur(r.erreur);
      suivre("Contact");
      setEnvoye(true);
    });
  }

  return (
    <>
      <button type="button" onClick={ouvrir} className="anime flex min-h-11 items-center gap-2 rounded-full bg-cuivre px-4 text-sm font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
        <IcMessage className="size-4" />
        Contacter l’assistance
      </button>
      <dialog
        ref={dialogue}
        aria-labelledby="titre-assistance"
        className="m-auto max-h-[90dvh] w-[min(92vw,30rem)] overflow-y-auto rounded-[20px] border border-bordure bg-surface p-0 text-encre backdrop:bg-encre/50"
      >
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id="titre-assistance" className="text-lg font-semibold">Contacter l’assistance</h2>
            <button type="button" onClick={() => dialogue.current?.close()} aria-label="Fermer" className="-m-2 flex items-center justify-center rounded-full text-encre-douce hover:bg-fond-doux"><IcAnnuler /></button>
          </div>
          {envoye ? (
            <div role="status" className="flex flex-col items-start gap-3">
              <span className="flex size-12 items-center justify-center rounded-full bg-vert-doux text-vert"><IcCoche className="size-6" /></span>
              <p>Merci, votre message est bien envoyé. Nous vous répondons très vite.</p>
              <button type="button" onClick={() => dialogue.current?.close()} className="self-start rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre">
                Fermer
              </button>
            </div>
          ) : (
            <form onSubmit={envoyer} className="relative flex flex-col gap-4">
              <p className="text-sm text-encre-douce">Laissez votre téléphone ou votre e-mail (au moins l’un des deux) : nous vous répondons vite.</p>
              <Champ
                libelle="Téléphone"
                icone={<IcTelephone />}
                prefixe="+221"
                name="telephone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                maxLength={20}
                pattern="\s*(\+?221)?[\s.]*(7[05678]|3[03])([\s.]*\d){7}\s*"
                placeholder="77 123 45 67"
                messageErreur="Numéro sénégalais à 9 chiffres (ex. 77 123 45 67)."
                erreur={erreur?.startsWith("Numéro") ? erreur : null}
              />
              <Champ
                libelle="E-mail"
                icone={<IcEmail />}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="vous@exemple.com"
                messageErreur="Adresse e-mail invalide."
                erreur={erreur?.startsWith("Adresse e-mail") ? erreur : null}
              />
              <Zone
                libelle="Votre message"
                icone={<IcMessage />}
                name="message"
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                placeholder="Comment pouvons-nous vous aider ?"
                messageErreur="Votre message doit faire au moins 10 caractères."
              />
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Site web
                  <input name="site_web" type="text" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {erreur && !erreur.startsWith("Numéro") && !erreur.startsWith("Adresse e-mail") && (
                <p role="alert" className="flex items-center gap-2 rounded-seddya bg-cuivre-doux px-3 py-2 text-sm font-medium text-cuivre">
                  <IcAlerte className="size-5" /> {erreur}
                </p>
              )}
              <button type="submit" disabled={enCours} aria-busy={enCours} className="inline-flex items-center justify-center gap-2 rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre disabled:opacity-70">
                {enCours ? <Spinner /> : <IcEnvoi className="size-4" />}
                {enCours ? "Envoi…" : "Envoyer"}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
