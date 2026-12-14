"use client";

// Pixel Meta chargé en différé : la file d'attente (fbq) est créée tout de suite, sans réseau,
// et le script de Meta n'est téléchargé qu'après la première interaction ou un moment d'inactivité.

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const SCRIPT = "https://connect.facebook.net/en_US/fbevents.js";
let initialise = false;

export function initialiserPixel(pixelId: string) {
  if (initialise || typeof window === "undefined" || !/^\d{5,20}$/.test(pixelId)) return;
  initialise = true;

  if (!window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
  }
  window.fbq("init", pixelId);

  let charge = false;
  const evenements = ["pointerdown", "keydown", "touchstart", "scroll"] as const;
  const charger = () => {
    if (charge) return;
    charge = true;
    evenements.forEach((e) => window.removeEventListener(e, charger));
    const s = document.createElement("script");
    s.async = true;
    s.src = SCRIPT;
    document.head.appendChild(s);
  };
  evenements.forEach((e) => window.addEventListener(e, charger, { once: true, passive: true }));
  const inactif = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1));
  window.setTimeout(() => inactif(charger), 4000);
}

export type EvenementMeta = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Contact" | "Lead";

export function suivre(evenement: EvenementMeta, params?: Record<string, unknown>) {
  window.fbq?.("track", evenement, params);
}

// ---- Provenance publicitaire (utm), gardée 30 jours ----

const CLE_UTM = "seddya:utm";
const DUREE_MS = 30 * 24 * 60 * 60 * 1000;
const propre = (v: string | null) => (v ?? "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40);

export function capturerUtm() {
  try {
    const p = new URLSearchParams(window.location.search);
    const source = propre(p.get("utm_source"));
    if (!source) return;
    const valeur = [source, propre(p.get("utm_medium")), propre(p.get("utm_campaign"))].filter(Boolean).join("/");
    window.localStorage.setItem(CLE_UTM, JSON.stringify({ valeur, t: Date.now() }));
  } catch {
    // Stockage indisponible : on ignore.
  }
}

export function lireUtm(): string | undefined {
  try {
    const brut = window.localStorage.getItem(CLE_UTM);
    if (!brut) return undefined;
    const { valeur, t } = JSON.parse(brut) as { valeur: string; t: number };
    return Date.now() - t < DUREE_MS ? valeur : undefined;
  } catch {
    return undefined;
  }
}
