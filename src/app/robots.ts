import type { MetadataRoute } from "next";
import { urlAbsolue } from "@/lib/site";

// Moteurs de recherche et assistants IA (Google, Bing, ChatGPT, Gemini, Perplexity, Claude…) sont bienvenus,
// sauf sur le back-office, les API et les pages personnelles (panier, favoris).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/panier", "/commander", "/favoris"] }],
    sitemap: urlAbsolue("/sitemap.xml"),
  };
}
