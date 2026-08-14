"use client";

// La source gardait dates, agence, options et moyen de paiement dans l'état
// racine de `Velum` (`SOURCE:624-634`) et affichait tour à tour l'écran
// « vehicule » (choix des dates/options, `SOURCE:966-1007`) puis l'écran
// « paiement » (récapitulatif + moyen de paiement, `SOURCE:1038-1116`). La
// tâche 11 a réduit la fiche véhicule à un simple lien vers cette route ; les
// deux écrans fusionnent donc ici en un seul formulaire, seule façon de
// reproduire le parcours complet sans état partagé entre pages.
//
// Écart nécessaire au découpage en routes : la source choisissait l'agence
// sur l'écran « explorer » (`SOURCE:812-818`) et la portait jusqu'ici via
// l'état racine ; cette route étant atteignable directement depuis la fiche
// véhicule (sans passer par l'explorateur), l'agence est désormais un champ
// local de ce formulaire, avec le même défaut `AGENCES[0]` (`SOURCE:626`) et
// le même sélecteur (`SOURCE:813-818`).
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CreditCard, KeyRound, Lock, MapPin, Star, Ticket } from "lucide-react";

import Verre from "@/components/ui/Verre";
import Plaque from "@/components/vehicule/Plaque";
import Visuel from "@/components/vehicule/Visuel";
import ChoixMoyen from "@/components/reservation/ChoixMoyen";
import Options from "@/components/reservation/Options";
import Recapitulatif from "@/components/reservation/Recapitulatif";
import { calculPrix, refReservation } from "@/lib/domaine";
import { dansNJours, dateCourte, fcfa, iso, nbJours } from "@/lib/format";
import { AGENCES } from "@/lib/constantes";
import { ajouterReservation } from "@/lib/reservations";
import type { Moyen, Vehicule } from "@/lib/types";

import styles from "./page.module.css";

export type ProprietesFormulaireReservation = { vehicule: Vehicule };

export default function FormulaireReservation({ vehicule }: ProprietesFormulaireReservation) {
  const router = useRouter();

  // Défauts identiques à la source (`SOURCE:626-628`) : deux jours avant le
  // départ le plus tôt possible, cinq jours de location.
  const [agence, setAgence] = useState<string>(AGENCES[0]);
  const [depart, setDepart] = useState(dansNJours(2));
  const [retour, setRetour] = useState(dansNJours(5));
  const [options, setOptions] = useState<string[]>([]);
  const [moyen, setMoyen] = useState<Moyen["id"]>("tmoney");
  const [tel, setTel] = useState("");

  const jours = nbJours(depart, retour);
  const calcul = calculPrix(vehicule.prix, jours, options);

  // Extrait verbatim de SOURCE:753-754.
  const mobile = moyen === "tmoney" || moyen === "flooz";
  const telValide = !mobile || tel.replace(/\D/g, "").length >= 8;

  // Le bouton de confirmation n'est pas un `submit` (SOURCE:770), donc
  // l'attribut `min` du champ « Retour » ne suffit pas à empêcher une date
  // antérieure au départ si celui-ci change après coup : contrôle explicite.
  const datesValides = retour >= depart;

  // Reproduit `confirmer` de SOURCE:760-770 : construit la réservation,
  // la stocke (`ajouterReservation`, `lib/reservations.ts`), puis navigue
  // vers la confirmation au lieu de changer d'écran interne.
  const confirmer = () => {
    if (!telValide || !datesValides) return;
    const r = {
      ref: refReservation(),
      vehicule,
      agence,
      depart,
      retour,
      jours,
      options: calcul.opts,
      total: calcul.total,
      moyen,
      cree: new Date().toISOString(),
    };
    ajouterReservation(r);
    router.push(`/reserver/${vehicule.id}/confirmation?ref=${r.ref}`);
  };

  return (
    <>
      <Verre className={styles.bloc}>
        <p className={styles.bloc__marque}>{vehicule.marque}</p>
        <h2 className={styles.bloc__titre}>{vehicule.modele}</h2>
        <div className={styles.bloc__meta}>
          <Plaque texte={vehicule.plaque} taille="m" />
          <span className={styles.etoile}><Star size={12} fill="currentColor" /> {vehicule.note.toFixed(1)} · {vehicule.avis} avis</span>
        </div>

        <label className={styles.champ}>
          <span className={styles.champ__label}><MapPin size={12} /> Agence de départ</span>
          <select className={styles.champ__saisie} value={agence} onChange={(e) => setAgence(e.target.value)}>
            {AGENCES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>

        <div className={styles.periode}>
          <label className={styles.champ}>
            <span className={styles.champ__label}>Départ</span>
            <input type="date" className={styles.champ__saisie} value={depart} min={iso(new Date())}
              onChange={(e) => setDepart(e.target.value)} />
          </label>
          <span className={styles.periode__fleche}><ArrowRight size={14} /></span>
          <label className={styles.champ}>
            <span className={styles.champ__label}>Retour</span>
            <input type="date" className={styles.champ__saisie} value={retour} min={depart}
              onChange={(e) => setRetour(e.target.value)} />
          </label>
        </div>
        <p className={styles.periode__note}><MapPin size={12} /> {agence} · {jours} jour{jours > 1 ? "s" : ""} de location</p>
      </Verre>

      <Options ids={options} onChange={setOptions} />

      <Verre className={styles.bloc}>
        <h2 className={styles.bloc__titre}>Récapitulatif</h2>
        <div className={styles.recap__tete}>
          <div className={styles.recap__vignette}><Visuel v={vehicule} hauteur={70} arrondi={12} /></div>
          <div>
            <p className={styles.carte__marque}>{vehicule.marque}</p>
            <h3 className={styles.carte__modele}>{vehicule.modele}</h3>
            <Plaque texte={vehicule.plaque} taille="s" />
          </div>
        </div>

        <dl className={styles.lignes}>
          <div className={styles.ligne}><dt><MapPin size={12} /> Agence</dt><dd>{agence}</dd></div>
          <div className={styles.ligne}><dt><KeyRound size={12} /> Retrait</dt><dd>{dateCourte(depart)} · 08:00</dd></div>
          <div className={styles.ligne}><dt><Ticket size={12} /> Restitution</dt><dd>{dateCourte(retour)} · 18:00</dd></div>
        </dl>

        <div className={styles.separateur} />

        <Recapitulatif calcul={calcul} jours={jours} />

        <p className={styles.caution}>
          <Lock size={12} /> Caution de {fcfa(vehicule.caution)} bloquée au retrait, restituée au retour du véhicule.
        </p>
      </Verre>

      <Verre className={styles.bloc}>
        <ChoixMoyen moyen={moyen} onChange={setMoyen} tel={tel} onTel={setTel} />

        <p className={styles.mention}><Lock size={12} /> Démonstration : aucun paiement n&apos;est réellement effectué.</p>

        <button
          type="button"
          className={`${styles.bouton} ${styles["bouton--plein"]} ${styles["bouton--large"]}`}
          onClick={confirmer}
          disabled={!telValide || !datesValides}
        >
          {moyen === "especes"
            ? <>Confirmer la réservation <ArrowRight size={16} /></>
            : <><CreditCard size={16} /> Payer {fcfa(calcul.total)}</>}
        </button>
        {!datesValides && <p className={styles.erreur}>La date de retour doit être postérieure ou égale à la date de départ.</p>}
        {datesValides && !telValide && <p className={styles.erreur}>Entrez un numéro à 8 chiffres pour valider le paiement mobile.</p>}
      </Verre>
    </>
  );
}
