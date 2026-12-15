import type { Metadata } from "next";
import { lireContenu } from "@/lib/donnees/source";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default async function MentionsLegales() {
  const contenu = await lireContenu();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-3 pt-4 md:px-4 md:pt-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Mentions légales</h1>
      <p className="whitespace-pre-line leading-relaxed text-encre-douce">{contenu.mentionsLegales.texte}</p>
    </main>
  );
}
