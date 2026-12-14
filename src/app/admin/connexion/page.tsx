import { NonConfigure } from "@/components/admin/NonConfigure";
import { BasePasPrete } from "@/components/admin/BasePasPrete";
import { etatBase } from "@/lib/donnees/source";
import { supabaseConfigure } from "@/lib/supabase/public";
import { FormulaireConnexion } from "./FormulaireConnexion";

export default async function Connexion() {
  if (!supabaseConfigure()) return <NonConfigure />;
  if ((await etatBase()) === "indisponible") return <BasePasPrete />;
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-4 py-16">
      <h1 className="text-2xl font-semibold">Connexion au back-office</h1>
      <FormulaireConnexion />
    </main>
  );
}
