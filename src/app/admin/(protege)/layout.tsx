import { Suspense } from "react";
import { GardeAdmin } from "./GardeAdmin";

export default function ProtegeLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-encre-douce">Vérification de l’accès…</p>}>
      <GardeAdmin>{children}</GardeAdmin>
    </Suspense>
  );
}
