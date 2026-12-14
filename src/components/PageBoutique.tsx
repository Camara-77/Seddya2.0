import type { ReactNode } from "react";
import { EnTeteBoutique } from "./EnTeteBoutique";

export function PageBoutique({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <>
      <EnTeteBoutique />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="text-2xl font-semibold">{titre}</h1>
        {children}
      </main>
    </>
  );
}
