"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:324-344).
// La directive client est nécessaire : `casse` retombe sur la silhouette
// lorsque l'image ne se charge pas.
import { useEffect, useState } from "react";

import Silhouette from "@/components/vehicule/Silhouette";
import { photosDe } from "@/lib/domaine";
import type { Vehicule } from "@/lib/types";

import styles from "./Visuel.module.css";

export type ProprietesVisuel = {
  v: Vehicule;
  hauteur?: number;
  arrondi?: number;
  entier?: boolean;
};

/**
 * Photo de couverture si elle existe et se charge, sinon silhouette.
 * « entier » montre l'image complète, quelles que soient ses proportions ;
 * sans lui, l'image remplit le cadre et déborde sur les côtés.
 */
export default function Visuel({ v, hauteur = 132, arrondi = 16, entier = false }: ProprietesVisuel) {
  const [casse, setCasse] = useState(false);
  const couverture = photosDe(v)[0] || "";
  // Extraction verbatim : l'effet remet `casse` à faux à chaque changement de
  // couverture. Le réécrire changerait le comportement, ce que l'extraction
  // interdit ; la règle est donc désactivée ici et non contournée.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setCasse(false); }, [couverture]);

  if (couverture && !casse) {
    return (
      <div className={`${styles.visuel} ${entier ? styles["visuel--entier"] : ""}`}
        style={{ height: hauteur, borderRadius: arrondi }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- balise conservée
            telle quelle : `next/image` changerait le rendu et le comportement. */}
        <img className={styles.visuel__img} src={couverture} alt={`${v.marque} ${v.modele}`}
          onError={() => setCasse(true)} loading="lazy" />
      </div>
    );
  }
  return <Silhouette forme={v.forme} teinte={v.teinte} teinte2={v.teinte2} hauteur={hauteur} />;
}
