"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:346-395).
// La directive client est nécessaire : l'index de la photo affichée et
// l'ouverture de la visionneuse vivent dans `useState`.
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

import Silhouette from "@/components/vehicule/Silhouette";
import Visionneuse from "@/components/vehicule/Visionneuse";
import { photosDe } from "@/lib/domaine";
import type { Vehicule } from "@/lib/types";

import styles from "./Galerie.module.css";

export type ProprietesGalerie = {
  v: Vehicule;
};

/**
 * Galerie de la fiche véhicule. Contrairement aux vignettes du catalogue,
 * elle affiche la photo entière : une image verticale prise au téléphone
 * n'est plus coupée en haut et en bas.
 */
export default function Galerie({ v }: ProprietesGalerie) {
  const photos = photosDe(v);
  const [i, setI] = useState(0);
  const [plein, setPlein] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- extraction verbatim : réinitialise l'index à chaque changement de véhicule.
  useEffect(() => { setI(0); }, [v.id]);

  if (!photos.length) {
    return <Silhouette forme={v.forme} teinte={v.teinte} teinte2={v.teinte2} hauteur={200} />;
  }

  const aller = (d: number) => setI((n) => (n + d + photos.length) % photos.length);

  return (
    <div className={styles.galerie}>
      <div className={styles.galerie__cadre}>
        {/* eslint-disable-next-line @next/next/no-img-element -- balise conservée telle quelle : `next/image` changerait le rendu et le comportement. */}
        <img className={styles.galerie__img} src={photos[i]} alt={`${v.marque} ${v.modele}`} />
        <button className={styles.galerie__loupe} onClick={() => setPlein(true)} aria-label="Voir la photo en grand">
          <Maximize2 size={14} />
        </button>
        {photos.length > 1 && (
          <>
            <button className={`${styles.galerie__fleche} ${styles["galerie__fleche--g"]}`} onClick={() => aller(-1)}
              aria-label="Photo précédente"><ChevronLeft size={18} /></button>
            <button className={`${styles.galerie__fleche} ${styles["galerie__fleche--d"]}`} onClick={() => aller(1)}
              aria-label="Photo suivante"><ChevronRight size={18} /></button>
            <span className={styles.galerie__compte}>{i + 1} / {photos.length}</span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className={styles.galerie__bande}>
          {photos.map((p, n) => (
            <button key={`${p}-${n}`} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`}
              className={`${styles.galerie__onglet} ${n === i ? styles["galerie__onglet--actif"] : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- balise conservée telle quelle : `next/image` changerait le rendu et le comportement. */}
              <img src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {plein && <Visionneuse photos={photos} depart={i} fermer={() => setPlein(false)} />}
    </div>
  );
}
