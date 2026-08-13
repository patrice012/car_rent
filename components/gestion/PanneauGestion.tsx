"use client";

// Fichier hors liste du brief de la tâche 16, même précédent que
// `NonAdmin.tsx` (tâche 15) ou les `not-found.tsx` (tâches 11/12) : nécessaire
// pour porter l'état de bascule liste/formulaire de l'ancien `Admin`
// (`brouillon` de SOURCE:1483-1967), qui n'a plus d'endroit où vivre depuis
// que `app/gestion/page.tsx` est un composant serveur (garde `estAdmin()`,
// tâche 15) et que `ListeGestion`/`FormulaireVehicule` sont deux composants
// client frères sans état partagé. Porte aussi l'en-tête de l'écran liste
// (titre, compte, déconnexion, bouton Ajouter — SOURCE:1853-1875), qui
// n'appartient pas à « la liste avec actions modifier et supprimer » telle
// que décrite par le brief pour `ListeGestion`.
import { useState } from "react";
import { AlertTriangle, Car, LogOut, Plus, Shield } from "lucide-react";
import { useRouter } from "next/navigation";

import { photosDe } from "@/lib/domaine";
import { navigateurSupabase } from "@/lib/supabase/client";
import type { Vehicule } from "@/lib/types";
import Verre from "@/components/ui/Verre";

import FormulaireVehicule, { VIDE_MODELE, type Brouillon } from "./FormulaireVehicule";
import ListeGestion from "./ListeGestion";
import styles from "./gestion.module.css";

export type ProprietesPanneauGestion = { flotte: Vehicule[] };

export default function PanneauGestion({ flotte }: ProprietesPanneauGestion) {
  const router = useRouter();
  const [brouillon, setBrouillon] = useState<Brouillon | null>(null);
  const [alerte, setAlerte] = useState("");

  const fermerFormulaire = () => { setBrouillon(null); setAlerte(""); };

  const seDeconnecter = async () => {
    await navigateurSupabase().auth.signOut();
    router.push("/gestion/connexion");
    router.refresh();
  };

  /* Même garde que la source (fonction `refus`, dans `Admin`) : la
     suppression passe par la base, qui refuse tout ce qui ne vient pas de
     l'administrateur. */
  const supprimer = async (id: number) => {
    const { error } = await navigateurSupabase().from("vehicules").delete().eq("id", id);
    if (error) {
      const m = String(error.message || "");
      setAlerte(/row-level security|policy|permission|not authorized/i.test(m)
        ? "Le serveur a refusé cette suppression : votre compte n'est pas celui de l'administrateur."
        : m || "La suppression a échoué.");
      return;
    }
    router.refresh();
  };

  if (brouillon) {
    return <FormulaireVehicule vehicule={brouillon} onEnregistre={fermerFormulaire} />;
  }

  return (
    <section className="vue">
      <div className={styles.atete}>
        <div>
          <h1 className="titre titre--petit">Gestion de la flotte</h1>
          <p className={styles.compte}>
            <Car size={12} /> {flotte.length} véhicule{flotte.length > 1 ? "s" : ""} au catalogue
          </p>
        </div>
        <div className={styles.fboutons}>
          <button type="button" className={`${styles.bouton} ${styles["bouton--fin"]}`} onClick={seDeconnecter}>
            <LogOut size={15} /> Se déconnecter
          </button>
          <button type="button" className={`${styles.bouton} ${styles["bouton--plein"]}`} onClick={() => setBrouillon({ ...VIDE_MODELE })}>
            <Plus size={15} /> Ajouter
          </button>
        </div>
      </div>

      <Verre className={`${styles.bloc} ${styles.avertissement} ${styles["avertissement--ok"]}`}>
        <Shield size={16} />
        <p>
          <strong>Écriture réservée à l&apos;administrateur.</strong> La règle est posée sur le
          serveur, pas dans cette page : une requête venant d&apos;un autre compte — ou d&apos;aucun —
          est rejetée par la base, même si l&apos;interface a été trafiquée. Vos modifications sont
          permanentes et visibles par tous les visiteurs.
        </p>
      </Verre>

      {alerte && (
        <Verre className={`${styles.bloc} ${styles.avertissement}`}>
          <AlertTriangle size={16} />
          <p>{alerte}</p>
        </Verre>
      )}

      <ListeGestion
        flotte={flotte}
        onModifier={(v) => { setBrouillon({ ...v, photos: photosDe(v) }); setAlerte(""); }}
        onSupprimer={supprimer}
      />
    </section>
  );
}
