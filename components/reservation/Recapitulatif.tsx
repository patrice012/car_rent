// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (portion tarifs
// du bloc « Récapitulatif », SOURCE:1058-1066) : le détail des lignes de
// prix (tarif journalier, options retenues, frais de dossier) puis le total
// à régler. La source affichait `{nombre(choisi.prix)} F × {jours} jour(s)`
// avec `choisi.prix` directement ; ce composant ne reçoit que `calcul` et
// `jours` (signature du brief), donc le tarif journalier est retrouvé par
// `calcul.base / jours` — mathématiquement identique puisque
// `calcul.base = prixJour * jours` (`lib/domaine.ts`), aucune valeur
// affichée ne change.
//
// L'en-tête véhicule (`.recap__tete`), les lignes agence/dates et la mention
// de caution restent dans `FormulaireReservation`, qui a seul accès à
// `vehicule`/`agence`/`depart`/`retour`/`choisi.caution` ; ce composant ne
// rend donc pas son propre `<Verre>`, pour rester à l'intérieur du bloc
// unique de la source.
import { FRAIS_DOSSIER } from "@/lib/constantes";
import { fcfa, nombre } from "@/lib/format";
import type { Calcul } from "@/lib/types";

import styles from "./Recapitulatif.module.css";

export type ProprietesRecapitulatif = {
  calcul: Calcul;
  jours: number;
};

export default function Recapitulatif({ calcul, jours }: ProprietesRecapitulatif) {
  const prixJour = calcul.base / jours;

  return (
    <>
      <dl className={styles.lignes}>
        <div className={styles.ligne}>
          <dt>{nombre(prixJour)} F × {jours} jour{jours > 1 ? "s" : ""}</dt>
          <dd>{fcfa(calcul.base)}</dd>
        </div>
        {calcul.opts.map((o) => (
          <div className={styles.ligne} key={o.id}><dt>{o.label}</dt><dd>{fcfa(o.montant)}</dd></div>
        ))}
        <div className={styles.ligne}><dt>Frais de dossier</dt><dd>{fcfa(FRAIS_DOSSIER)}</dd></div>
      </dl>

      <div className={styles.separateur} />

      <div className={`${styles.ligne} ${styles["ligne--fort"]}`}>
        <dt>À régler maintenant</dt>
        <dd>{fcfa(calcul.total)}</dd>
      </div>
    </>
  );
}
