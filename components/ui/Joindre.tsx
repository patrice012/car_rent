// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:508-522).
// Le message est pré-écrit pour que le client n'ait qu'à appuyer sur
// « envoyer » : il arrive avec le véhicule et les dates déjà dedans, au lieu
// d'un « bonjour » auquel il faut répondre par trois questions.
import { Phone } from "lucide-react";

import { lienAppel, lienWhatsApp } from "@/lib/constantes";

import LogoWhatsApp from "./LogoWhatsApp";
import styles from "./contact.module.css";

export type ProprietesJoindre = {
  message: string;
  large?: boolean;
};

export default function Joindre({ message, large = false }: ProprietesJoindre) {
  return (
    <div className={`${styles.joindre} ${large ? styles["joindre--large"] : ""}`}>
      <a
        className={`${styles.bouton} ${styles["bouton--whatsapp"]}`}
        href={lienWhatsApp(message)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <LogoWhatsApp taille={16} /> Écrire sur WhatsApp
      </a>
      <a className={`${styles.bouton} ${styles["bouton--appel"]}`} href={lienAppel()}>
        <Phone size={15} /> Appeler
      </a>
    </div>
  );
}
