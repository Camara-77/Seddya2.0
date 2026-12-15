"use client";

// Google Analytics 4 / Google Ads (identifiant G-… ou AW-… réglé dans le back-office), chargé en différé
// comme le Pixel Meta : la file « dataLayer » est prête tout de suite, le script arrive après la première
// interaction ou un moment d'inactivité. Les pages vues sont envoyées à chaque changement de page.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialise = false;

export function initialiserGoogle(id: string) {
  if (initialise || typeof window === "undefined" || !/^(G|AW)-[A-Z0-9]{4,20}$/.test(id)) return;
  initialise = true;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag attend l'objet « arguments » tel quel.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { send_page_view: false });

  let charge = false;
  const evenements = ["pointerdown", "keydown", "touchstart", "scroll"] as const;
  const charger = () => {
    if (charge) return;
    charge = true;
    evenements.forEach((e) => window.removeEventListener(e, charger));
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  };
  evenements.forEach((e) => window.addEventListener(e, charger, { once: true, passive: true }));
  const inactif = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1));
  window.setTimeout(() => inactif(charger), 4000);
}

export function pageVueGoogle(chemin: string) {
  window.gtag?.("event", "page_view", { page_path: chemin, page_location: window.location.href, page_title: document.title });
}
