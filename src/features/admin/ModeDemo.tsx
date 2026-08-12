import { AlertTriangle, ArrowRight, CloudOff } from "lucide-react";
import { Verre } from "../../components/ui/Verre";

/** Affiché à la place de la connexion tant que les clés ne sont pas
    renseignées, pour que l'écran ne reste pas muet. */
export function ModeDemo({ retour, visiter }: { retour: () => void; visiter: () => void }) {
  return (
    <section className="vue vue--verrou">
      <Verre className="verrou">
        <span className="verrou__ecusson"><CloudOff size={21} /></span>
        <h2 className="verrou__titre">Serveur non configuré</h2>
        <p className="verrou__texte">
          L'application tourne en démonstration : le catalogue est celui écrit dans le
          fichier et rien n'est enregistré. Pour que l'espace gestion soit réservé à votre
          adresse email, renseignez <code>SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code> et
          <code> EMAIL_ADMIN</code> en haut du fichier, puis exécutez le script SQL fourni
          dans votre projet Supabase.
        </p>
        <div className="factions">
          <button className="bouton bouton--fin" onClick={visiter}>Visiter quand même</button>
          <button className="bouton bouton--plein" onClick={retour}>
            Retour au catalogue <ArrowRight size={15} />
          </button>
        </div>
        <p className="verrou__pied">
          <AlertTriangle size={12} /> « Visiter quand même » ouvre l'interface de gestion
          sans aucune protection, pour la découvrir. Ne publiez jamais le site dans cet état.
        </p>
      </Verre>
    </section>
  );
}
