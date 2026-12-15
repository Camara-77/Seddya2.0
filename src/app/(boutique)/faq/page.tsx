import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { IcChevronBas } from "@/components/Pictos";
import { lireContenu } from "@/lib/donnees/source";

export const metadata: Metadata = {
  title: "Questions fréquentes",
  description: "Commande, livraison à Dakar, paiement et contact : les réponses aux questions fréquentes sur Seddya.",
  alternates: { canonical: "/faq" },
};

export default async function Faq() {
  const { faq } = await lireContenu();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-3 pt-4 md:px-4 md:pt-8">
      <JsonLd
        donnees={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.reponse } })),
        }}
      />
      <h1 className="text-2xl font-semibold md:text-3xl">Questions fréquentes</h1>
      <div className="flex flex-col gap-3">
        {faq.map((q, i) => (
          <details key={i} open={i === 0} className="neo-leger group rounded-seddya bg-surface">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
              <h2 className="flex-1 text-base">{q.question}</h2>
              <IcChevronBas className="size-5 shrink-0 text-encre-douce transition-transform group-open:rotate-180" />
            </summary>
            <p className="whitespace-pre-line px-4 pb-4 leading-relaxed text-encre-douce">{q.reponse}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
