"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { capturerUtm, initialiserPixel, suivre } from "@/lib/client/meta";

// Capture la provenance (utm) et, si un ID Pixel est réglé dans le back-office, envoie PageView.
export function Suivi({ pixelId }: { pixelId: string }) {
  const chemin = usePathname();
  const precedent = useRef<string | null>(null);

  useEffect(() => {
    capturerUtm();
  }, [chemin]);

  useEffect(() => {
    if (!pixelId || precedent.current === chemin) return;
    precedent.current = chemin;
    initialiserPixel(pixelId);
    suivre("PageView");
  }, [pixelId, chemin]);

  return null;
}
