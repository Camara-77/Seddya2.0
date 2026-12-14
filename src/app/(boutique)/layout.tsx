import { Suspense } from "react";
import { BarreNavigation, BarreNavigationVue } from "@/components/boutique/BarreNavigation";
import { EnTeteBoutique, EnTeteBoutiqueVue } from "@/components/boutique/EnTeteBoutique";
import { MarqueurLite } from "@/components/MarqueurLite";
import { BandeauBase } from "@/components/boutique/BandeauBase";
import { Suivi } from "@/components/boutique/Suivi";
import { lireContenu, listerCategories } from "@/lib/donnees/source";
import { PiedDePage } from "@/components/boutique/PiedDePage";

export default async function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  const [contenu, categories] = await Promise.all([lireContenu(), listerCategories()]);
  const { meta, logo } = contenu;
  return (
    <>
      <MarqueurLite />
      <BandeauBase />
      <Suspense fallback={null}>
        <Suivi pixelId={meta.pixelId} />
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
