import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { supabaseEnv } from "./env";

export async function createClient() {
  // cookies() d'abord : la page reste dynamique et l'env n'est lu qu'à la requête.
  const cookieStore = await cookies();
  // Le client Supabase lit l'heure (expiration de session) : rendu à la requête, pas au prérendu.
  await io();
  const { url, anonKey } = supabaseEnv();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Appelé depuis un Server Component : le proxy rafraîchit la session.
        }
      },
    },
  });
}
