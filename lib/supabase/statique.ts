import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase sans cookies ni session, utilisable en dehors d'une
 * requête HTTP : `generateStaticParams` et le rendu statique qui en découle
 * (`next build`) s'exécutent avant toute requête. `serveurSupabase` (qui
 * lit les cookies via `next/headers`) y lève « cookies was called outside a
 * request scope » — vérifié en pratique en construisant la route détail
 * véhicule (tâche 11).
 *
 * Réservé aux lectures publiques : la politique RLS de la tâche 4 accorde
 * `select` sur `vehicules` au rôle anonyme, donc aucune session n'est
 * nécessaire ici. Ne jamais s'en servir pour une route qui dépend d'un
 * utilisateur connecté (l'espace `/gestion`, tâche 15) — `serveurSupabase`
 * reste la bonne voie pour cela.
 */
export function statiqueSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
