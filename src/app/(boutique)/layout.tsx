import { Suspense } from "react";
import { BarreNavigation, BarreNavigationVue } from "@/components/boutique/BarreNavigation";
import { MarqueurLite } from "@/components/MarqueurLite";
import { BandeauBase } from "@/components/boutique/BandeauBase";

export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarqueurLite />
      <BandeauBase />
      <div className="flex flex-1 flex-col pb-28">{children}</div>
      <Suspense fallback={<BarreNavigationVue chemin="" />}>
        <BarreNavigation />
      </Suspense>
    </>
  );
}
