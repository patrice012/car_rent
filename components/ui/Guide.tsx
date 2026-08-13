"use client";

// `ETAPES` et `Guide` extraits de `velum-togo-location-vehicules_1.jsx`
// (SOURCE:1968-2007, vérifié par contenu).
//
// La source ouvrait le guide une fois par session via `useState(true)`
// (SOURCE:638) : c'était le premier montage du composant racine unique.
// Ici chaque page est un document distinct — reproduire `useState(true)`
// tel quel rouvrirait le guide à chaque navigation, une régression par
// rapport au comportement d'origine. Le brief de la tâche 14 autorise
// explicitement l'adaptation : l'ouverture au premier passage est reportée
// dans `localStorage` (clé `velum.guide.vu`), pour n'ouvrir qu'une seule
// fois jamais, et non une seule fois par session.
//
// Le dock (SOURCE:1247-1249) et l'en-tête (SOURCE:797) offrent chacun un
// bouton pour rouvrir le guide manuellement à tout moment — logique absente
// des extraits du brief, qui ne montrent que la garde `localStorage`.
// Adaptation nécessaire retenue : `ouvrirGuide()` déclenche un évènement
// DOM que ce composant écoute, et `OuvrirGuideBouton` l'enveloppe pour les
// appelants côté serveur (l'en-tête, dans `app/layout.tsx`) qui ne peuvent
// pas passer de gestionnaire d'évènement à un composant client.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { X, ArrowRight } from "lucide-react";

import Verre from "./Verre";
import styles from "./Guide.module.css";

const ETAPES = [
  { titre: "Posez le cadre", texte: "Dans la capsule en haut, choisissez le point de retrait — aéroport, boulevard du 13 Janvier ou Agoè Assiyéyé — puis les dates. La durée se recalcule seule et pilote tous les prix." },
  { titre: "Filtrez la flotte", texte: "Les puces trient par Citadine, Berline, 4×4, Utilitaire ou Moto. Le champ de recherche accepte une marque ou un modèle ; le cœur met un véhicule de côté." },
  { titre: "Ouvrez une fiche", texte: "« Choisir » affiche les photos, les caractéristiques, le kilométrage inclus et la caution. Vous pouvez y ajouter un chauffeur professionnel si vous préférez ne pas conduire." },
  { titre: "Vérifiez le total", texte: "Le récapitulatif détaille prix × durée, le chauffeur s'il est demandé, et les frais de dossier. La caution est signalée à part : elle est bloquée, puis restituée." },
  { titre: "Payez et gardez la plaque", texte: "T-Money, Flooz, carte bancaire ou espèces à l'agence. La référence s'affiche ensuite en plaque togolaise et vous suit dans « Réservations »." },
  { titre: "Un doute ? Appelez-nous", texte: "L'onglet « Contact » et le bouton vert en haut de l'écran ouvrent WhatsApp ou lancent l'appel. Depuis une fiche véhicule, le message part déjà rempli : modèle, dates et agence." },
];

const CLE_VU = "velum.guide.vu";
const EVENEMENT_OUVRIR = "velum:guide:ouvrir";

/** Rouvre le guide depuis n'importe quel composant client (dock, en-tête). */
export function ouvrirGuide(): void {
  window.dispatchEvent(new Event(EVENEMENT_OUVRIR));
}

/** Bouton prêt à l'emploi pour les appelants qui ne sont pas eux-mêmes des
 * composants client (l'en-tête dans `app/layout.tsx`, un composant serveur). */
export type ProprietesOuvrirGuideBouton = {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
};

export function OuvrirGuideBouton({ children, className, ...props }: ProprietesOuvrirGuideBouton) {
  return (
    <Verre as="button" type="button" className={className} onClick={ouvrirGuide} {...props}>
      {children}
    </Verre>
  );
}

export default function Guide() {
  const [ouvert, setOuvert] = useState(false);
  const [etape, setEtape] = useState(0);

  useEffect(() => {
    // Lecture client uniquement (localStorage) : même motif que les tâches
    // 8/9/12 — le serveur n'a jamais accès à ce stockage, donc l'ouverture
    // au premier passage ne peut être décidée que dans l'effet.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!localStorage.getItem(CLE_VU)) setOuvert(true);
    const ouvrir = () => {
      setEtape(0);
      setOuvert(true);
    };
    window.addEventListener(EVENEMENT_OUVRIR, ouvrir);
    return () => window.removeEventListener(EVENEMENT_OUVRIR, ouvrir);
  }, []);

  if (!ouvert) return null;

  const e = ETAPES[etape];
  const dernier = etape === ETAPES.length - 1;

  const fermer = () => {
    localStorage.setItem(CLE_VU, "1");
    setOuvert(false);
  };

  return (
    <div className={styles.voile} role="dialog" aria-modal="true" aria-label="Guide d'utilisation">
      <Verre className={styles.guide}>
        <button className={styles.guide__fermer} onClick={fermer} aria-label="Fermer le guide">
          <X size={16} />
        </button>
        <p className={styles.guide__compteur}>
          {String(etape + 1).padStart(2, "0")} / {String(ETAPES.length).padStart(2, "0")}
        </p>
        <h2 className={styles.guide__titre}>{e.titre}</h2>
        <p className={styles.guide__texte}>{e.texte}</p>
        <div className={styles.guide__points}>
          {ETAPES.map((_, i) => (
            <button
              key={i}
              className={`${styles.point} ${i === etape ? styles["point--actif"] : ""}`}
              onClick={() => setEtape(i)}
              aria-label={`Étape ${i + 1}`}
            />
          ))}
        </div>
        <div className={styles.guide__actions}>
          {etape > 0 && (
            <button className={`${styles.bouton} ${styles["bouton--fin"]}`} onClick={() => setEtape(etape - 1)}>
              Précédent
            </button>
          )}
          <button
            className={`${styles.bouton} ${styles["bouton--plein"]}`}
            onClick={() => (dernier ? fermer() : setEtape(etape + 1))}
          >
            {dernier ? "Commencer" : "Suivant"} <ArrowRight size={14} />
          </button>
        </div>
      </Verre>
    </div>
  );
}
