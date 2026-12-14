// Clé publique Supabase : nouveau format « publishable » (sb_publishable_…),
// avec repli sur l'ancienne clé « anon ». Accès littéraux à process.env pour
// que Next.js les intègre côté navigateur.
export function lireEnvSupabase(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}

export function supabaseEnv(): { url: string; anonKey: string } {
  const env = lireEnvSupabase();
  if (!env) {
    throw new Error(
      "Variables Supabase manquantes : renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY dans .env.local",
    );
  }
  return env;
}
