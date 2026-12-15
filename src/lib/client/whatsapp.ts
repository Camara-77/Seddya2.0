"use client";

// WhatsApp s'ouvre dans un onglet à part : la boutique reste ouverte.
// L'onglet doit être créé pendant le clic (sinon le navigateur le bloque), puis reçoit l'adresse
// quand la commande est enregistrée. S'il est bloqué, la confirmation garde le bouton « Ouvrir WhatsApp ».
export function preparerWhatsApp() {
  const onglet = window.open("", "_blank");
  if (onglet) {
    onglet.document.title = "WhatsApp";
    onglet.document.body.textContent = "Ouverture de WhatsApp…";
  }
  return {
    ouvrir(lien: string) {
      if (!onglet || onglet.closed) return;
      onglet.opener = null;
      onglet.location.replace(lien);
    },
    annuler() {
      onglet?.close();
    },
  };
}
