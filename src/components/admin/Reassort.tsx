"use client";

import { useLayoutEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { renouvelerStock } from "@/lib/admin/actions-produits";
import { filtrerStock, type GroupeStock } from "@/lib/admin/stock";
import { Retour, Spinner } from "@/components/formulaire/Champs";
import { IcCoche, IcMoins, IcPlus, IcValider } from "./Icones";
import { FiltresStock, IdentiteArticle } from "./OutilsStock";

type Recap = { id: string; nom: string; libelle: string; ajoute: number; stock: number }[];
const QUANTITE_MAX = 100000;

// Réassort : on tape la quantité reçue pour chaque article, puis un seul enregistrement pour tout.
export function Reassort({ groupes, categorieInitiale }: { groupes: GroupeStock[]; categorieInitiale: string }) {
  const [categorie, setCategorie] = useState(categorieInitiale);
  const [recherche, setRecherche] = useState("");
  const [recu, setRecu] = useState<Record<string, number>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [recap, setRecap] = useState<Recap | null>(null);
  const [enCours, demarrer] = useTransition();
  // Même identifiant tant que le réassort n'est pas enregistré et que les quantités ne changent pas.
  const lot = useRef<string | null>(null);

  // Next garde l'état des pages quittées : l'ancien récapitulatif ne doit pas réapparaître.
  useLayoutEffect(() => () => setRecap(null), []);

  const lignes = Object.entries(recu).filter(([, q]) => q > 0);
  const pieces = lignes.reduce((s, [, q]) => s + q, 0);

  function changer(id: string, quantite: number) {
    lot.current = null;
    setErreur(null);
    setRecu((r) => ({ ...r, [id]: Math.min(QUANTITE_MAX, Math.max(0, quantite)) }));
  }

  function enregistrer() {
    lot.current ??= crypto.randomUUID();
    const envoi = lot.current;
    setErreur(null);
    demarrer(async () => {
      const r = await renouvelerStock(envoi, lignes.map(([id, quantite]) => ({ id, quantite }))).catch(() => null);
      if (!r) return setErreur("Connexion coupée. Vous pouvez réessayer : rien ne sera compté deux fois.");
      if (!r.ok) return setErreur(r.message);
      const articles = new Map(groupes.flatMap((g) => g.articles).map((a) => [a.id, a]));
      setRecap(r.lignes.map((l) => ({ ...l, nom: articles.get(l.id)?.nom ?? "Article", libelle: articles.get(l.id)?.libelle ?? "" })));
      setRecu({});
      lot.current = null;
      window.scrollTo({ top: 0 });
    });
  }

  if (recap) {
    const total = recap.reduce((s, l) => s + l.ajoute, 0);
    return (
      <section aria-live="polite" className="flex flex-col gap-4 rounded-seddya border border-bordure bg-surface p-4 md:p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-vert-doux text-vert"><IcCoche className="size-6" /></span>
          <div>
            <h2 className="text-lg font-semibold">Stock renouvelé</h2>
            <p className="text-sm text-encre-douce">{total} pièce{total > 1 ? "s" : ""} ajoutée{total > 1 ? "s" : ""}. La boutique est à jour.</p>
          </div>
        </div>
        <ul className="flex flex-col divide-y divide-bordure">
          {recap.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{l.nom}</span>
                {l.libelle && <span className="text-sm text-encre-douce">{l.libelle}</span>}
              </span>
              <span className="font-semibold text-vert tabular-nums">+{l.ajoute}</span>
              <span className="text-sm tabular-nums">{l.stock} en stock</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/admin/stock" className="flex min-h-12 items-center justify-center rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">Voir le stock</Link>
          <button type="button" onClick={() => setRecap(null)} className="min-h-12 rounded-full border border-bordure px-5 font-semibold">Ajouter d’autres quantités</button>
        </div>
      </section>
    );
  }

  const visibles = filtrerStock(groupes, categorie, recherche);
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (lignes.length > 0 && !enCours) enregistrer();
      }}
    >
      <FiltresStock groupes={groupes} categorie={categorie} recherche={recherche} surCategorie={setCategorie} surRecherche={setRecherche} />
      {visibles.length === 0 && <p role="status" className="rounded-seddya bg-surface p-4 text-encre-douce">Aucun article ne correspond à cette recherche.</p>}
      {visibles.map((g) => (
        <section key={g.id} aria-labelledby={`reassort-${g.id}`} className="rounded-seddya border border-bordure bg-surface">
          <h2 id={`reassort-${g.id}`} className="border-b border-bordure px-4 py-3 text-lg font-semibold">{g.nom}</h2>
          <ul className="flex flex-col divide-y divide-bordure px-4">
            {g.articles.map((a) => {
              const q = recu[a.id] ?? 0;
              const nom = [a.nom, a.libelle].filter(Boolean).join(" ");
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="flex min-w-48 flex-1 items-center gap-3">
                    <IdentiteArticle article={a} />
                  </div>
                  <div className="ml-auto flex items-center gap-3">
                    <span className="text-sm font-medium" aria-hidden="true">{q > 0 ? `→ ${a.stock + q}` : "Reçu"}</span>
                    <div className="flex items-center rounded-full border border-bordure bg-fond">
                      <button type="button" onClick={() => changer(a.id, q - 1)} disabled={q === 0} aria-label={`Enlever 1 à la quantité reçue de ${nom}`} className="flex size-11 items-center justify-center rounded-full disabled:opacity-40">
                        <IcMoins className="size-4" />
                      </button>
                      <input
                        aria-label={`Quantité reçue de ${nom}`}
                        inputMode="numeric"
                        autoComplete="off"
                        value={q === 0 ? "" : String(q)}
                        onChange={(e) => changer(a.id, Number(e.target.value.replace(/\D/g, "").slice(0, 6)))}
                        placeholder="+ 0"
                        className="h-11 w-16 border-0 bg-transparent text-center font-semibold tabular-nums"
                      />
                      <button type="button" onClick={() => changer(a.id, q + 1)} aria-label={`Ajouter 1 à la quantité reçue de ${nom}`} className="flex size-11 items-center justify-center rounded-full">
                        <IcPlus className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="sticky bottom-24 z-20 flex flex-col gap-2 rounded-seddya border border-bordure bg-surface p-3 md:bottom-4">
        {erreur && <Retour ok={false} message={erreur} />}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium" role="status">
            {lignes.length === 0 ? "Indiquez les quantités reçues." : `${lignes.length} article${lignes.length > 1 ? "s" : ""} · ${pieces} pièce${pieces > 1 ? "s" : ""} à ajouter`}
          </p>
          <button type="submit" disabled={lignes.length === 0 || enCours} aria-busy={enCours} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-cuivre px-5 font-semibold text-sur-cuivre hover:bg-cuivre-fonce disabled:opacity-50 sm:w-auto">
            {enCours ? <Spinner /> : <IcValider className="size-5" />}
            {enCours ? "Enregistrement…" : "Enregistrer le réassort"}
          </button>
        </div>
      </div>
    </form>
  );
}
