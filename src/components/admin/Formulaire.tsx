"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { EtatAction } from "@/lib/admin/outils";

type Action = (etat: EtatAction, fd: FormData) => Promise<EtatAction>;

// Formulaire branché sur une Server Action, avec message de retour accessible.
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
  return (
    <form
      action={envoyer}
      className={className}
      onSubmit={(e) => {
        if (confirmer && !window.confirm(confirmer)) e.preventDefault();
      }}
    >
      {children}
      {etat && (
        <p role={etat.ok ? "status" : "alert"} className={`basis-full text-sm font-medium ${etat.ok ? "text-encre-douce" : "text-cuivre"}`}>
          {etat.message}
        </p>
      )}
    </form>
  );
}

export function BoutonEnvoi({
  children,
  variante = "principal",
  className = "",
}: {
  children: ReactNode;
  variante?: "principal" | "secondaire" | "discret";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const styles = {
    principal: "bg-cuivre text-sur-cuivre hover:bg-cuivre-fonce",
    secondaire: "border border-bordure bg-surface text-encre",
    discret: "text-cuivre underline",
  }[variante];
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`rounded-full px-4 font-semibold disabled:opacity-60 ${styles} ${className}`}>
      {pending ? "…" : children}
    </button>
  );
}
