import { Navigate, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Plaque } from "../components/ui/Plaque";
import { BlocJoindre } from "../components/ui/Joindre";
import { useApp } from "../app/useApp";
import { dateCourte, fcfa } from "../lib/utils";

export default function ConfirmationPage() {
  const { derniere, motReservation } = useApp();
  const navigate = useNavigate();

  if (!derniere) return <Navigate to="/" replace />;

  return (
    <section className="vue vue--etroite">
      <div className="succes">
        <span className="succes__rond"><Check size={26} strokeWidth={3} /></span>
        <h2 className="succes__titre">C'est réservé</h2>
        <p className="succes__texte">
          Présentez cette référence au comptoir avec votre permis. Les clés vous attendent le {dateCourte(derniere.depart)} à 08:00.
        </p>
      </div>

      <Verre className="billet">
        <p className="billet__label">Référence de réservation</p>
        <Plaque texte={derniere.ref} taille="l" />
        <div className="billet__cran billet__cran--g" />
        <div className="billet__cran billet__cran--d" />
        <div className="billet__perfo" />
        <div className="billet__infos">
          <div><span>Véhicule</span><strong>{derniere.vehicule.marque} {derniere.vehicule.modele}</strong></div>
          <div><span>Agence</span><strong>{derniere.agence}</strong></div>
          <div><span>Départ</span><strong>{dateCourte(derniere.depart)}</strong></div>
          <div><span>Retour</span><strong>{dateCourte(derniere.retour)}</strong></div>
          <div><span>Durée</span><strong>{derniere.jours} jour{derniere.jours > 1 ? "s" : ""}</strong></div>
          <div><span>Payé</span><strong>{fcfa(derniere.total)}</strong></div>
        </div>
      </Verre>

      <div className="paireBoutons">
        <button className="bouton bouton--fin" onClick={() => navigate("/reservations")}>Voir mes réservations</button>
        <button className="bouton bouton--plein" onClick={() => navigate("/")}>
          Réserver un autre véhicule
        </button>
      </div>

      <BlocJoindre
        titre="Un changement, un retard ?"
        texte="Prévenez-nous dès que possible : la référence de votre réservation est déjà dans le message."
        message={motReservation} />
    </section>
  );
}
