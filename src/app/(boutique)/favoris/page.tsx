import type { Metadata } from "next";
import { ListeFavoris } from "@/components/boutique/ListeFavoris";
import { listerProduits } from "@/lib/donnees/source";

export const metadata: Metadata = { title: "Favoris", robots: { index: false, follow: true } };

export default async function Favoris() {
  const produits = await listerProduits();
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 pt-4 md:px-4 md:pt-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Favoris</h1>
      <ListeFavoris produits={produits} />
    </main>
  );
}
