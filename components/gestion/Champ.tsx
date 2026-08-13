// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:1473-1482).
import type { ReactNode } from "react";

import styles from "./gestion.module.css";

export type ProprietesChamp = {
  label: string;
  aide?: string;
  large?: boolean;
  children?: ReactNode;
};

export default function Champ({ label, aide, children, large }: ProprietesChamp) {
  return (
    <label className={`${styles.fchamp} ${large ? styles["fchamp--large"] : ""}`}>
      <span className={styles.fchamp__label}>{label}</span>
      {children}
      {aide && <span className={styles.fchamp__aide}>{aide}</span>}
    </label>
  );
}
