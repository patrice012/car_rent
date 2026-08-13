"use client";

// Remplace l'écran interne `ecran === "confirmation" && derniere`
// (`SOURCE:1129-1168`) par une route dédiée. La source gardait `derniere`
// dans l'état racine de `Velum` ; ici la référence voyage dans la chaîne de
// requête (posée par `FormulaireReservation` au moment du `router.push`) et
// la réservation correspondante est relue depuis `lib/reservations.ts`
// (`sessionStorage`).
//
// `useSearchParams` exige une frontière `Suspense` ; `lireReservations()`
// dépend de `sessionStorage`, absent du rendu serveur — la lecture est donc
// différée au montage (`useEffect`) plutôt que faite pendant le rendu, pour
// éviter un défaut d'hydratation (même raisonnement que `Visuel.tsx`,
// tâche 8).
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";

import Verre from "@/components/ui/Verre";
import Plaque from "@/components/vehicule/Plaque";
import LogoWhatsApp from "@/components/ui/LogoWhatsApp";
import { lienWhatsApp } from "@/lib/constantes";
import { dateCourte, fcfa } from "@/lib/format";
import { lireReservations } from "@/lib/reservations";
import type { Reservation } from "@/lib/reservations";

import styles from "./page.module.css";

function Confirmation() {
  const params = useSearchParams();
  const ref = params.get("ref");
  const [derniere, setDerniere] = useState<Reservation | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de sessionStorage différée au montage pour éviter un défaut d'hydratation (voir le commentaire de tête).
  useEffect(() => { setDerniere(lireReservations().find((r) => r.ref === ref) ?? null); }, [ref]);

  if (!derniere) return null;

  // Extrait verbatim de SOURCE:747-751 (`motReservation`).
  const motReservation = `Bonjour Velum Togo, au sujet de ma réservation ${derniere.ref}`
    + ` — ${derniere.vehicule.marque} ${derniere.vehicule.modele},`
    + ` du ${dateCourte(derniere.depart)} au ${dateCourte(derniere.retour)} :`;

  return (
    <>
      <div className={styles.succes}>
        <span className={styles.succes__rond}><Check size={26} strokeWidth={3} /></span>
        <h2 className={styles.succes__titre}>C&apos;est réservé</h2>
        <p className={styles.succes__texte}>
          Présentez cette référence au comptoir avec votre permis. Les clés vous attendent le {dateCourte(derniere.depart)} à 08:00.
        </p>
      </div>

      <Verre className={styles.billet}>
        <p className={styles.billet__label}>Référence de réservation</p>
        <Plaque texte={derniere.ref} taille="l" />
        <div className={`${styles.billet__cran} ${styles["billet__cran--g"]}`} />
        <div className={`${styles.billet__cran} ${styles["billet__cran--d"]}`} />
        <div className={styles.billet__perfo} />
        <div className={styles.billet__infos}>
          <div><span>Véhicule</span><strong>{derniere.vehicule.marque} {derniere.vehicule.modele}</strong></div>
          <div><span>Agence</span><strong>{derniere.agence}</strong></div>
          <div><span>Départ</span><strong>{dateCourte(derniere.depart)}</strong></div>
          <div><span>Retour</span><strong>{dateCourte(derniere.retour)}</strong></div>
          <div><span>Durée</span><strong>{derniere.jours} jour{derniere.jours > 1 ? "s" : ""}</strong></div>
          <div><span>Payé</span><strong>{fcfa(derniere.total)}</strong></div>
        </div>
      </Verre>

      <div className={styles.paireBoutons}>
        <Link href="/mes-reservations" className={`${styles.bouton} ${styles["bouton--fin"]}`}>
          Voir mes réservations
        </Link>
        <Link href="/" className={`${styles.bouton} ${styles["bouton--plein"]}`}>
          Réserver un autre véhicule
        </Link>
      </div>

      <p className={styles.mention}>
        <a href={lienWhatsApp(motReservation)} target="_blank" rel="noopener noreferrer">
          <LogoWhatsApp taille={13} /> Un changement, un retard ? Écrivez-nous sur WhatsApp.
        </a>
      </p>
    </>
  );
}

export default function PageConfirmation() {
  return (
    <section className={`${styles.vue} ${styles["vue--etroite"]}`}>
      <Suspense fallback={null}>
        <Confirmation />
      </Suspense>
    </section>
  );
}
