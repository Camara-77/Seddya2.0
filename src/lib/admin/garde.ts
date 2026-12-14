import { createClient } from "@/lib/supabase/server";
import { supabaseConfigure } from "@/lib/supabase/public";

export class ErreurAdmin extends Error {}

// Toute écriture du back-office passe par ici : session valide + is_admin() vrai.
export async function clientAdmin() {
  if (!supabaseConfigure()) throw new ErreurAdmin("Supabase n’est pas encore configuré.");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new ErreurAdmin("Session expirée : reconnectez-vous.");
  const { data, error } = await supabase.rpc("is_admin");
  if (error || data !== true) throw new ErreurAdmin("Ce compte n’a pas les droits d’administration.");
  return supabase;
}

export type ClientAdmin = Awaited<ReturnType<typeof clientAdmin>>;
