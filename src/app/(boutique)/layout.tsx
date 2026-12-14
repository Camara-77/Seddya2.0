import { Suspense } from "react";
import { BarreNavigation, BarreNavigationVue } from "@/components/boutique/BarreNavigation";
import { MarqueurLite } from "@/components/MarqueurLite";
import { BandeauBase } from "@/components/boutique/BandeauBase";
import { Suivi } from "@/components/boutique/Suivi";
import { lireContenu } from "@/lib/donnees/source";

export default async function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  const { meta } = await lireContenu();
  return (
    <>
      <MarqueurLite />
      <BandeauBase />
      <Suspense fallback={null}>
        <Suivi pixelId={meta.pixelId} />
      </Suspense>
      <div className="flex flex-1 flex-col pb-28">{children}</div>
      <Suspense fallback={<BarreNavigationVue chemin="" />}>
        <BarreNavigation />
      </Suspense>
    </>
  );
}
