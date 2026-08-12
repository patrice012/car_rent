import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Silhouette } from "./Silhouette";
import { Visionneuse } from "./Visionneuse";
import { photosDe } from "../../lib/utils";
import type { Vehicule } from "../../types/vehicule";

/**
 * Galerie de la fiche véhicule. Contrairement aux vignettes du catalogue,
 * elle affiche la photo entière : une image verticale prise au téléphone
 * n'est plus coupée en haut et en bas.
 */
export function Galerie({ v }: { v: Vehicule }) {
  const photos = photosDe(v);
  const [i, setI] = useState(0);
  const [plein, setPlein] = useState(false);
  useEffect(() => { setI(0); }, [v.id]);

  if (!photos.length) {
    return <Silhouette forme={v.forme} teinte={v.teinte} teinte2={v.teinte2} hauteur={200} />;
  }

  const aller = (d: number) => setI((n) => (n + d + photos.length) % photos.length);

  return (
    <div className="galerie">
      <div className="galerie__cadre">
        <img className="galerie__img" src={photos[i]} alt={`${v.marque} ${v.modele}`} />
        <button className="galerie__loupe" onClick={() => setPlein(true)} aria-label="Voir la photo en grand">
          <Maximize2 size={14} />
        </button>
        {photos.length > 1 && (
          <>
            <button className="galerie__fleche galerie__fleche--g" onClick={() => aller(-1)}
              aria-label="Photo précédente"><ChevronLeft size={18} /></button>
            <button className="galerie__fleche galerie__fleche--d" onClick={() => aller(1)}
              aria-label="Photo suivante"><ChevronRight size={18} /></button>
            <span className="galerie__compte">{i + 1} / {photos.length}</span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="galerie__bande">
          {photos.map((p, n) => (
            <button key={`${p}-${n}`} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`}
              className={`galerie__onglet ${n === i ? "galerie__onglet--actif" : ""}`}>
              <img src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {plein && <Visionneuse photos={photos} depart={i} fermer={() => setPlein(false)} />}
    </div>
  );
}
