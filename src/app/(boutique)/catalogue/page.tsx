import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PucesCategories } from "@/components/boutique/PucesCategories";
import { GrilleProduits } from "@/components/boutique/CarteProduit";
import { IcAnnuler, IcRecherche } from "@/components/Pictos";
import { listerCategories, listerProduits } from "@/lib/donnees/source";

type Params = Record<string, string | string[] | undefined>;
const texte = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
// Comparaison sans accents ni majuscules (« theiere » trouve « Théière »).
const normaliser = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

async function ListeFiltree({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, categories, produits] = await Promise.all([searchParams, listerCategories(), listerProduits()]);
  const slug = texte(params.categorie) || null;
  const q = texte(params.q).trim().slice(0, 60);
  const termes = normaliser(q).split(/\s+/).filter(Boolean);
  const liste = produits.filter(
    (p) =>
      (!slug || p.categorieSlug === slug) &&
      termes.every((t) => normaliser(`${p.nom} ${p.description}`).includes(t)),
  );
  const categorie = categories.find((c) => c.slug === slug);

  return (
    <>
      <form role="search" action="/catalogue" className="champ-recherche pl-4 pr-1">
        <IcRecherche className="size-5 text-encre" />
        <label htmlFor="recherche" className="sr-only">Rechercher un produit</label>
        <input
          id="recherche"
          name="q"
          type="search"
          defaultValue={q}
          autoFocus={texte(params.recherche) === "1"}
          placeholder="Thermos, bouteille, tasse…"
          enterKeyHint="search"
          maxLength={60}
        />
        {slug && <input type="hidden" name="categorie" value={slug} />}
        <button type="submit" className="anime shrink-0 rounded-full bg-encre px-5 text-sm font-semibold text-sur-cuivre hover:bg-cuivre">
          Chercher
        </button>
      </form>
      <PucesCategories categories={categories} active={slug} />
      <p className="flex flex-wrap items-center gap-2 text-sm text-encre-douce" role="status">
        {liste.length} produit{liste.length > 1 ? "s" : ""}
        {categorie && <> · {categorie.nom}</>}
        {q && (
          <>
            {" "}pour « {q} »
            <Link
              href={slug ? `/catalogue?categorie=${slug}` : "/catalogue"}
              className="inline-flex items-center gap-1 rounded-full px-2 font-medium text-cuivre"
            >
              <IcAnnuler className="size-4" /> Effacer
            </Link>
          </>
        )}
      </p>
      {liste.length > 0 ? (
        <GrilleProduits produits={liste} />
      ) : (
        <div className="neo-leger flex flex-col items-start gap-3 rounded-[22px] p-6">
          <p className="font-medium">{q ? "Aucun produit ne correspond à votre recherche." : "Aucun produit dans cette catégorie pour le moment."}</p>
          <Link href="/catalogue" className="anime flex items-center rounded-full bg-cuivre px-6 font-semibold text-sur-cuivre hover:bg-cuivre-fonce">
            Voir tous les produits
          </Link>
        </div>
      )}
    </>
  );
}

// Une page par rayon (indexable) ; les résultats de recherche ne sont pas indexés.
export async function generateMetadata({ searchParams }: PageProps<"/catalogue">): Promise<Metadata> {
  const [params, categories] = await Promise.all([searchParams, listerCategories()]);
  const categorie = categories.find((c) => c.slug === texte(params.categorie));
  const recherche = Boolean(texte(params.q));
  const titre = categorie ? `${categorie.nom} à Dakar` : "Catalogue";
  const description = categorie
    ? `${categorie.nom} disponibles chez Seddya, livrés à Dakar. Commande sur WhatsApp, par téléphone ou en ligne.`
    : "Tous les produits Seddya : thermos, bouteilles, tasses et articles pour la maison, livrés à Dakar.";
  const canonical = categorie ? `/catalogue?categorie=${categorie.slug}` : "/catalogue";
  return {
    title: titre,
    description,
    alternates: { canonical },
    openGraph: { title: `${titre} · Seddya`, description, url: canonical },
    robots: recherche ? { index: false, follow: true } : undefined,
  };
}

export default function Catalogue({ searchParams }: PageProps<"/catalogue">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 pt-4 md:px-4 md:pt-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Catalogue</h1>
      <Suspense fallback={<p className="text-encre-douce" role="status">Chargement…</p>}>
        <ListeFiltree searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
