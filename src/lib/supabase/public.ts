import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { lireEnvSupabase, supabaseEnv } from "./env";

export function supabaseConfigure(): boolean {
  return lireEnvSupabase() !== null;
}

// Client sans cookies pour les lectures publiques (catalogue, contenu) : compatible avec "use cache".
export function createPublicClient() {
  const { url, anonKey } = supabaseEnv();
  return createSupabaseClient(url, anonKey, { auth: { persistSession: false } });
}
