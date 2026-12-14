import { Suspense } from "react";
import { EnTete } from "@/components/boutique/EnTete";
import { PucesCategories } from "@/components/boutique/PucesCategories";
import { GrilleProduits } from "@/components/boutique/CarteProduit";
import { lireContenu, listerCategories, listerProduits } from "@/lib/donnees/source";

async function ListeFiltree({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ categorie }, categories, produits] = await Promise.all([searchParams, listerCategories(), listerProduits()]);
  const slug = typeof categorie === "string" ? categorie : null;
  const liste = slug ? produits.filter((p) => p.categorieSlug === slug) : produits;
  return (
    <>
      <PucesCategories categories={categories} active={slug} />
      {liste.length > 0 ? (
        <GrilleProduits produits={liste} />
      ) : (
        <p className="text-encre-douce">Aucun produit dans cette catégorie pour le moment.</p>
      )}
    </>
  );
}

export default async function Catalogue({ searchParams }: PageProps<"/catalogue">) {
  const contenu = await lireContenu();
  return (
    <>
      <EnTete logo={contenu.logo} titre="Catalogue" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-4">
        <Suspense fallback={<p className="text-encre-douce">Chargement…</p>}>
          <ListeFiltree searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
