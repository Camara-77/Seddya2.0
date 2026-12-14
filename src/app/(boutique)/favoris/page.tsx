import { EnTete } from "@/components/boutique/EnTete";
import { ListeFavoris } from "@/components/boutique/ListeFavoris";
import { lireContenu, listerProduits } from "@/lib/donnees/source";

export default async function Favoris() {
  const [contenu, produits] = await Promise.all([lireContenu(), listerProduits()]);
  return (
    <>
      <EnTete logo={contenu.logo} titre="Favoris" />
      <main className="mx-auto w-full max-w-6xl px-4 pt-4">
        <ListeFavoris produits={produits} />
      </main>
    </>
  );
}
