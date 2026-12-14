"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconeRetour } from "@/components/Icones";
import { ajouterAuPanier } from "@/lib/client/panier";
import { suivre } from "@/lib/client/meta";
import { teinte } from "@/lib/couleurs";
import type { Produit, Variante } from "@/lib/donnees/types";
import { formaterPrix, libelleVariante } from "@/lib/format";
import { BoutonFavori } from "./BoutonFavori";
import { Galerie } from "./Galerie";

const uniques = (valeurs: (string | null)[]) => [...new Set(valeurs.filter((v): v is string => Boolean(v)))];

export function FicheProduit({ produit }: { produit: Produit }) {
  const router = useRouter();
  const [variante, setVariante] = useState<Variante | undefined>(produit.variantes[0]);
  const [ajoute, setAjoute] = useState(false);

  const couleurs = useMemo(() => uniques(produit.variantes.map((v) => v.couleur)), [produit.variantes]);
  const teintes = useMemo(
    () => new Map(produit.variantes.filter((v) => v.couleur && v.teinte).map((v) => [v.couleur as string, v.teinte as string])),
    [produit.variantes],
  );
  const contenances = useMemo(() => uniques(produit.variantes.map((v) => v.contenance)), [produit.variantes]);

  function choisir(champ: "couleur" | "contenance", valeur: string) {
    const autre = champ === "couleur" ? "contenance" : "couleur";
    const exacte = produit.variantes.find((v) => v[champ] === valeur && v[autre] === variante?.[autre]);
    setVariante(exacte ?? produit.variantes.find((v) => v[champ] === valeur));
    setAjoute(false);
  }

  const epuise = !variante || variante.stock <= 0;

  // Meta : consultation de la fiche (une fois par produit).
  useEffect(() => {
    const v = produit.variantes[0];
    suivre("ViewContent", {
      content_ids: [produit.slug],
      content_name: produit.nom,
      content_type: "product",
      value: v?.prixFcfa ?? 0,
      currency: "XOF",
    });
  }, [produit.slug, produit.nom, produit.variantes]);

  const evenementPanier = () => ({
    content_ids: [produit.slug],
    content_name: produit.nom,
    content_type: "product",
    value: variante?.prixFcfa ?? 0,
    currency: "XOF",
  });

  function ajouter() {
    if (!variante || epuise) return false;
    ajouterAuPanier({
      variantId: variante.id,
      produitSlug: produit.slug,
      nom: produit.nom,
      libelle: libelleVariante(variante),
      prixFcfa: variante.prixFcfa,
      image: produit.images[0]?.url ?? null,
    });
    suivre("AddToCart", evenementPanier());
    return true;
  }

  return (
    <article className="mx-auto w-full max-w-6xl md:grid md:grid-cols-2 md:gap-10 md:px-4 md:pt-4">
      <div className="relative">
        <Galerie images={produit.images} nom={produit.nom} />
        <div className="absolute inset-x-0 top-0 flex justify-between p-3">
          <Link href="/catalogue" aria-label="Retour au catalogue" className="verre flex size-11 items-center justify-center rounded-full">
            <IconeRetour className="size-6" />
          </Link>
          <BoutonFavori slug={produit.slug} nom={produit.nom} />
        </div>
      </div>

      <div className="flex flex-col gap-5 px-4 pt-5 pb-40 md:px-0">
        <div>
          <h1 className="text-2xl font-semibold leading-tight">{produit.nom}</h1>
          {variante && <p className="mt-1 text-2xl font-semibold text-cuivre">{formaterPrix(variante.prixFcfa)}</p>}
          {epuise && <p className="mt-1 text-sm text-encre-douce">Momentanément indisponible</p>}
        </div>

        {couleurs.length > 0 && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Couleur : <span className="text-encre-douce">{variante?.couleur}</span>
            </legend>
            <div className="flex flex-wrap gap-1">
              {couleurs.map((c) => {
                const choisie = variante?.couleur === c;
                const hex = teintes.get(c) ?? teinte(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => choisir("couleur", c)}
                    aria-pressed={choisie}
                    aria-label={c}
                    title={c}
                    className="flex size-11 items-center justify-center"
                  >
                    <span
                      className={`flex size-8 items-center justify-center rounded-full border text-xs font-semibold ${
                        choisie ? "outline-2 outline-offset-2 outline-cuivre" : ""
                      } border-bordure`}
                      style={hex ? { backgroundColor: hex } : undefined}
                    >
                      {!hex && c.slice(0, 1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {contenances.length > 0 && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Contenance</legend>
            <div className="flex flex-wrap gap-2">
              {contenances.map((c) => {
                const choisie = variante?.contenance === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => choisir("contenance", c)}
                    aria-pressed={choisie}
                    className={`rounded-full border px-4 text-sm font-medium ${
                      choisie ? "border-cuivre bg-cuivre text-sur-cuivre" : "border-bordure bg-surface"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {produit.description && <p className="whitespace-pre-line leading-relaxed text-encre-douce">{produit.description}</p>}
      </div>

      <div className="fixed inset-x-0 bottom-24 z-20 px-3">
        <div className="verre mx-auto flex max-w-md gap-2 rounded-full p-1.5">
          <button
            type="button"
            disabled={epuise}
            onClick={() => setAjoute(ajouter())}
            className="flex-1 whitespace-nowrap rounded-full border border-cuivre px-3 font-semibold text-cuivre disabled:opacity-50"
          >
            {ajoute ? "Ajouté ✓" : "Ajouter au panier"}
          </button>
          <button
            type="button"
            disabled={epuise}
            onClick={() => {
              if (ajouter()) {
                suivre("InitiateCheckout", { ...evenementPanier(), num_items: 1 });
                router.push("/panier");
              }
            }}
            className="flex-1 whitespace-nowrap rounded-full bg-cuivre px-3 font-semibold text-sur-cuivre hover:bg-cuivre-fonce disabled:opacity-50"
          >
            Commander
          </button>
        </div>
        <p role="status" className="sr-only">{ajoute ? `${produit.nom} ajouté au panier` : ""}</p>
      </div>
    </article>
  );
}
