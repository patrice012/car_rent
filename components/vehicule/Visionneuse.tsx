"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:397-436).
// La directive client est nécessaire : `createPortal` et les écouteurs
// clavier ne peuvent tourner que dans le navigateur.
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import styles from "./Visionneuse.module.css";

export type ProprietesVisionneuse = {
  photos: string[];
  depart: number;
  fermer: () => void;
};

/** Photo plein écran, sur fond noir, pour regarder un détail. */
export default function Visionneuse({ photos, depart, fermer }: ProprietesVisionneuse) {
  const [i, setI] = useState(depart);
  // Garde de montage : `createPortal` vise `document.body`, absent pendant le
  // rendu serveur. Tous les hooks restent appelés inconditionnellement (règle
  // des hooks) ; seul le rendu final est conditionné, une fois l'hydratation
  // passée. N'altère pas le comportement dans le navigateur.
  const [monte, setMonte] = useState(false);

  // Motif standard de montage différé pour un portail : pas d'alternative sans
  // effet, donc la règle est désactivée ici plutôt que contournée.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMonte(true), []);

  useEffect(() => {
    const clavier = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
      if (e.key === "ArrowRight") setI((n) => (n + 1) % photos.length);
      if (e.key === "ArrowLeft") setI((n) => (n - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", clavier);
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", clavier);
      document.body.style.overflow = avant;
    };
  }, [photos.length, fermer]);

  const bouger = (e: MouseEvent, d: number) => { e.stopPropagation(); setI((n) => (n + d + photos.length) % photos.length); };

  if (!monte) return null;

  /* Posée directement sur le body : à l'intérieur de la page, la barre de
     navigation du bas passerait devant, quel que soit le z-index. */
  return createPortal(
    <div className={styles.visionneuse} onClick={fermer} role="dialog" aria-modal="true" aria-label="Photo en grand">
      {/* eslint-disable-next-line @next/next/no-img-element -- balise conservée telle quelle : `next/image` changerait le rendu et le comportement. */}
      <img className={styles.visionneuse__img} src={photos[i]} alt="" onClick={(e) => e.stopPropagation()} />
      <button className={styles.visionneuse__fermer} onClick={fermer} aria-label="Fermer"><X size={18} /></button>
      {photos.length > 1 && (
        <>
          <button className={`${styles.visionneuse__fleche} ${styles["visionneuse__fleche--g"]}`} onClick={(e) => bouger(e, -1)}
            aria-label="Photo précédente"><ChevronLeft size={22} /></button>
          <button className={`${styles.visionneuse__fleche} ${styles["visionneuse__fleche--d"]}`} onClick={(e) => bouger(e, 1)}
            aria-label="Photo suivante"><ChevronRight size={22} /></button>
          <span className={styles.visionneuse__compte}>{i + 1} / {photos.length}</span>
        </>
      )}
    </div>,
    document.body,
  );
}
