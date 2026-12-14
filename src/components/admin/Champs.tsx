import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const classeChamp = "w-full rounded-seddya border border-bordure bg-surface px-3";

export function Champ({ libelle, aide, ...props }: { libelle: string; aide?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{libelle}</span>
      <input {...props} className={`${classeChamp} ${props.className ?? ""}`} />
      {aide && <span className="text-xs text-encre-douce">{aide}</span>}
    </label>
  );
}

export function Zone({ libelle, ...props }: { libelle: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{libelle}</span>
      <textarea rows={4} {...props} className={`${classeChamp} py-2`} />
    </label>
  );
}

export function Carte({ titre, children }: { titre?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-seddya border border-bordure bg-surface p-4">
      {titre && <h2 className="text-lg font-semibold">{titre}</h2>}
      {children}
    </section>
  );
}

export function PageAdmin({ titre, action, children }: { titre: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 pt-5 pb-28">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{titre}</h1>
        {action}
      </div>
      {children}
    </main>
  );
}

export function Chargement() {
  return <p className="p-6 text-encre-douce">Chargement…</p>;
}
