import { useEffect, useState } from "react";
import { Silhouette } from "./Silhouette";
import { photosDe } from "../../lib/utils";
import type { Vehicule, BrouillonVehicule } from "../../types/vehicule";

interface VisuelProps {
  v: Vehicule | BrouillonVehicule;
  hauteur?: number;
  arrondi?: number;
  entier?: boolean;
}

/**
 * Photo de couverture si elle existe et se charge, sinon silhouette.
 * « entier » montre l'image complète, quelles que soient ses proportions ;
 * sans lui, l'image remplit le cadre et déborde sur les côtés.
 */
export function Visuel({ v, hauteur = 132, arrondi = 16, entier = false }: VisuelProps) {
  const [casse, setCasse] = useState(false);
  const couverture = photosDe(v)[0] || "";
  useEffect(() => { setCasse(false); }, [couverture]);

  if (couverture && !casse) {
    return (
      <div className={`visuel ${entier ? "visuel--entier" : ""}`}
        style={{ height: hauteur, borderRadius: arrondi }}>
        <img className="visuel__img" src={couverture} alt={`${v.marque} ${v.modele}`}
          onError={() => setCasse(true)} loading="lazy" />
      </div>
    );
  }
  return <Silhouette forme={v.forme} teinte={v.teinte} teinte2={v.teinte2} hauteur={hauteur} />;
}
