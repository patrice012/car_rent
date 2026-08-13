import { redirect } from "next/navigation";

import { serveurSupabase } from "@/lib/supabase/serveur";
import { estAdmin } from "@/lib/supabase/session";
import Connexion from "./Connexion";
import NonAdmin from "./NonAdmin";

// Cette route reste volontairement HORS de la garde d'`app/gestion/layout.tsx`
// (voir le commentaire de ce fichier) : elle doit rester atteignable par un
// visiteur déconnecté, sinon la garde renverrait ici même en boucle. Elle
// distingue donc elle-même les trois états possibles, comme le demande le
// brief de la tâche 15 pour le cas "connecté mais pas admin" (SOURCE:1211-1228).
export default async function ConnexionPage() {
  if (await estAdmin()) redirect("/gestion");

  const sb = await serveurSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (user) return <NonAdmin email={user.email ?? ""} />;

  return <Connexion />;
}
