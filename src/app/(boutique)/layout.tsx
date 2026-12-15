import { Suspense } from "react";
import { BarreNavigation, BarreNavigationVue } from "@/components/boutique/BarreNavigation";
import { EnTeteBoutique, EnTeteBoutiqueVue } from "@/components/boutique/EnTeteBoutique";
import { MarqueurLite } from "@/components/MarqueurLite";
import { BandeauBase } from "@/components/boutique/BandeauBase";
import { Suivi } from "@/components/boutique/Suivi";
import { lireContenu, listerCategories } from "@/lib/donnees/source";
import { PiedDePage } from "@/components/boutique/PiedDePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { urlAbsolue } from "@/lib/site";
import type { ContenuSite } from "@/lib/donnees/types";

// Boutique et site, décrits pour Google et les assistants IA (nom, logo, contact, Dakar, réseaux, recherche).
function donneesBoutique(c: ContenuSite) {
  const principal = c.telephones.find((t) => t.role === "principal");
  return [
    {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      "@id": urlAbsolue("/#boutique"),
      name: "Seddya",
      url: urlAbsolue("/"),
      description: c.referencement.description,
      logo: urlAbsolue(c.logo.url ?? "/logo-seddya.png"),
      ...(principal ? { telephone: `+${principal.numero}` } : {}),
      ...(c.email ? { email: c.email } : {}),
      address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" },
      areaServed: { "@type": "City", name: "Dakar" },
      currenciesAccepted: "XOF",
      ...(c.reseaux.length ? { sameAs: c.reseaux.map((r) => r.url) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Seddya",
      url: urlAbsolue("/"),
      inLanguage: "fr-SN",
      publisher: { "@id": urlAbsolue("/#boutique") },
      potentialAction: { "@type": "SearchAction", target: `${urlAbsolue("/catalogue")}?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ];
}

export default async function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  const [contenu, categories] = await Promise.all([lireContenu(), listerCategories()]);
  const { meta, logo } = contenu;
  return (
    <>
      <JsonLd donnees={donneesBoutique(contenu)} />
      <MarqueurLite />
      <BandeauBase />
      <Suspense fallback={null}>
        <Suivi pixelId={meta.pixelId} gaId={contenu.referencement.gaId} />
      </Suspense>
      <Suspense fallback={<EnTeteBoutiqueVue logo={logo} categories={categories} />}>
        <EnTeteBoutique logo={logo} categories={categories} />
      </Suspense>
      <div className="flex flex-1 flex-col pb-28 md:pb-0">
        {children}
        <PiedDePage contenu={contenu} />
      </div>
      <Suspense fallback={<BarreNavigationVue chemin="" />}>
        <BarreNavigation />
      </Suspense>
    </>
  );
}
