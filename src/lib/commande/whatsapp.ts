export function chiffres(numero: string): string {
  return numero.replace(/\D/g, "");
}

// Sans numéro configuré, wa.me laisse le client choisir le contact.
export function lienWhatsApp(numero: string, message: string): string {
  const n = chiffres(numero);
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}
