import { headers } from "next/headers";

// Adresse IP du visiteur pour la limite de fréquence.
// x-real-ip est posé par l'hébergeur (Vercel) et ne peut pas être imposé par le navigateur ;
// x-forwarded-for vient en repli (son premier élément peut être falsifié).
export async function ipVisiteur(): Promise<string> {
  const entetes = await headers();
  return entetes.get("x-real-ip")?.trim() || entetes.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
}
