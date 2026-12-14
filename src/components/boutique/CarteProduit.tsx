import Link from "next/link";
import { Photo } from "@/components/Photo";
import type { Produit } from "@/lib/donnees/types";
import { formaterPrix, prixMin } from "@/lib/format";
import { AjoutRapide } from "./AjoutRapide";

export function CarteProduit({ produit, prioritaire = false, badgePopulaire = true }: { produit: Produit; prioritaire?: boolean; badgePopulaire?: boolean }) {
  const image = produit.images[0];
  const enStock = produit.variantes.filter((v) => v.stock > 0);
  const epuise = enStock.length === 0;
  const prix = prixMin(enStock.length ? enStock : produit.variantes);
  const plusieursPrix = new Set(produit.variantes.map((v) => v.prixFcfa)).size > 1;
  // Ajout direct seulement s'il n'y a rien à choisir (une seule variante, en stock).
  const varianteUnique = produit.variantes.length === 1 && !epuise ? produit.variantes[0] : null;
  const lien = `/produit/${produit.slug}`;

  return (
    <article className="neo-leger anime group relative flex h-full flex-col rounded-[22px] p-2 hover:-translate-y-0.5">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-fond-doux">
        {image && (
          <Photo
            src={image.url}
            alt={image.alt}
            fill
            priority={prioritaire}
            sizes="(min-width: 1024px) 270px, (min-width: 768px) 30vw, 50vw"
            className={`anime object-cover group-hover:scale-[1.03] ${epuise ? "opacity-60 grayscale" : ""}`}
          />
        )}
        {(epuise || (badgePopulaire && produit.misEnAvant)) && (
          <span
            className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              epuise ? "bg-encre/85 text-sur-cuivre" : "verre text-cuivre"
            }`}
          >
            {epuise ? "Épuisé" : "Populaire"}
          </span>
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-2 px-1.5 pb-1 pt-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug md:text-base">
            {/* Lien étiré : toute la carte est cliquable, le bouton d'ajout reste au-dessus. */}
            <Link href={lien} className="before:absolute before:inset-0 before:rounded-[22px] [min-height:auto] focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:outline-cuivre">
              {produit.nom}
            </Link>
          </h3>
          <p className="text-base font-semibold text-encre md:text-lg">
            {plusieursPrix && <span className="text-xs font-normal text-encre-douce">dès </span>}
            {formaterPrix(prix)}
          </p>
        </div>
        {!epuise && (
          <AjoutRapide
            produit={{ slug: produit.slug, nom: produit.nom, image: image?.url ?? null }}
            variante={varianteUnique}
            lien={lien}
          />
        )}
      </div>
    </article>
  );
}

// Les 2 premières cartes sont visibles sans défiler sur téléphone : chargées en priorité (LCP).
// badgePopulaire=false dans la section « Populaires » (le badge y serait redondant).
export function GrilleProduits({ produits, prioritaires = 2, badgePopulaire = true }: { produits: Produit[]; prioritaires?: number; badgePopulaire?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {produits.map((p, i) => (
        <li key={p.id}>
          <CarteProduit produit={p} prioritaire={i < prioritaires} badgePopulaire={badgePopulaire} />
        </li>
      ))}
    </ul>
  );
}
