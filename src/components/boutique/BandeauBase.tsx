import { etatBase } from "@/lib/donnees/source";

// Bandeau discret quand Supabase est configuré mais que la base ne répond pas encore.
export async function BandeauBase() {
  if ((await etatBase()) !== "indisponible") return null;
  return (
    <p role="status" className="bg-fond-doux px-4 py-2 text-center text-sm text-encre-douce">
      Base pas encore prête : produits de démonstration affichés.
    </p>
  );
}
