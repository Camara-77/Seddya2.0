import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { NonConfigure } from "@/components/admin/NonConfigure";
import { BasePasPrete } from "@/components/admin/BasePasPrete";
import { etatBase } from "@/lib/donnees/source";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigure } from "@/lib/supabase/public";
import { seDeconnecter } from "../actions";

// Vérifie côté serveur que l'utilisateur connecté est admin (is_admin()).
export async function GardeAdmin({ children }: { children: ReactNode }) {
  const supabase = await createClient().catch(() => null);
  if (!supabase || !supabaseConfigure()) return <NonConfigure />;
  if ((await etatBase()) === "indisponible") return <BasePasPrete />;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");

  const { data: estAdmin } = await supabase.rpc("is_admin");

  if (estAdmin !== true) {
    return (
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
        <h1 className="text-xl font-semibold">Accès refusé</h1>
        <p className="mt-2 text-encre-douce">Ce compte n’a pas les droits d’administration.</p>
        <form action={seDeconnecter} className="mt-6">
          <button className="rounded-full border border-bordure px-4">Se déconnecter</button>
        </form>
      </main>
    );
  }

  return (
    <>
      <header className="border-b border-bordure bg-surface">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4">
          <span className="mr-auto font-semibold text-cuivre">Seddya · Back-office</span>
          <a href="/" target="_blank" className="flex items-center text-sm">Voir la boutique</a>
          <form action={seDeconnecter}>
            <button className="px-2 text-sm">Déconnexion</button>
          </form>
        </div>
      </header>
      {children}
      <NavAdmin />
    </>
  );
}
