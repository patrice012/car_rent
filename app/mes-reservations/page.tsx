"use client";

// Remplace l'écran interne `ecran === "reservations"` (`SOURCE:1169-1194`)
// par une route dédiée. Lit `lireReservations()` (`sessionStorage`,
// `lib/reservations.ts`) au lieu de l'état racine `reservations` de la
// source — même donnée non persistée, seule sa portée change (spec de
// conception : « `/mes-reservations` lit le même état client non persisté
// qu'aujourd'hui »).
//
// Lecture différée au montage (`useEffect`) : `sessionStorage` n'existe pas
// côté serveur et son contenu diffère du rendu serveur initial (toujours
// vide), donc le lire pendant le rendu provoquerait un défaut d'hydratation
// (même raisonnement que `Visuel.tsx`, tâche 8, et la page de confirmation).
import { useEffect, useState } from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";

import Verre from "@/components/ui/Verre";
import Plaque from "@/components/vehicule/Plaque";
import Visuel from "@/components/vehicule/Visuel";
import { dateCourte, nombre } from "@/lib/format";
import { lireReservations } from "@/lib/reservations";
import type { Reservation } from "@/lib/reservations";

import styles from "./page.module.css";

export default function PageMesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de sessionStorage différée au montage pour éviter un défaut d'hydratation (voir le commentaire de tête).
  useEffect(() => { setReservations(lireReservations()); }, []);

  return (
    <section className={`${styles.vue} ${styles["vue--etroite"]}`}>
      <h1 className={`${styles.titre} ${styles["titre--petit"]}`}>Mes réservations</h1>
      {reservations.length === 0 ? (
        <Verre className={styles.vide}>
          <Ticket size={22} />
          <p className={styles.vide__titre}>Rien de réservé pour l&apos;instant</p>
          <p className={styles.vide__texte}>Choisissez un véhicule et vos dates : la réservation apparaîtra ici.</p>
          <Link href="/" className={`${styles.bouton} ${styles["bouton--plein"]}`}>Explorer la flotte</Link>
        </Verre>
      ) : (
        reservations.map((r) => (
          <Verre key={r.ref} className={styles.reservation}>
            <div className={styles.reservation__scene}><Visuel v={r.vehicule} hauteur={64} arrondi={12} /></div>
            <div className={styles.reservation__corps}>
              <h3 className={styles.carte__modele}>{r.vehicule.marque} {r.vehicule.modele}</h3>
              <p className={styles.reservation__dates}>{dateCourte(r.depart)} → {dateCourte(r.retour)} · {r.agence}</p>
              <Plaque texte={r.ref} taille="s" tonalite="sombre" />
            </div>
            <p className={styles.reservation__prix}>{nombre(r.total)}<em>F CFA</em></p>
          </Verre>
        ))
      )}
    </section>
  );
}
