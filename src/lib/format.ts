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

// 221773852651 → « 77 385 26 51 » (affichage) ; numéro international pour tel: et wa.me.
export function formaterTelephone(numero: string): string {
  const n = numero.replace(/\D/g, "").replace(/^221(?=\d{9}$)/, "");
  return n.length === 9 ? `${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}` : numero;
}

export function telephoneInternational(numero: string): string {
  const n = numero.replace(/\D/g, "");
  return n.length === 9 ? `221${n}` : n;
}
