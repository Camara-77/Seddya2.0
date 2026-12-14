import { EnTete } from "@/components/boutique/EnTete";
import { Panier as ContenuPanier } from "@/components/panier/Panier";
import { lireContenu } from "@/lib/donnees/source";

export default async function Panier() {
  const contenu = await lireContenu();
  return (
    <>
      <EnTete logo={contenu.logo} titre="Panier" />
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        <ContenuPanier telephones={contenu.telephones.filter((t) => t.appel)} textes={contenu.textes} />
      </main>
    </>
  );
}
