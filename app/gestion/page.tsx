import { redirect } from "next/navigation";

import { estAdmin } from "@/lib/supabase/session";

// La garde de la tâche 15 vit ici plutôt que dans `app/gestion/layout.tsx` —
// voir le commentaire de ce fichier pour la boucle de redirection que cela
// évite. Le contenu réel du panneau d'administration (CRUD véhicules,
// téléversement de photos) est posé par la tâche 16, qui modifie ce fichier
// (`SOURCE:1483-1967`, `Admin`) ; en attendant, cette page ne fait que
// confirmer que l'accès est bien réservé aux administrateurs.
export default async function GestionPage() {
  if (!(await estAdmin())) redirect("/gestion/connexion");

  return (
    <section className="vue vue--etroite">
      <h1>Espace gestion</h1>
      <p>Le tableau de bord (véhicules, photos) arrive à la tâche suivante.</p>
    </section>
  );
}
