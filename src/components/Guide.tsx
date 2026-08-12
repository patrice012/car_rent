import { ArrowRight, X } from "lucide-react";
import { Verre } from "./ui/Verre";

const ETAPES = [
  { titre: "Posez le cadre", texte: "Dans la capsule en haut, choisissez le point de retrait — aéroport, boulevard du 13 Janvier ou Agoè Assiyéyé — puis les dates. La durée se recalcule seule et pilote tous les prix." },
  { titre: "Filtrez la flotte", texte: "Les puces trient par Citadine, Berline, 4×4, Utilitaire ou Moto. Le champ de recherche accepte une marque ou un modèle ; le cœur met un véhicule de côté." },
  { titre: "Ouvrez une fiche", texte: "« Choisir » affiche les photos, les caractéristiques, le kilométrage inclus et la caution. Vous pouvez y ajouter un chauffeur professionnel si vous préférez ne pas conduire." },
  { titre: "Vérifiez le total", texte: "Le récapitulatif détaille prix × durée, le chauffeur s'il est demandé, et les frais de dossier. La caution est signalée à part : elle est bloquée, puis restituée." },
  { titre: "Payez et gardez la plaque", texte: "T-Money, Flooz, carte bancaire ou espèces à l'agence. La référence s'affiche ensuite en plaque togolaise et vous suit dans « Réservations »." },
  { titre: "Un doute ? Appelez-nous", texte: "L'onglet « Contact » et le bouton vert en haut de l'écran ouvrent WhatsApp ou lancent l'appel. Depuis une fiche véhicule, le message part déjà rempli : modèle, dates et agence." },
];

interface GuideProps {
  etape: number;
  setEtape: (n: number) => void;
  fermer: () => void;
}

export function Guide({ etape, setEtape, fermer }: GuideProps) {
  const e = ETAPES[etape];
  const dernier = etape === ETAPES.length - 1;
  return (
    <div className="voile" role="dialog" aria-modal="true" aria-label="Guide d'utilisation">
      <Verre className="guide">
        <button className="guide__fermer" onClick={fermer} aria-label="Fermer le guide"><X size={16} /></button>
        <p className="guide__compteur">{String(etape + 1).padStart(2, "0")} / {String(ETAPES.length).padStart(2, "0")}</p>
        <h2 className="guide__titre">{e.titre}</h2>
        <p className="guide__texte">{e.texte}</p>
        <div className="guide__points">
          {ETAPES.map((_, i) => (
            <button key={i} className={`point ${i === etape ? "point--actif" : ""}`} onClick={() => setEtape(i)}
              aria-label={`Étape ${i + 1}`} />
          ))}
        </div>
        <div className="guide__actions">
          {etape > 0 && <button className="bouton bouton--fin" onClick={() => setEtape(etape - 1)}>Précédent</button>}
          <button className="bouton bouton--plein" onClick={() => (dernier ? fermer() : setEtape(etape + 1))}>
            {dernier ? "Commencer" : "Suivant"} <ArrowRight size={14} />
          </button>
        </div>
      </Verre>
    </div>
  );
}
