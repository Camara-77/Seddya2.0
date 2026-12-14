"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Champ, Spinner } from "@/components/formulaire/Champs";
import { IcAlerte, IcCadenas, IcEmail, IcSortie } from "@/components/Pictos";

export function FormulaireConnexion() {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur(null);
    setEnvoi(true);
    const data = new FormData(event.currentTarget);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      if (error) {
        setErreur("Identifiants incorrects.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Connexion impossible.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
      <Champ libelle="E-mail" icone={<IcEmail />} name="email" type="email" autoComplete="email" required messageErreur="Indiquez une adresse e-mail valide." />
      <Champ libelle="Mot de passe" icone={<IcCadenas />} name="password" type="password" autoComplete="current-password" required messageErreur="Indiquez votre mot de passe." />
      {erreur && (
        <p role="alert" className="flex items-center gap-2 rounded-seddya bg-cuivre-doux px-3 py-2 text-sm font-medium text-cuivre">
          <IcAlerte className="size-5" /> {erreur}
        </p>
      )}
      <button type="submit" disabled={envoi} aria-busy={envoi}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-cuivre px-4 font-semibold text-sur-cuivre hover:bg-cuivre-fonce disabled:opacity-70">
        {envoi ? <Spinner /> : <IcSortie className="size-4 rotate-180" />}
        {envoi ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
