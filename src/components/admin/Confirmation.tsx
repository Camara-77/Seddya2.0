"use client";

import type { ReactNode, RefObject } from "react";
import { IcAlerte } from "./Icones";

// Fenêtre de confirmation dans la page. (Celle du navigateur peut être bloquée, et le clic semble alors ne rien faire.)
export function Confirmation({ refDialogue, question, children }: { refDialogue: RefObject<HTMLDialogElement | null>; question: string; children: ReactNode }) {
  return (
    <dialog
      ref={refDialogue}
      aria-label={question}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-[20px] bg-surface p-0 text-encre backdrop:bg-encre/60"
    >
      <div className="flex flex-col items-center gap-4 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-cuivre-doux text-cuivre">
          <IcAlerte className="size-7" />
        </span>
        <p className="whitespace-pre-line text-base font-semibold">{question}</p>
        <div className="flex w-full flex-col gap-2">
          {children}
          <button type="button" onClick={() => refDialogue.current?.close()} className="min-h-12 rounded-full border border-bordure px-4 font-semibold">
            Non, revenir
          </button>
        </div>
      </div>
    </dialog>
  );
}
