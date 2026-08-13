"use client";

// Extrait de la partie « Liste » de `Admin` (SOURCE:1483-1967) : la grille de
// véhicules avec actions modifier/supprimer. Le reste de l'écran (en-tête,
// bouton Ajouter, déconnexion, bannières) vit dans `PanneauGestion`, qui
// possède l'état de bascule liste/formulaire — hors périmètre de « la liste
// avec actions modifier et supprimer » telle que décrite par le brief.
import { useState } from "react";
import { ImageOff, Images, Pencil, Trash2 } from "lucide-react";

import { photosDe } from "@/lib/domaine";
import { nombre } from "@/lib/format";
import type { Vehicule } from "@/lib/types";
import Plaque from "@/components/vehicule/Plaque";
import Verre from "@/components/ui/Verre";
import Visuel from "@/components/vehicule/Visuel";

import styles from "./gestion.module.css";

export type ProprietesListeGestion = {
  flotte: Vehicule[];
  onModifier: (v: Vehicule) => void;
  onSupprimer: (id: number) => void | Promise<void>;
};

export default function ListeGestion({ flotte, onModifier, onSupprimer }: ProprietesListeGestion) {
  const [aSupprimer, setASupprimer] = useState<number | null>(null);
  const [occupe, setOccupe] = useState(false);

  const confirmer = async (id: number) => {
    setOccupe(true);
    await onSupprimer(id);
    setOccupe(false);
    setASupprimer(null);
  };

  return (
    <div className={styles.agrille}>
      {flotte.map((v) => (
        <Verre key={v.id} className={styles.aligne}>
          <div className={styles.aligne__scene}><Visuel v={v} hauteur={72} arrondi={12} /></div>
          <div className={styles.aligne__corps}>
            <p className={styles.carte__marque}>{v.marque}</p>
            <h3 className={styles.carte__modele}>{v.modele}</h3>
            <div className={styles.aligne__meta}>
              <Plaque texte={v.plaque} taille="s" />
              <span className={styles.aligne__prix}>{nombre(v.prix)} F / j</span>
              {photosDe(v).length === 0
                ? <span className={styles.aligne__tag}><ImageOff size={11} /> silhouette</span>
                : <span className={styles.aligne__tag}><Images size={11} /> {photosDe(v).length}</span>}
            </div>
          </div>
          <div className={styles.aligne__actions}>
            <button type="button" className={styles.micro} aria-label="Modifier"
              onClick={() => onModifier({ ...v, photos: photosDe(v) })}>
              <Pencil size={14} />
            </button>
            {aSupprimer === v.id ? (
              <button type="button" className={`${styles.micro} ${styles["micro--danger"]} ${styles["micro--large"]}`} disabled={occupe}
                onClick={() => confirmer(v.id)}>{occupe ? "…" : "Confirmer"}</button>
            ) : (
              <button type="button" className={`${styles.micro} ${styles["micro--danger"]}`} onClick={() => setASupprimer(v.id)}
                disabled={occupe} aria-label="Supprimer">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </Verre>
      ))}
    </div>
  );
}
