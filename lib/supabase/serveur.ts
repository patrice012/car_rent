import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function serveurSupabase() {
  const magasin = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => magasin.getAll(),
        setAll: (liste: Parameters<SetAllCookies>[0]) => {
          /* Les composants serveur ne peuvent pas écrire de cookies ;
             le middleware rafraîchit la session. Ignorer est correct. */
          try {
            liste.forEach(({ name, value, options }) => magasin.set(name, value, options));
          } catch { /* appelé depuis un composant serveur */ }
        },
      },
    },
  );
}
