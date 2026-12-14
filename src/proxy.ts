import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { lireEnvSupabase } from "@/lib/supabase/env";

const LOGIN_PATH = "/admin/connexion";

// Protège /admin : rafraîchit la session Supabase et renvoie vers la connexion
// si personne n'est connecté. Le droit admin est vérifié côté serveur
// (table admins) dans app/admin/(protege)/layout.tsx et par la RLS.
export async function proxy(request: NextRequest) {
  const env = lireEnvSupabase();
  const isLogin = request.nextUrl.pathname.startsWith(LOGIN_PATH);

  if (!env) {
    return isLogin
      ? NextResponse.next()
      : NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLogin) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
