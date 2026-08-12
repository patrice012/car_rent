import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, Briefcase, ChevronLeft, Check, Fuel, Gauge, Lock, MapPin,
  Route, Snowflake, Star, Users, Zap,
} from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Plaque } from "../components/ui/Plaque";
import { BlocJoindre } from "../components/ui/Joindre";
import { Galerie } from "../features/vehicule/Galerie";
import { useApp } from "../app/useApp";
import { OPTIONS } from "../lib/mockData";
import { fcfa, iso, nombre } from "../lib/utils";

export default function VehiculePage() {
  const { id } = useParams();
  const { flotte, chargement, agence, depart, setDepart, retour, setRetour, jours,
    options, bascule, calculPour, motVehicule } = useApp();
  const navigate = useNavigate();

  const choisi = flotte.find((v) => v.id === Number(id));
  if (!choisi) return chargement ? null : <Navigate to="/" replace />;

  const calcul = calculPour(choisi, jours);

  return (
    <section className="vue">
      <button className="retour" onClick={() => navigate("/")}><ChevronLeft size={16} /> Tous les véhicules</button>

      <div className="fiche">
        <Verre className="fiche__scene">
          <span className="badge">{choisi.cat}</span>
          <Galerie v={choisi} />
          <p className="accroche">{choisi.accroche}</p>
          <div className="attributs">
            <div className="attribut"><Users size={14} /><span>{choisi.places} places</span></div>
            <div className="attribut"><Briefcase size={14} /><span>{choisi.bagages} bagages</span></div>
            <div className="attribut"><Gauge size={14} /><span>Boîte {choisi.boite.toLowerCase()}</span></div>
            <div className="attribut"><Fuel size={14} /><span>{choisi.energie}</span></div>
            <div className="attribut"><Zap size={14} /><span>{choisi.puissance}</span></div>
            <div className="attribut"><Route size={14} /><span>{choisi.km}</span></div>
            <div className="attribut"><Snowflake size={14} /><span>{choisi.clim ? "Climatisation" : "Sans clim"}</span></div>
            <div className="attribut"><Lock size={14} /><span>Caution {nombre(choisi.caution)} F</span></div>
          </div>
        </Verre>

        <div className="fiche__colonne">
          <Verre className="bloc">
            <p className="bloc__marque">{choisi.marque}</p>
            <h2 className="bloc__titre">{choisi.modele}</h2>
            <div className="bloc__meta">
              <Plaque texte={choisi.plaque} taille="m" />
              <span className="etoile"><Star size={12} fill="currentColor" /> {choisi.note.toFixed(1)} · {choisi.avis} avis</span>
            </div>

            <div className="periode">
              <label className="champ">
                <span className="champ__label">Départ</span>
                <input type="date" className="champ__saisie" value={depart} min={iso(new Date())}
                  onChange={(e) => setDepart(e.target.value)} />
              </label>
              <span className="periode__fleche"><ArrowRight size={14} /></span>
              <label className="champ">
                <span className="champ__label">Retour</span>
                <input type="date" className="champ__saisie" value={retour} min={depart}
                  onChange={(e) => setRetour(e.target.value)} />
              </label>
            </div>
            <p className="periode__note"><MapPin size={12} /> {agence} · {jours} jour{jours > 1 ? "s" : ""} de location</p>
          </Verre>

          {/* Plus aucune option un jour ? Le bloc disparaît au lieu
              d'afficher un cadre vide. */}
          {OPTIONS.length > 0 && (
          <Verre className="bloc">
            <h3 className="bloc__sous">Ajoutez ce dont vous avez besoin</h3>
            <div className="options">
              {OPTIONS.map((o) => {
                const on = options.includes(o.id);
                const Ico = o.icone;
                return (
                  <button key={o.id} className={`option ${on ? "option--on" : ""}`} onClick={() => bascule(o.id)}>
                    <span className="option__ico"><Ico size={15} /></span>
                    <span className="option__texte">
                      <span className="option__label">{o.label}</span>
                      <span className="option__detail">{o.detail}</span>
                    </span>
                    <span className="option__prix">{nombre(o.prix)} F{o.parJour ? " / j" : ""}</span>
                    <span className="option__coche">{on && <Check size={13} strokeWidth={3} />}</span>
                  </button>
                );
              })}
            </div>
          </Verre>
          )}

          <Verre className="bloc bloc--total">
            <div className="total">
              <div>
                <p className="total__label">Total pour {jours} jour{jours > 1 ? "s" : ""}</p>
                <p className="total__valeur">{fcfa(calcul.total)}</p>
              </div>
              <button className="bouton bouton--plein" onClick={() => navigate(`/vehicules/${choisi.id}/paiement`)}>
                Passer au paiement <ArrowRight size={15} />
              </button>
            </div>
          </Verre>

          <BlocJoindre
            titre="Une question avant de réserver ?"
            texte={`Le message est déjà rédigé : ${choisi.marque} ${choisi.modele}, vos dates et l'agence. Vous n'avez qu'à l'envoyer.`}
            message={motVehicule} />
        </div>
      </div>
    </section>
  );
}
