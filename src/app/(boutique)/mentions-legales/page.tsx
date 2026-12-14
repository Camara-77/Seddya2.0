import { EnTete } from "@/components/boutique/EnTete";
import { lireContenu } from "@/lib/donnees/source";

export default async function MentionsLegales() {
  const contenu = await lireContenu();
  return (
    <>
      <EnTete logo={contenu.logo} titre="Mentions légales" />
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        <p className="whitespace-pre-line leading-relaxed text-encre-douce">{contenu.mentionsLegales.texte}</p>
      </main>
    </>
  );
}
