import { NonConfigure } from "@/components/admin/NonConfigure";
import { BasePasPrete } from "@/components/admin/BasePasPrete";
import { etatBase } from "@/lib/donnees/source";
import { supabaseConfigure } from "@/lib/supabase/public";
import { FormulaireConnexion } from "./FormulaireConnexion";
import { Logo } from "@/components/admin/LogoAdmin";

export default async function Connexion() {
  if (!supabaseConfigure()) return <NonConfigure />;
  if ((await etatBase()) === "indisponible") return <BasePasPrete />;
  return (
    <main className="flex flex-1 items-center justify-center bg-fond px-4 py-16">
      <div className="w-full max-w-sm rounded-[20px] border border-bordure bg-surface p-6">
        <Logo />
        <h1 className="mt-4 text-2xl font-semibold">Connexion</h1>
        <p className="text-sm text-encre-douce">Espace réservé à l’équipe Seddya.</p>
        <FormulaireConnexion />
      </div>
    </main>
  );
}
