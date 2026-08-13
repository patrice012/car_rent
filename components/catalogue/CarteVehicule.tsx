// Extrait de `velum-togo-location-vehicules_1.jsx` (corps de `liste.map(...)`,
// SOURCE:896-937). Le clic « Choisir » ouvrait un écran interne
// (`setEcran("vehicule")`) ; il pointe désormais vers la route dédiée de la
// tâche 11, seule adaptation requise par le passage au routage Next.js.
// Cœur : le bouton « mettre en favori » est porté comme élément visuel sans
// persistance (même motif que la source qui utilise `useState` local).
"use client";

import { ArrowRight, Briefcase, Fuel, Gauge, Heart, Images, Star, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import Verre from "@/components/ui/Verre";
import Plaque from "@/components/vehicule/Plaque";
import Visuel from "@/components/vehicule/Visuel";
import { photosDe } from "@/lib/domaine";
import { fcfa } from "@/lib/format";
import type { Vehicule } from "@/lib/types";

import styles from "./CarteVehicule.module.css";

export type ProprietesCarteVehicule = { v: Vehicule };

export default function CarteVehicule({ v }: ProprietesCarteVehicule) {
  const [estFavori, setEstFavori] = useState(false);

  return (
    <Verre className={styles.carte}>
      <div className={styles.carte__scene}>
        <Visuel v={v} hauteur={132} />
        {photosDe(v).length > 1 && (
          <span className={styles.carte__photos}>
            <Images size={11} /> {photosDe(v).length}
          </span>
        )}
        <button
          className={`${styles.coeur} ${estFavori ? styles["coeur--on"] : ""}`}
          onClick={() => setEstFavori(!estFavori)}
          aria-label="Mettre en favori"
        >
          <Heart size={15} fill={estFavori ? "currentColor" : "none"} />
        </button>
      </div>

      <div className={styles.carte__corps}>
        <div className={styles.carte__ligne}>
          <div>
            <p className={styles.carte__marque}>{v.marque}</p>
            <h3 className={styles.carte__modele}>{v.modele}</h3>
          </div>
          <span className={styles.etoile}><Star size={12} fill="currentColor" /> {v.note.toFixed(1)}</span>
        </div>

        <Plaque texte={v.plaque} taille="s" />

        <ul className={styles.specs}>
          <li><Users size={12} /> {v.places}</li>
          <li><Briefcase size={12} /> {v.bagages}</li>
          <li><Gauge size={12} /> {v.boite}</li>
          <li><Fuel size={12} /> {v.energie}</li>
        </ul>

        <div className={styles.carte__pied}>
          <p className={styles.prix}>
            <strong>{fcfa(v.prix)}</strong>
            <span>par jour</span>
          </p>
          <Link href={`/vehicule/${v.id}`} className={styles.bouton}>
            Choisir <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </Verre>
  );
}
