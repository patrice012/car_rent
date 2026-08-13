// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:442-454).
// La classe `plaque__drapeau` appartient à la feuille de la plaque : le drapeau
// n'est dimensionné que par les règles `.plaque--s|m|l .plaque__drapeau`.
import styles from "@/components/vehicule/Plaque.module.css";

export default function DrapeauTogo() {
  return (
    <svg viewBox="0 0 30 20" className={styles.plaque__drapeau} aria-hidden="true">
      <rect width="30" height="20" fill="#006A4E" />
      <rect y="4" width="30" height="4" fill="#FFCE00" />
      <rect y="12" width="30" height="4" fill="#FFCE00" />
      <rect width="12" height="12" fill="#D21034" />
      <polygon fill="#fff"
        points="6,1.8 6.99,4.64 9.99,4.7 7.6,6.52 8.47,9.4 6,7.68 3.53,9.4 4.4,6.52 2,4.7 5.01,4.64" />
    </svg>
  );
}
