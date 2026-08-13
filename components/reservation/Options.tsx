// Extrait verbatim de `velum-togo-location-vehicules_1.jsx`
// (bloc « Ajoutez ce dont vous avez besoin », SOURCE:989-1007). La source
// gardait les options cochées dans un `useState` (`options`) partagé avec
// l'écran de paiement ; ici les deux écrans ont fusionné dans une seule
// route (`/reserver/[id]`, voir le brief de la tâche 12), donc l'état
// remonte au composant appelant via `ids`/`onChange` plutôt que d'être geré
// ici, ce qui permet à `FormulaireReservation` de le réutiliser pour le
// calcul du total.
//
// Le brief déclare une prop `jours` (`<Options ids onChange jours />`),
// mais le rendu verbatim de SOURCE:989-1007 n'affiche que le prix unitaire
// de chaque option (`{nombre(o.prix)} F{o.parJour ? " / j" : ""}`) — jamais
// `o.prix * jours`. Ajouter un total ici serait une invention de
// comportement, ce que la convention d'extraction interdit ; la prop est
// donc omise plutôt que simulée. La source fait foi sur le contenu.
import { Check } from "lucide-react";

import Verre from "@/components/ui/Verre";
import { OPTIONS } from "@/lib/constantes";
import { nombre } from "@/lib/format";

import styles from "./Options.module.css";

export type ProprietesOptions = {
  ids: string[];
  onChange: (ids: string[]) => void;
};

export default function Options({ ids, onChange }: ProprietesOptions) {
  // Plus aucune option un jour ? Le bloc disparaît au lieu d'afficher un
  // cadre vide (SOURCE:987-988).
  if (OPTIONS.length === 0) return null;

  const bascule = (id: string) =>
    onChange(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

  return (
    <Verre className={styles.bloc}>
      <h3 className={styles.bloc__sous}>Ajoutez ce dont vous avez besoin</h3>
      <div className={styles.options}>
        {OPTIONS.map((o) => {
          const on = ids.includes(o.id);
          const Ico = o.icone;
          return (
            <button
              key={o.id}
              type="button"
              className={`${styles.option} ${on ? styles["option--on"] : ""}`}
              onClick={() => bascule(o.id)}
            >
              <span className={styles.option__ico}><Ico size={15} /></span>
              <span className={styles.option__texte}>
                <span className={styles.option__label}>{o.label}</span>
                <span className={styles.option__detail}>{o.detail}</span>
              </span>
              <span className={styles.option__prix}>
                {nombre(o.prix)} F{o.parJour ? " / j" : ""}
              </span>
              <span className={styles.option__coche}>{on && <Check size={13} strokeWidth={3} />}</span>
            </button>
          );
        })}
      </div>
    </Verre>
  );
}
