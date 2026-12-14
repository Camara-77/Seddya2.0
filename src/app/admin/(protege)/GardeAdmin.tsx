import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { seDeconnecter } from "../actions";

// Vérifie côté serveur que l'utilisateur connecté figure dans la table admins.
export async function GardeAdmin({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin) {
    return (
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
        <h1 className="text-xl font-semibold">Accès refusé</h1>
        <p className="mt-2 text-encre-douce">Ce compte n’a pas les droits d’administration.</p>
        <form action={seDeconnecter} className="mt-6">
          <button className="rounded-seddya border border-bordure px-4">Se déconnecter</button>
        </form>
      </main>
    );
  }

  return (
    <>
      <header className="border-b border-bordure bg-fond">
        <div className="mx-auto flex max-w-6xl items-center px-4">
          <span className="mr-auto font-semibold text-cuivre">Seddya — Back-office</span>
          <form action={seDeconnecter}>
            <button className="px-3">Se déconnecter</button>
          </form>
        </div>
      </header>
      {children}
    </>
  );
}
