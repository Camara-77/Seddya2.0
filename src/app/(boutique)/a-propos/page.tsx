import type { Metadata } from "next";
import Link from "next/link";
import { lireContenu } from "@/lib/donnees/source";
import { resume } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { aPropos } = await lireContenu();
  return { title: "À propos", description: resume(aPropos), alternates: { canonical: "/a-propos" } };
}

export default async function APropos() {
  const { aPropos } = await lireContenu();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-3 pt-4 md:px-4 md:pt-8">
      <h1 className="text-2xl font-semibold md:text-3xl">À propos de Seddya</h1>
      {aPropos.split(/\n\s*\n/).map((p, i) => (
        <p key={i} className="whitespace-pre-line text-base leading-relaxed text-encre-douce">{p}</p>
      ))}
      <p className="flex flex-wrap gap-3 pt-2">
        <Link href="/catalogue" className="anime flex min-h-12 items-center rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">Voir le catalogue</Link>
        <Link href="/faq" className="anime flex min-h-12 items-center rounded-full border border-bordure px-6 font-semibold">Questions fréquentes</Link>
      </p>
    </main>
  );
}
