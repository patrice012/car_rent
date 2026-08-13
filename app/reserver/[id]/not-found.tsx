// Nouveau composant, même raisonnement que `app/vehicule/[id]/not-found.tsx`
// (tâche 11) : la source n'a pas d'équivalent (l'écran interne ne pouvait
// recevoir un identifiant hors catalogue), mais l'URL de cette route est
// publique et peut pointer vers un véhicule retiré ou inventé.
import { CarFront } from "lucide-react";
import Link from "next/link";

import Verre from "@/components/ui/Verre";

import styles from "./page.module.css";

export default function VehiculeIntrouvable() {
  return (
    <section className={`${styles.vue} ${styles["vue--etroite"]}`}>
      <Verre className={styles.bloc}>
        <CarFront size={28} />
        <h2 className={styles.bloc__titre}>Ce véhicule n&apos;existe pas</h2>
        <p className={styles.mention}>
          Il a peut-être été retiré du catalogue, ou le lien n&apos;est plus valide.
        </p>
        <Link href="/" className={`${styles.bouton} ${styles["bouton--plein"]}`}>
          Voir tout le catalogue
        </Link>
      </Verre>
    </section>
  );
}
