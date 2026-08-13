import { serveurSupabase } from "@/lib/supabase/serveur";

// La source dérivait `admin` en comparant l'email de session à une constante
// côté client (SOURCE:650-651). Cette comparaison a désormais lieu dans la
// base, via la RPC `est_admin()` posée par la tâche 4.
/**
 * Le seul juge reste le serveur. Cette fonction n'ouvre aucun droit :
 * elle décide seulement d'afficher ou non l'interface de gestion.
 * Même forcée à true, elle n'obtiendrait aucune écriture — la base
 * refuserait, car les règles RLS interrogent la table admins.
 */
export async function estAdmin(): Promise<boolean> {
  const sb = await serveurSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { data } = await sb.rpc("est_admin");
  return data === true;
}
