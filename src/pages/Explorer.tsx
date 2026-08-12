import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle, ArrowRight, Briefcase, Clock, Fuel, Gauge, Heart, Images,
  MapPin, Route, Search, SlidersHorizontal, Star, Users, X, Zap,
} from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Plaque } from "../components/ui/Plaque";
import { BlocJoindre } from "../components/ui/Joindre";
import { Visuel } from "../features/vehicule/Visuel";
import { useApp } from "../app/useApp";
import { AGENCES, CATEGORIES } from "../lib/mockData";
import { dateCourte, iso, nombre, photosDe, MOT_GENERAL } from "../lib/utils";

export default function Explorer() {
  const {
    flotte, chargement, panne, rafraichir,
    categorie, setCategorie, recherche, setRecherche,
    agence, setAgence, depart, setDepart, retour, setRetour, jours,
    favoris, basculeFavori,
  } = useApp();
  const navigate = useNavigate();

  const liste = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return flotte.filter((v) => {
      const okCat = categorie === "Tout" || v.cat === categorie;
      const okQ = !q || `${v.marque} ${v.modele} ${v.cat}`.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [flotte, categorie, recherche]);

  return (
    <section className="vue">
      <h1 className="titre">
        Le volant vous attend.<br />
        <span className="titre__doux">Partout dans le Grand Lomé, dès le {dateCourte(depart)}.</span>
      </h1>

      <Verre className="capsule">
        <label className="champ">
          <span className="champ__label"><MapPin size={12} /> Agence de départ</span>
          <select className="champ__saisie" value={agence} onChange={(e) => setAgence(e.target.value)}>
            {AGENCES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <span className="capsule__sep" />
        <label className="champ champ--court">
          <span className="champ__label">Départ</span>
          <input type="date" className="champ__saisie" value={depart} min={iso(new Date())}
            onChange={(e) => setDepart(e.target.value)} />
        </label>
        <span className="capsule__sep" />
        <label className="champ champ--court">
          <span className="champ__label">Retour</span>
          <input type="date" className="champ__saisie" value={retour} min={depart}
            onChange={(e) => setRetour(e.target.value)} />
        </label>
        <div className="capsule__duree"><Clock size={13} /> {jours} j</div>
      </Verre>

      <div className="filtres">
        <Verre className="chercher">
          <Search size={15} />
          <input className="chercher__saisie" placeholder="Marque ou modèle…" value={recherche}
            onChange={(e) => setRecherche(e.target.value)} />
          {recherche && (
            <button className="chercher__vider" onClick={() => setRecherche("")} aria-label="Effacer">
              <X size={13} />
            </button>
          )}
        </Verre>
        <div className="puces">
          {CATEGORIES.map((c) => (
            <button key={c} className={`puce ${categorie === c ? "puce--active" : ""}`} onClick={() => setCategorie(c)}>
              {c === "Moto" && <Zap size={12} />}
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="compte">
        <SlidersHorizontal size={12} />
        {chargement
          ? "Chargement du catalogue…"
          : `${liste.length} véhicule${liste.length > 1 ? "s" : ""} disponible${liste.length > 1 ? "s" : ""} · ${agence}`}
      </p>

      {panne && (
        <Verre className="bloc avertissement">
          <AlertTriangle size={16} />
          <p>
            Le catalogue n'a pas pu être chargé. {panne}
            <button className="lienTexte" onClick={rafraichir}>Réessayer</button>
          </p>
        </Verre>
      )}

      {chargement ? (
        <div className="grille">
          {[0, 1, 2, 3].map((i) => <div key={i} className="squelette" />)}
        </div>
      ) : liste.length === 0 ? (
        <Verre className="vide">
          <Route size={22} />
          <p className="vide__titre">
            {flotte.length === 0 ? "Le catalogue est vide" : "Aucun véhicule sur ces critères"}
          </p>
          <p className="vide__texte">
            {flotte.length === 0
              ? "Aucun véhicule n'a encore été publié. Connectez-vous à l'espace gestion pour en ajouter."
              : "Élargissez la catégorie ou effacez la recherche pour voir toute la flotte."}
          </p>
          {flotte.length > 0 && (
            <button className="bouton bouton--fin" onClick={() => { setCategorie("Tout"); setRecherche(""); }}>
              Voir toute la flotte
            </button>
          )}
        </Verre>
      ) : (
        <div className="grille">
          {liste.map((v, i) => (
            <Verre key={v.id} className="carte" style={{ animationDelay: `${i * 50}ms` }}>
              <button className={`coeur ${favoris.includes(v.id) ? "coeur--on" : ""}`}
                onClick={() => basculeFavori(v.id)} aria-label="Mettre en favori">
                <Heart size={15} fill={favoris.includes(v.id) ? "currentColor" : "none"} />
              </button>

              <div className="carte__scene">
                <Visuel v={v} hauteur={132} />
                {photosDe(v).length > 1 && (
                  <span className="carte__photos">
                    <Images size={11} /> {photosDe(v).length}
                  </span>
                )}
              </div>

              <div className="carte__corps">
                <div className="carte__ligne">
                  <div>
                    <p className="carte__marque">{v.marque}</p>
                    <h3 className="carte__modele">{v.modele}</h3>
                  </div>
                  <span className="etoile"><Star size={12} fill="currentColor" /> {v.note.toFixed(1)}</span>
                </div>

                <Plaque texte={v.plaque} taille="s" />

                <ul className="specs">
                  <li><Users size={12} /> {v.places}</li>
                  <li><Briefcase size={12} /> {v.bagages}</li>
                  <li><Gauge size={12} /> {v.boite}</li>
                  <li><Fuel size={12} /> {v.energie}</li>
                </ul>

                <div className="carte__pied">
                  <p className="prix"><strong>{nombre(v.prix)}</strong><span>F CFA / jour</span></p>
                  <button className="bouton" onClick={() => navigate(`/vehicules/${v.id}`)}>
                    Choisir <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </Verre>
          ))}
        </div>
      )}

      <BlocJoindre
        titre="Vous hésitez ? Demandez-nous."
        texte="Un véhicule qui n'apparaît pas, une longue durée, un retrait à votre hôtel ou à votre bureau : dites-le-nous, on s'arrange."
        message={MOT_GENERAL} />
    </section>
  );
}
