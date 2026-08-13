// Nouveau composant : la source n'a pas d'équivalent — l'écran unique ne
// pouvait recevoir un identifiant hors catalogue, `choisi` étant toujours
// dérivé d'un clic sur une carte existante. Ici l'URL est publique et peut
// pointer vers un identifiant retiré ou inventé ; `notFound()` (page.tsx)
// rend cet écran. Réutilise `Verre` et les classes de `page.module.css`
// (même segment de route, même famille visuelle que la fiche véhicule).
import { CarFront } from "lucide-react";
import Link from "next/link";

import Verre from "@/components/ui/Verre";

import styles from "./page.module.css";

export default function VehiculeIntrouvable() {
  return (
    <section className={styles.vue}>
      <Verre className={styles.bloc}>
        <CarFront size={28} />
        <h2 className={styles.bloc__titre}>Ce véhicule n&apos;existe pas</h2>
        <p className={styles.accroche}>
          Il a peut-être été retiré du catalogue, ou le lien n&apos;est plus valide.
        </p>
        <Link href="/" className={`${styles.bouton} ${styles["bouton--plein"]}`}>
          Voir tout le catalogue
        </Link>
      </Verre>
    </section>
  );
}
