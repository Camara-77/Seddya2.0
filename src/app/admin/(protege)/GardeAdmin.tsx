import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NavBas, NavLaterale } from "@/components/admin/NavAdmin";
import { Reception, ReceptionDirect } from "@/components/admin/Reception";
import { NonConfigure } from "@/components/admin/NonConfigure";
import { BasePasPrete } from "@/components/admin/BasePasPrete";
import { IcLien, IcSortie } from "@/components/admin/Icones";
import { Logo } from "@/components/admin/LogoAdmin";
import { etatBase } from "@/lib/donnees/source";
import { compteursAdmin } from "@/lib/admin/lecture";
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

  const compteurs = await compteursAdmin();

  return (
    <div className="flex flex-1 bg-fond">
      <ReceptionDirect compteurs={compteurs} />
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r border-bordure bg-surface p-4 md:flex">
        <Logo />
        <NavLaterale compteurs={compteurs} />
        <div className="mt-auto flex flex-col gap-1 border-t border-bordure pt-4">
          <Reception />
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-seddya px-3 text-sm text-encre-douce hover:bg-fond-doux">
            <IcLien className="size-4" /> Voir la boutique
          </a>
          <form action={seDeconnecter}>
            <button className="flex w-full items-center gap-3 rounded-seddya px-3 text-sm text-encre-douce hover:bg-fond-doux">
              <IcSortie className="size-4" /> Déconnexion
            </button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-bordure bg-surface px-4 md:hidden">
          <span className="mr-auto"><Logo /></span>
          <Reception />
          <a href="/" target="_blank" aria-label="Voir la boutique" className="flex items-center justify-center px-2 text-encre-douce">
            <IcLien />
          </a>
          <form action={seDeconnecter}>
            <button aria-label="Déconnexion" className="flex items-center justify-center px-2 text-encre-douce">
              <IcSortie />
            </button>
          </form>
        </header>
        {children}
      </div>
      <NavBas compteurs={compteurs} />
    </div>
  );
}
