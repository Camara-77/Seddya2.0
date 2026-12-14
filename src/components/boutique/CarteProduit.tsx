import Link from "next/link";
import { Photo } from "@/components/Photo";
import type { Produit } from "@/lib/donnees/types";
import { formaterPrix, prixMin } from "@/lib/format";

export function CarteProduit({ produit, prioritaire = false }: { produit: Produit; prioritaire?: boolean }) {
  const image = produit.images[0];
  const prix = prixMin(produit.variantes);
  const plusieursPrix = new Set(produit.variantes.map((v) => v.prixFcfa)).size > 1;
  return (
    <Link href={`/produit/${produit.slug}`} className="group flex flex-col gap-2">
      <div className="relative aspect-square overflow-hidden rounded-seddya bg-fond-doux">
        {image && (
          <Photo src={image.url} alt={image.alt} fill priority={prioritaire} sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
        )}
      </div>
      <div>
        <p className="font-medium leading-snug">{produit.nom}</p>
        <p className="font-semibold text-cuivre">
          {plusieursPrix && <span className="text-sm font-normal text-encre-douce">dès </span>}
          {formaterPrix(prix)}
        </p>
      </div>
    </Link>
  );
}

// Les 2 premières cartes sont visibles sans défiler sur téléphone : chargées en priorité (LCP).
export function GrilleProduits({ produits }: { produits: Produit[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4">
      {produits.map((p, i) => (
        <li key={p.id}>
          <CarteProduit produit={p} prioritaire={i < 2} />
        </li>
      ))}
    </ul>
  );
}
