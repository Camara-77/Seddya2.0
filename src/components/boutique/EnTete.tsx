import { Logo } from "./Logo";
import type { ContenuSite } from "@/lib/donnees/types";

export function EnTete({ logo, titre }: { logo: ContenuSite["logo"]; titre?: string }) {
  return (
    <header className="sticky top-0 z-20 px-4 pt-3">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <Logo logo={logo} />
        {titre && <h1 className="text-xl font-semibold">{titre}</h1>}
      </div>
    </header>
  );
}
