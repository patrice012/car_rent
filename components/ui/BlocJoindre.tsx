// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:524-538).
// Bandeau court, posé au bas d'une fiche ou d'une confirmation.
import { Clock } from "lucide-react";

import { CONTACT } from "@/lib/constantes";

import Verre from "./Verre";
import Joindre from "./Joindre";
import styles from "./contact.module.css";

export type ProprietesBlocJoindre = {
  titre: string;
  texte: string;
  message: string;
};

export default function BlocJoindre({ titre, texte, message }: ProprietesBlocJoindre) {
  return (
    <Verre className={`${styles.bloc} ${styles["bloc--joindre"]}`}>
      <div className={styles.joindre__mot}>
        <h3 className={styles.bloc__sous}>{titre}</h3>
        <p className={styles.joindre__texte}>{texte}</p>
      </div>
      <Joindre message={message} />
      <p className={styles.joindre__heures}>
        <Clock size={12} /> {CONTACT.horaires}
      </p>
    </Verre>
  );
}
