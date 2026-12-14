import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export function supabaseConfigure(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

// Client sans cookies pour les lectures publiques (catalogue, contenu) : compatible avec "use cache".
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Supabase n'est pas configuré.");
  return createSupabaseClient(url, anonKey, { auth: { persistSession: false } });
}
