// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:455-470).
import DrapeauTogo from "@/components/ui/DrapeauTogo";

import styles from "./Plaque.module.css";

export type TaillePlaque = "s" | "m" | "l";
export type TonalitePlaque = "claire" | "sombre";

export type ProprietesPlaque = {
  texte?: string;
  taille?: TaillePlaque;
  tonalite?: TonalitePlaque;
};

export default function Plaque({ texte, taille = "m", tonalite = "claire" }: ProprietesPlaque) {
  // `plaque--claire` n'a aucune règle dans la source : le module CSS n'exporte
  // donc pas ce nom. Le repli sur la chaîne vide évite d'écrire « undefined »
  // dans l'attribut `class` ; aucune règle CSS n'est ajoutée pour autant.
  return (
    <span className={`${styles.plaque} ${styles[`plaque--${taille}`]} ${styles[`plaque--${tonalite}`] ?? ""}`}>
      <span className={styles.plaque__bande}>
        <DrapeauTogo />
        <span className={styles.plaque__pays}>TG</span>
      </span>
      <span className={styles.plaque__num}>{texte || "————"}</span>
    </span>
  );
}
