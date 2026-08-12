import { Navigate } from "react-router-dom";
import { LogOut, ShieldAlert } from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Admin } from "../features/admin/Admin";
import { useApp } from "../app/useApp";

export default function AdminPage() {
  const { accesGestion, connecteNonAdmin, flotte, setFlotte, rafraichir, chargement, panne, session, seDeconnecter } = useApp();

  if (accesGestion) {
    return (
      <Admin flotte={flotte} setFlotte={setFlotte} rafraichir={rafraichir}
        chargement={chargement} panne={panne} email={session?.user?.email}
        seDeconnecter={seDeconnecter} />
    );
  }

  if (connecteNonAdmin) {
    return (
      <section className="vue vue--etroite">
        <Verre className="bloc avertissement avertissement--securite">
          <ShieldAlert size={16} />
          <p>
            Vous êtes connecté en tant que <strong>{session!.user.email}</strong>, mais cette
            adresse n'est pas celle de l'administrateur. Le serveur refusera toute
            modification du catalogue.
          </p>
        </Verre>
        <div className="factions">
          <button className="bouton bouton--fin" onClick={seDeconnecter}>
            <LogOut size={15} /> Se déconnecter
          </button>
        </div>
      </section>
    );
  }

  return <Navigate to="/connexion" replace />;
}
