"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IcCoche, IcLivraison, IcPanierAjout, IcRetour, IcTelephone } from "@/components/Pictos";
import { ajouterAuPanier, choisirAchatDirect } from "@/lib/client/panier";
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

  const ligne = (v: Variante) => ({
    variantId: v.id,
    produitSlug: produit.slug,
    nom: produit.nom,
    libelle: libelleVariante(v),
    prixFcfa: v.prixFcfa,
    image: produit.images[0]?.url ?? null,
  });

  function ajouter() {
    if (!variante || epuise) return false;
    ajouterAuPanier(ligne(variante));
    suivre("AddToCart", evenementPanier());
    return true;
  }

  // Achat direct de cet article : le panier en cours n'est pas modifié.
  function commander() {
    if (!variante || epuise) return;
    choisirAchatDirect(ligne(variante));
    router.push("/commander");
  }

  return (
    <article className="mx-auto w-full max-w-6xl px-3 pt-3 md:grid md:grid-cols-2 md:items-start md:gap-12 md:px-4 md:pt-8">
      <div className="relative overflow-hidden rounded-[28px] md:sticky md:top-24">
        <Galerie images={produit.images} nom={produit.nom} />
        <div className="absolute inset-x-0 top-0 flex justify-between p-3">
          <Link href="/catalogue" aria-label="Retour au catalogue" className="verre anime flex size-11 items-center justify-center rounded-full hover:bg-surface">
            <IcRetour className="size-[22px]" />
          </Link>
          <BoutonFavori slug={produit.slug} nom={produit.nom} />
        </div>
      </div>

      <div className="flex flex-col gap-6 pt-6 pb-44 md:pt-2 md:pb-0">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight md:text-4xl">{produit.nom}</h1>
          <div className="flex flex-wrap items-center gap-3">
            {variante && <p className="text-2xl font-semibold text-cuivre md:text-3xl">{formaterPrix(variante.prixFcfa)}</p>}
            <p
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                epuise ? "bg-gris-doux text-encre-douce" : "bg-vert-doux text-vert"
              }`}
            >
              <span aria-hidden="true" className={`size-2 rounded-full ${epuise ? "bg-gris" : "bg-vert"}`} />
              {epuise ? "Momentanément indisponible" : "Disponible"}
            </p>
          </div>
        </div>

        {couleurs.length > 0 && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Couleur : <span className="text-encre-douce">{variante?.couleur}</span>
            </legend>
            <div className="flex flex-wrap gap-1.5">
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
                    className={`anime flex size-12 items-center justify-center rounded-full ${choisie ? "neo-creux" : "neo-leger"}`}
                  >
                    <span
                      className={`flex size-8 items-center justify-center rounded-full border border-encre/10 text-xs font-semibold ${
                        choisie ? "outline-2 outline-offset-2 outline-cuivre" : ""
                      }`}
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
            <div className="flex flex-wrap gap-2.5">
              {contenances.map((c) => {
                const choisie = variante?.contenance === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => choisir("contenance", c)}
                    aria-pressed={choisie}
                    className={`anime rounded-full px-5 text-sm font-semibold ${choisie ? "bg-cuivre text-sur-cuivre" : "neo-leger hover:text-cuivre"}`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Actions : barre flottante en verre au-dessus de la barre du bas (téléphone), en ligne sur ordinateur. */}
        <div className="fixed inset-x-0 bottom-[5.5rem] z-20 px-3 md:static md:px-0">
          <div className="verre-flottant mx-auto flex max-w-md gap-2 rounded-full p-1.5 md:max-w-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
            <button
              type="button"
              disabled={epuise}
              onClick={() => setAjoute(ajouter())}
              className={`anime flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 font-semibold active:scale-[0.98] disabled:opacity-50 md:min-h-14 ${
                ajoute ? "bg-vert text-sur-cuivre" : "border border-encre/80 bg-surface/60 text-encre hover:bg-surface"
              }`}
            >
              {ajoute ? <IcCoche className="size-5" /> : <IcPanierAjout className="size-5" />}
              {ajoute ? "Ajouté" : "Ajouter"}
            </button>
            <button
              type="button"
              disabled={epuise}
              onClick={commander}
              className="anime flex-1 whitespace-nowrap rounded-full bg-cuivre px-3 font-semibold text-sur-cuivre hover:bg-cuivre-fonce active:scale-[0.98] disabled:opacity-50 md:min-h-14"
            >
              Commander
            </button>
          </div>
          <p role="status" className="sr-only">{ajoute ? `${produit.nom} ajouté au panier` : ""}</p>
        </div>

        <ul className="grid gap-2 text-sm">
          <li className="neo-leger flex items-center gap-3 rounded-2xl p-3">
            <IcLivraison className="size-5 text-cuivre" /> Livraison à Dakar, convenue avec vous
          </li>
          <li className="neo-leger flex items-center gap-3 rounded-2xl p-3">
            <IcTelephone className="size-5 text-cuivre" /> Commande sur WhatsApp, par téléphone ou en ligne
          </li>
        </ul>

        {produit.description && (
          <section aria-labelledby="titre-description" className="flex flex-col gap-2">
            <h2 id="titre-description" className="text-lg font-semibold">Description</h2>
            <p className="whitespace-pre-line leading-relaxed text-encre-douce">{produit.description}</p>
          </section>
        )}
      </div>
    </article>
  );
}
