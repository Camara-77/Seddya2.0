"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { EtatAction } from "@/lib/admin/outils";
import { Retour, Spinner } from "@/components/formulaire/Champs";
import { Confirmation } from "./Confirmation";

type Action = (etat: EtatAction, fd: FormData) => Promise<EtatAction>;

// Formulaire branché sur une Server Action, avec message de retour accessible (coche ou alerte).
export function Formulaire({
  action,
  children,
  className,
  confirmer,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  confirmer?: string;
}) {
  const [etat, envoyer] = useActionState(action, null);
  const dialogue = useRef<HTMLDialogElement>(null);
  useEffect(() => dialogue.current?.close(), [etat]);
  return (
    <form
      action={envoyer}
      className={className}
      onSubmit={(e) => {
        // Premier envoi : on demande confirmation ; le bouton « Oui » de la fenêtre envoie pour de bon.
        const bouton = (e.nativeEvent as SubmitEvent).submitter;
        if (confirmer && !bouton?.closest("dialog")) {
          e.preventDefault();
          dialogue.current?.showModal();
        }
      }}
    >
      {children}
      {confirmer && (
        <Confirmation refDialogue={dialogue} question={confirmer}>
          <BoutonEnvoi className="min-h-12">Oui, confirmer</BoutonEnvoi>
        </Confirmation>
      )}
      {etat && <Retour ok={etat.ok} message={etat.message} />}
    </form>
  );
}

export function BoutonEnvoi({
  children,
  icone,
  variante = "principal",
  className = "",
}: {
  children: ReactNode;
  icone?: ReactNode;
  variante?: "principal" | "secondaire" | "discret" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const styles = {
    principal: "bg-cuivre text-sur-cuivre hover:bg-cuivre-fonce",
    secondaire: "border border-bordure bg-surface text-encre hover:bg-fond-doux",
    discret: "text-cuivre underline",
    danger: "border border-bordure bg-surface text-cuivre hover:bg-cuivre-doux",
  }[variante];
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 font-semibold disabled:opacity-70 [&_svg]:size-4 ${styles} ${className}`}
    >
      {pending ? <Spinner /> : icone}
      {children}
    </button>
  );
}
