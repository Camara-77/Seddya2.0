import { Suspense } from "react";
import { BarreNavigation, BarreNavigationVue } from "@/components/boutique/BarreNavigation";
import { MarqueurLite } from "@/components/MarqueurLite";
import { BandeauBase } from "@/components/boutique/BandeauBase";
import { Suivi } from "@/components/boutique/Suivi";
import { lireContenu } from "@/lib/donnees/source";
import { PiedDePage } from "@/components/boutique/PiedDePage";

export default async function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  const contenu = await lireContenu();
  const { meta } = contenu;
  return (
    <>
      <MarqueurLite />
      <BandeauBase />
      <Suspense fallback={null}>
        <Suivi pixelId={meta.pixelId} />
      </Suspense>
      <div className="flex flex-1 flex-col pb-28">
        {children}
        <PiedDePage contenu={contenu} />
      </div>
      <Suspense fallback={<BarreNavigationVue chemin="" />}>
        <BarreNavigation />
      </Suspense>
    </>
  );
}
