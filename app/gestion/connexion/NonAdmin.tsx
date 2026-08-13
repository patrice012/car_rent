"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:1211-1228,
// le cas "connecté mais pas admin"). Fichier hors liste du brief de la
// tâche 15 (même précédent que les `not-found.tsx` ajoutés aux tâches 11/12) :
// nécessaire pour porter le bouton de déconnexion, qui doit rester un
// composant client. Rendu sur `/gestion/connexion` (jamais sur `/gestion`)
// pour éviter la boucle de redirection décrite au brief.
import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";

import { navigateurSupabase } from "@/lib/supabase/client";
import Verre from "@/components/ui/Verre";
import styles from "./connexion.module.css";

export default function NonAdmin({ email }: { email: string }) {
  const router = useRouter();

  const seDeconnecter = async () => {
    const sb = navigateurSupabase();
    await sb.auth.signOut();
    router.refresh();
  };

  return (
    <section className="vue vue--etroite">
      <Verre className={`${styles.bloc} ${styles.avertissement} ${styles["avertissement--securite"]}`}>
        <ShieldAlert size={16} />
        <p>
          Vous êtes connecté en tant que <strong>{email}</strong>, mais cette
          adresse n&apos;est pas celle de l&apos;administrateur. Le serveur refusera toute
          modification du catalogue.
        </p>
      </Verre>
      <div className={styles.factions}>
        <button className={`${styles.bouton} ${styles["bouton--fin"]}`} onClick={seDeconnecter}>
          <LogOut size={15} /> Se déconnecter
        </button>
      </div>
    </section>
  );
}
