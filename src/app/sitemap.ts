import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { listerCategories, listerProduits } from "@/lib/donnees/source";
import { urlAbsolue } from "@/lib/site";

// Plan du site pour Google : pages, rayons et produits visibles (mis à jour à chaque publication).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const [produits, categories] = await Promise.all([listerProduits(), listerCategories()]);
  return [
    { url: urlAbsolue("/"), changeFrequency: "daily", priority: 1 },
    { url: urlAbsolue("/catalogue"), changeFrequency: "daily", priority: 0.9 },
    ...categories.map((c) => ({ url: urlAbsolue(`/catalogue?categorie=${c.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...produits.map((p) => ({
      url: urlAbsolue(`/produit/${p.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: p.images.slice(0, 4).map((i) => urlAbsolue(i.url)),
    })),
    { url: urlAbsolue("/a-propos"), changeFrequency: "monthly", priority: 0.5 },
    { url: urlAbsolue("/faq"), changeFrequency: "monthly", priority: 0.5 },
    { url: urlAbsolue("/mentions-legales"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
