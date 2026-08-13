// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (sélecteur de
// moyen de paiement, SOURCE:1073-1104) : titre, grille des moyens, puis
// selon le moyen choisi le champ téléphone (T-Money / Flooz), la carte
// bancaire factice ou la mention « espèces à l'agence ».
//
// La mention « Démonstration », le bouton de confirmation et le message
// d'erreur (SOURCE:1106-1116) restent dans `FormulaireReservation`, qui
// possède seul `calcul.total` et la logique de soumission ; ce composant ne
// rend donc pas son propre `<Verre>`, pour rester à l'intérieur du bloc
// unique de la source.
import { Banknote, Smartphone } from "lucide-react";

import { MOYENS } from "@/lib/constantes";
import type { Moyen } from "@/lib/types";

import styles from "./ChoixMoyen.module.css";

export type ProprietesChoixMoyen = {
  moyen: Moyen["id"];
  onChange: (moyen: Moyen["id"]) => void;
  tel: string;
  onTel: (tel: string) => void;
};

export default function ChoixMoyen({ moyen, onChange, tel, onTel }: ProprietesChoixMoyen) {
  const mobile = moyen === "tmoney" || moyen === "flooz";

  return (
    <>
      <h3 className={styles.bloc__sous}>Moyen de paiement</h3>
      <div className={styles.moyens}>
        {MOYENS.map((m) => {
          const Ico = m.icone;
          return (
            <button
              key={m.id}
              type="button"
              className={`${styles.moyen} ${moyen === m.id ? styles["moyen--on"] : ""}`}
              onClick={() => onChange(m.id)}
            >
              <Ico size={17} />
              <span className={styles.moyen__label}>{m.label}</span>
              <span className={styles.moyen__detail}>{m.detail}</span>
            </button>
          );
        })}
      </div>

      {mobile && (
        <>
          <div className={styles.tel}>
            <span className={styles.tel__prefixe}>+228</span>
            <input
              className={styles.tel__saisie}
              inputMode="numeric"
              placeholder="90 12 34 56"
              value={tel}
              onChange={(e) => onTel(e.target.value)}
            />
          </div>
          <p className={styles.mention}><Smartphone size={12} /> Vous recevrez une demande de confirmation sur ce numéro.</p>
        </>
      )}

      {moyen === "carte" && (
        <div className={styles.carteBleue}>
          <div className={styles.carteBleue__puce} />
          <p className={styles.carteBleue__num}>4 0 2 9 &nbsp; •••• &nbsp; •••• &nbsp; 8 8 1 4</p>
          <div className={styles.carteBleue__pied}><span>TITULAIRE</span><span>12 / 29</span></div>
        </div>
      )}

      {moyen === "especes" && (
        <p className={styles.mention}>
          <Banknote size={12} /> Réglez au comptoir le jour du retrait. Munissez-vous d&apos;une pièce d&apos;identité et de votre permis.
        </p>
      )}
    </>
  );
}
