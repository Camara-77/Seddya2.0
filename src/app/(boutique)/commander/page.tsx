import type { Metadata } from "next";
import { AchatDirect } from "@/components/panier/Panier";
import { lireContenu } from "@/lib/donnees/source";

export const metadata: Metadata = { title: "Commander", robots: { index: false, follow: true } };

export default async function Commander() {
  const contenu = await lireContenu();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-3 pt-4 md:px-4 md:pt-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Commander</h1>
      <AchatDirect telephones={contenu.telephones.filter((t) => t.appel)} textes={contenu.textes} />
    </main>
  );
}
