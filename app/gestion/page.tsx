import { redirect } from "next/navigation";

import { chargerFlotte, ErreurFlotte } from "@/lib/flotte";
import { estAdmin } from "@/lib/supabase/session";
import { serveurSupabase } from "@/lib/supabase/serveur";
import PanneauGestion from "@/components/gestion/PanneauGestion";
import PanneCatalogue from "@/components/catalogue/PanneCatalogue";
import type { Vehicule } from "@/lib/types";

// La garde de la tâche 15 vit ici plutôt que dans `app/gestion/layout.tsx` —
// voir le commentaire de ce fichier pour la boucle de redirection que cela
// évite. Le panneau d'administration lui-même (CRUD véhicules, téléversement
// de photos, `Admin` — SOURCE:1483-1967) est un arbre de composants client
// (`PanneauGestion`), nécessaire pour `router.refresh()` (remplace l'ancien
// `rafraichir`, SOURCE:689-696) ; cette page reste un composant serveur, seule
// capable de poser la garde et de charger la flotte initiale sans aller-retour
// client, même précédent que `app/page.tsx` (tâche 10).
export default async function GestionPage() {
  if (!(await estAdmin())) redirect("/gestion/connexion");

  let flotte: Vehicule[];
  try {
    flotte = await chargerFlotte(await serveurSupabase());
  } catch (e) {
    return <PanneCatalogue message={e instanceof ErreurFlotte ? e.message : "Erreur inattendue."} />;
  }

  return <PanneauGestion flotte={flotte} />;
}
