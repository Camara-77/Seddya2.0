"use client";

import { useEffect } from "react";

type Connexion = { saveData?: boolean; effectiveType?: string };

// Active le mode allégé (html.lite) sur connexion lente ou économie de données.
export function MarqueurLite() {
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: Connexion }).connection;
    if (c && (c.saveData || ["slow-2g", "2g", "3g"].includes(c.effectiveType ?? ""))) {
      document.documentElement.classList.add("lite");
    }
  }, []);
  return null;
}
