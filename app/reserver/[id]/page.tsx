// Route de réservation : remplace les écrans internes `ecran === "vehicule"`
// (choix des dates/options, `SOURCE:966-1007`) et `ecran === "paiement"`
// (récapitulatif + moyen de paiement, `SOURCE:1038-1116`) par une page
// serveur adressable, conformément à la carte écran → route de la spec de
// conception (`paiement` → `/reserver/[id]`). La tâche 11 a réduit la fiche
// véhicule (`/vehicule/[id]`) à un simple lien vers cette route.
//
// `serveurSupabase`, pas `statiqueSupabase` : cette route n'est pas
// pré-rendue statiquement (pas de `generateStaticParams`), elle tourne donc
// toujours dans le contexte d'une vraie requête où les cookies sont
// disponibles — le piège rencontré à la tâche 11 ne s'applique pas ici.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { chargerFlotte, ErreurFlotte } from "@/lib/flotte";
import { serveurSupabase } from "@/lib/supabase/serveur";

import FormulaireReservation from "./FormulaireReservation";
import styles from "./page.module.css";

type ProprietesRoute = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Réserver — Velum Togo" };

export default async function PageReserver({ params }: ProprietesRoute) {
  const { id } = await params;

  let vehicule;
  try {
    const flotte = await chargerFlotte(await serveurSupabase());
    vehicule = flotte.find((v) => v.id === Number(id)) ?? null;
  } catch (e) {
    if (!(e instanceof ErreurFlotte)) throw e;
    vehicule = null;
  }
  if (!vehicule) notFound();

  return (
    <section className={`${styles.vue} ${styles["vue--etroite"]}`}>
      <Link href={`/vehicule/${vehicule.id}`} className={styles.retour}>
        <ChevronLeft size={16} /> Modifier la location
      </Link>

      <FormulaireReservation vehicule={vehicule} />
    </section>
  );
}
