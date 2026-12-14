import Link from "next/link";

// Squelette : le logo et les libellés viendront de site_content (étape suivante).
export function EnTeteBoutique() {
  return (
    <header className="border-b border-bordure">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex items-center font-semibold text-cuivre">
          Seddya
        </Link>
        <Link href="/catalogue" className="flex items-center px-3">Catalogue</Link>
        <Link href="/favoris" className="flex items-center px-3">Favoris</Link>
        <Link href="/panier" className="flex items-center px-3">Panier</Link>
      </nav>
    </header>
  );
}
