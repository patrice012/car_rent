"use client";

// Extrait de la partie « Formulaire » de `Admin` (SOURCE:1483-1967) : champs,
// valeurs par défaut `VIDE_MODELE` (SOURCE:1465-1471), normalisation de la
// plaque, filtre `COLONNES` avant écriture, appel d'enregistrement. La photo
// de couverture et la galerie sont déléguées à `TeleversementPhotos`.
import { useState } from "react";
import { AlertTriangle, Check, ChevronLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

import { CATS_SAISIE, COLONNES, FORMES } from "@/lib/constantes";
import { normPlaque, photosDe } from "@/lib/domaine";
import { messageErreur } from "@/lib/flotte";
import { navigateurSupabase } from "@/lib/supabase/client";
import type { Vehicule } from "@/lib/types";
import Plaque from "@/components/vehicule/Plaque";
import Verre from "@/components/ui/Verre";
import Visuel from "@/components/vehicule/Visuel";

import Champ from "./Champ";
import TeleversementPhotos from "./TeleversementPhotos";
import styles from "./gestion.module.css";

/* Un brouillon partage la forme d'un véhicule, mais son id est nul avant la
   première sauvegarde et les champs numériques transitent par des chaînes
   pendant la saisie — même souplesse que la source, typée ici. */
export type Brouillon = Omit<Vehicule, "id" | "prix" | "caution" | "places" | "bagages"> & {
  id: number | null;
  prix: number | string;
  caution: number | string;
  places: number | string;
  bagages: number | string;
};

export const VIDE_MODELE: Brouillon = {
  id: null, marque: "", modele: "", cat: "Citadine", forme: "berline",
  photo: "", photos: [],
  prix: 20000, caution: 150000, note: 4.5, avis: 0, places: 5, bagages: 2,
  boite: "Manuelle", energie: "Essence", puissance: "", km: "200 km / jour",
  plaque: "", clim: true, teinte: "#6C7BFF", teinte2: "#B8C0FF", accroche: "",
};

export type ProprietesFormulaireVehicule = {
  vehicule: Brouillon;
  onEnregistre: () => void;
};

/* Un refus du serveur arrive ici. C'est le seul contrôle qui compte :
   il tient même si quelqu'un a trafiqué l'interface. */
function refus(error: { message?: string } | null): string {
  const m = String(error?.message || "");
  if (/row-level security|policy|permission|not authorized/i.test(m)) {
    return "Le serveur a refusé cette modification : votre compte n'est pas celui de l'administrateur.";
  }
  return messageErreur(m);
}

export default function FormulaireVehicule({ vehicule, onEnregistre }: ProprietesFormulaireVehicule) {
  const router = useRouter();
  const [brouillon, setBrouillon] = useState<Brouillon>(vehicule);
  const [alerte, setAlerte] = useState("");
  const [occupe, setOccupe] = useState(false);

  const maj = <K extends keyof Brouillon>(cle: K, valeur: Brouillon[K]) =>
    setBrouillon((b) => ({ ...b, [cle]: valeur }));

  const photos = photosDe(brouillon);

  const enregistrer = async () => {
    if (occupe) return;
    if (!brouillon.marque.trim() || !brouillon.modele.trim()) {
      setAlerte("Renseignez la marque et le modèle avant d'enregistrer."); return;
    }
    /* « photo » reste renseignée avec la couverture : les fiches déjà
       exportées et tout code qui lit encore ce champ continuent de
       fonctionner. */
    const liste = photosDe(brouillon);
    const propre = {
      ...brouillon,
      photos: liste,
      photo: liste[0] || "",
      marque: brouillon.marque.trim(),
      modele: brouillon.modele.trim(),
      prix: Number(brouillon.prix) || 0,
      caution: Number(brouillon.caution) || 0,
      places: Number(brouillon.places) || 1,
      bagages: Number(brouillon.bagages) || 0,
    };

    setOccupe(true);
    setAlerte("");
    /* On n'envoie que les colonnes que la table connaît. */
    const charge = Object.fromEntries(COLONNES.map((c) => [c, (propre as Record<string, unknown>)[c]]));
    const sb = navigateurSupabase();
    const { error } = propre.id
      ? await sb.from("vehicules").update(charge).eq("id", propre.id)
      : await sb.from("vehicules").insert(charge);
    setOccupe(false);
    if (error) { setAlerte(refus(error)); return; }
    router.refresh();
    onEnregistre();
  };

  return (
    <section className="vue vue--etroite">
      <button type="button" className={styles.retour} onClick={onEnregistre}>
        <ChevronLeft size={16} /> Retour à la flotte
      </button>

      <Verre className={styles.bloc}>
        <h2 className={styles.bloc__titre}>{brouillon.id ? "Modifier le véhicule" : "Nouveau véhicule"}</h2>

        <h3 className={styles.fsection}>Photos</h3>

        <div className={styles.apercu}>
          {photos.length > 0
            ? <Visuel v={brouillon as unknown as Vehicule} hauteur={200} entier />
            : <Visuel v={brouillon as unknown as Vehicule} hauteur={120} />}
        </div>

        <TeleversementPhotos photos={photos} onChange={(l) => maj("photos", l)} />

        <div className={styles.fgrille}>
          <Champ label="Silhouette de secours" aide="Utilisée quand il n'y a aucune photo">
            <select className={styles.fsaisie} value={brouillon.forme} onChange={(e) => maj("forme", e.target.value as Brouillon["forme"])}>
              {FORMES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </Champ>
          <Champ label="Couleurs de la silhouette">
            <span className={styles.fcouleurs}>
              <input type="color" value={brouillon.teinte} onChange={(e) => maj("teinte", e.target.value)} aria-label="Couleur principale" />
              <input type="color" value={brouillon.teinte2} onChange={(e) => maj("teinte2", e.target.value)} aria-label="Couleur claire" />
            </span>
          </Champ>
        </div>

        <h3 className={styles.fsection}>Immatriculation</h3>
        <div className={styles.fplaque}>
          <Plaque texte={brouillon.plaque} taille="m" />
          <input className={`${styles.fsaisie} ${styles["fsaisie--plaque"]}`} value={brouillon.plaque} placeholder="1234-AB"
            onChange={(e) => maj("plaque", normPlaque(e.target.value))} />
        </div>
        <p className={`${styles.fchamp__aide} ${styles["fchamp__aide--seul"]}`}>
          Format togolais : quatre chiffres, deux lettres. La mise en forme est automatique.
        </p>

        <h3 className={styles.fsection}>Identité</h3>
        <div className={styles.fgrille}>
          <Champ label="Marque">
            <input className={styles.fsaisie} value={brouillon.marque} onChange={(e) => maj("marque", e.target.value)} placeholder="Toyota" />
          </Champ>
          <Champ label="Modèle">
            <input className={styles.fsaisie} value={brouillon.modele} onChange={(e) => maj("modele", e.target.value)} placeholder="Corolla" />
          </Champ>
          <Champ label="Catégorie">
            <select className={styles.fsaisie} value={brouillon.cat} onChange={(e) => maj("cat", e.target.value as Brouillon["cat"])}>
              {CATS_SAISIE.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Champ>
        </div>

        <h3 className={styles.fsection}>Tarif</h3>
        <div className={styles.fgrille}>
          <Champ label="Prix par jour (F CFA)">
            <input className={styles.fsaisie} type="number" min="0" step="500" value={brouillon.prix}
              onChange={(e) => maj("prix", e.target.value)} />
          </Champ>
          <Champ label="Caution (F CFA)">
            <input className={styles.fsaisie} type="number" min="0" step="10000" value={brouillon.caution}
              onChange={(e) => maj("caution", e.target.value)} />
          </Champ>
          <Champ label="Kilométrage inclus">
            <input className={styles.fsaisie} value={brouillon.km} onChange={(e) => maj("km", e.target.value)} placeholder="250 km / jour" />
          </Champ>
        </div>

        <h3 className={styles.fsection}>Fiche technique</h3>
        <div className={styles.fgrille}>
          <Champ label="Places">
            <input className={styles.fsaisie} type="number" min="1" value={brouillon.places} onChange={(e) => maj("places", e.target.value)} />
          </Champ>
          <Champ label="Bagages">
            <input className={styles.fsaisie} type="number" min="0" value={brouillon.bagages} onChange={(e) => maj("bagages", e.target.value)} />
          </Champ>
          <Champ label="Boîte">
            <select className={styles.fsaisie} value={brouillon.boite} onChange={(e) => maj("boite", e.target.value as Brouillon["boite"])}>
              <option>Manuelle</option><option>Auto</option>
            </select>
          </Champ>
          <Champ label="Énergie">
            <select className={styles.fsaisie} value={brouillon.energie} onChange={(e) => maj("energie", e.target.value)}>
              <option>Essence</option><option>Diesel</option><option>Hybride</option><option>Électrique</option>
            </select>
          </Champ>
          <Champ label="Puissance">
            <input className={styles.fsaisie} value={brouillon.puissance} onChange={(e) => maj("puissance", e.target.value)} placeholder="132 ch" />
          </Champ>
          <Champ label="Climatisation">
            <button type="button" className={brouillon.clim ? "interrupteur interrupteur--on" : "interrupteur"}
              onClick={() => maj("clim", !brouillon.clim)}>
              <span className="interrupteur__bille" />
              <span className="interrupteur__texte">{brouillon.clim ? "Équipé" : "Sans clim"}</span>
            </button>
          </Champ>
        </div>

        <h3 className={styles.fsection}>Accroche</h3>
        <Champ label="Une phrase, affichée sur la fiche" large>
          <textarea className={`${styles.fsaisie} ${styles["fsaisie--zone"]}`} rows={2} value={brouillon.accroche}
            onChange={(e) => maj("accroche", e.target.value)}
            placeholder="Garde au sol suffisante pour les pistes des Plateaux." />
        </Champ>

        {alerte && <p className={styles.falerte}><AlertTriangle size={14} /> {alerte}</p>}

        <div className={styles.factions}>
          <button type="button" className={`${styles.bouton} ${styles["bouton--fin"]}`} onClick={onEnregistre}
            disabled={occupe}>Annuler</button>
          <button type="button" className={`${styles.bouton} ${styles["bouton--plein"]}`} onClick={enregistrer} disabled={occupe}>
            {occupe
              ? <><RefreshCw size={15} className={styles.tourne} /> Enregistrement…</>
              : <><Check size={15} /> Enregistrer</>}
          </button>
        </div>
      </Verre>
    </section>
  );
}
