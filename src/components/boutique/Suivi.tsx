"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { capturerUtm, initialiserPixel, suivre } from "@/lib/client/meta";
import { initialiserGoogle, pageVueGoogle } from "@/lib/client/google";

// Capture la provenance (utm) et, si un ID Pixel ou Google est réglé dans le back-office, envoie les pages vues.
export function Suivi({ pixelId, gaId }: { pixelId: string; gaId: string }) {
  const chemin = usePathname();
  const precedent = useRef<string | null>(null);
  const precedentGoogle = useRef<string | null>(null);

  useEffect(() => {
    capturerUtm();
  }, [chemin]);

  useEffect(() => {
    if (!pixelId || precedent.current === chemin) return;
    precedent.current = chemin;
    initialiserPixel(pixelId);
    suivre("PageView");
  }, [pixelId, chemin]);

  useEffect(() => {
    if (!gaId || precedentGoogle.current === chemin) return;
    precedentGoogle.current = chemin;
    initialiserGoogle(gaId);
    pageVueGoogle(chemin);
  }, [gaId, chemin]);

  return null;
}
