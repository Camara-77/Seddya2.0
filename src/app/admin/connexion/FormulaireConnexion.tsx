"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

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
      <label className="flex flex-col gap-1">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="email" required
          className="rounded-seddya border border-bordure bg-fond px-3" />
      </label>
      <label className="flex flex-col gap-1">
        <span>Mot de passe</span>
        <input name="password" type="password" autoComplete="current-password" required
          className="rounded-seddya border border-bordure bg-fond px-3" />
      </label>
      {erreur && <p role="alert" className="text-cuivre">{erreur}</p>}
      <button type="submit" disabled={envoi}
        className="rounded-seddya bg-cuivre px-4 font-semibold text-sur-cuivre hover:bg-cuivre-fonce disabled:opacity-60">
        {envoi ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
