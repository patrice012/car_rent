import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Extrait verbatim du brief de la tâche 15. Les composants serveur ne
// peuvent pas écrire de cookies : sans ce rafraîchissement, la session
// Supabase expire silencieusement et l'administrateur se retrouve
// déconnecté en plein montage.
export async function middleware(requete: NextRequest) {
  const reponse = NextResponse.next({ request: requete });

  const sb = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => requete.cookies.getAll(),
        setAll: (liste: Parameters<SetAllCookies>[0]) => liste.forEach(({ name, value, options }) =>
          reponse.cookies.set(name, value, options)),
      },
    },
  );

  await sb.auth.getUser();
  return reponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
