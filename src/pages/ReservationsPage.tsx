import { useNavigate } from "react-router-dom";
import { Ticket } from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Plaque } from "../components/ui/Plaque";
import { Visuel } from "../features/vehicule/Visuel";
import { useApp } from "../app/useApp";
import { dateCourte, nombre } from "../lib/utils";

export default function ReservationsPage() {
  const { reservations } = useApp();
  const navigate = useNavigate();

  return (
    <section className="vue vue--etroite">
      <h1 className="titre titre--petit">Mes réservations</h1>
      {reservations.length === 0 ? (
        <Verre className="vide">
          <Ticket size={22} />
          <p className="vide__titre">Rien de réservé pour l'instant</p>
          <p className="vide__texte">Choisissez un véhicule et vos dates : la réservation apparaîtra ici.</p>
          <button className="bouton bouton--plein" onClick={() => navigate("/")}>Explorer la flotte</button>
        </Verre>
      ) : (
        reservations.map((r) => (
          <Verre key={r.ref} className="reservation">
            <div className="reservation__scene"><Visuel v={r.vehicule} hauteur={64} arrondi={12} /></div>
            <div className="reservation__corps">
              <h3 className="carte__modele">{r.vehicule.marque} {r.vehicule.modele}</h3>
              <p className="reservation__dates">{dateCourte(r.depart)} → {dateCourte(r.retour)} · {r.agence}</p>
              <Plaque texte={r.ref} taille="s" tonalite="sombre" />
            </div>
            <p className="reservation__prix">{nombre(r.total)}<em>F CFA</em></p>
          </Verre>
        ))
      )}
    </section>
  );
}
