import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface VisionneuseProps {
  photos: string[];
  depart: number;
  fermer: () => void;
}

/** Photo plein écran, sur fond noir, pour regarder un détail. */
export function Visionneuse({ photos, depart, fermer }: VisionneuseProps) {
  const [i, setI] = useState(depart);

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

  const bouger = (e: React.MouseEvent, d: number) => {
    e.stopPropagation();
    setI((n) => (n + d + photos.length) % photos.length);
  };

  /* Posée directement sur le body : à l'intérieur de la page, la barre de
     navigation du bas passerait devant, quel que soit le z-index. */
  return createPortal(
    <div className="visionneuse" onClick={fermer} role="dialog" aria-modal="true" aria-label="Photo en grand">
      <img className="visionneuse__img" src={photos[i]} alt="" onClick={(e) => e.stopPropagation()} />
      <button className="visionneuse__fermer" onClick={fermer} aria-label="Fermer"><X size={18} /></button>
      {photos.length > 1 && (
        <>
          <button className="visionneuse__fleche visionneuse__fleche--g" onClick={(e) => bouger(e, -1)}
            aria-label="Photo précédente"><ChevronLeft size={22} /></button>
          <button className="visionneuse__fleche visionneuse__fleche--d" onClick={(e) => bouger(e, 1)}
            aria-label="Photo suivante"><ChevronRight size={22} /></button>
          <span className="visionneuse__compte">{i + 1} / {photos.length}</span>
        </>
      )}
    </div>,
    document.body,
  );
}
