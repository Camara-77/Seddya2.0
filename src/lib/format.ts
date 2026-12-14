const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

export function formaterPrix(fcfa: number): string {
  return `${nombre.format(fcfa)} F`;
}

export function prixMin(variantes: { prixFcfa: number }[]): number {
  return variantes.length ? Math.min(...variantes.map((v) => v.prixFcfa)) : 0;
}

export function libelleVariante(v: { couleur: string | null; contenance: string | null }): string {
  return [v.couleur, v.contenance].filter(Boolean).join(" · ");
}
