import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, Banknote, ChevronLeft, CreditCard, KeyRound, Lock, MapPin, Smartphone, Ticket,
} from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Plaque } from "../components/ui/Plaque";
import { Visuel } from "../features/vehicule/Visuel";
import { useApp } from "../app/useApp";
import { MOYENS, FRAIS_DOSSIER } from "../lib/mockData";
import { dateCourte, fcfa, nombre } from "../lib/utils";

export default function PaiementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { flotte, chargement, agence, depart, retour, jours, calculPour, moyen, setMoyen, tel, setTel, confirmer } = useApp();

  const choisi = flotte.find((v) => v.id === Number(id));
  if (!choisi) return chargement ? null : <Navigate to="/" replace />;

  const calcul = calculPour(choisi, jours);
  const mobile = moyen === "tmoney" || moyen === "flooz";
  const telValide = !mobile || tel.replace(/\D/g, "").length >= 8;

  const onConfirmer = () => {
    if (!telValide) return;
    confirmer(choisi, jours, calcul);
    navigate("/confirmation");
  };

  return (
    <section className="vue vue--etroite">
      <button className="retour" onClick={() => navigate(`/vehicules/${choisi.id}`)}><ChevronLeft size={16} /> Modifier la location</button>

      <Verre className="bloc">
        <h2 className="bloc__titre">Récapitulatif</h2>
        <div className="recap__tete">
          <div className="recap__vignette"><Visuel v={choisi} hauteur={70} arrondi={12} /></div>
          <div>
            <p className="carte__marque">{choisi.marque}</p>
            <h3 className="carte__modele">{choisi.modele}</h3>
            <Plaque texte={choisi.plaque} taille="s" />
          </div>
        </div>

        <dl className="lignes">
          <div className="ligne"><dt><MapPin size={12} /> Agence</dt><dd>{agence}</dd></div>
          <div className="ligne"><dt><KeyRound size={12} /> Retrait</dt><dd>{dateCourte(depart)} · 08:00</dd></div>
          <div className="ligne"><dt><Ticket size={12} /> Restitution</dt><dd>{dateCourte(retour)} · 18:00</dd></div>
        </dl>

        <div className="separateur" />

        <dl className="lignes">
          <div className="ligne"><dt>{nombre(choisi.prix)} F × {jours} jour{jours > 1 ? "s" : ""}</dt><dd>{fcfa(calcul.base)}</dd></div>
          {calcul.opts.map((o) => (
            <div className="ligne" key={o.id}><dt>{o.label}</dt><dd>{fcfa(o.montant)}</dd></div>
          ))}
          <div className="ligne"><dt>Frais de dossier</dt><dd>{fcfa(FRAIS_DOSSIER)}</dd></div>
        </dl>

        <div className="separateur" />

        <div className="ligne ligne--fort"><dt>À régler maintenant</dt><dd>{fcfa(calcul.total)}</dd></div>
        <p className="caution">
          <Lock size={12} /> Caution de {fcfa(choisi.caution)} bloquée au retrait, restituée au retour du véhicule.
        </p>
      </Verre>

      <Verre className="bloc">
        <h3 className="bloc__sous">Moyen de paiement</h3>
        <div className="moyens">
          {MOYENS.map((m) => {
            const Ico = m.icone;
            return (
              <button key={m.id} className={`moyen ${moyen === m.id ? "moyen--on" : ""}`} onClick={() => setMoyen(m.id)}>
                <Ico size={17} />
                <span className="moyen__label">{m.label}</span>
                <span className="moyen__detail">{m.detail}</span>
              </button>
            );
          })}
        </div>

        {mobile && (
          <>
            <div className="tel">
              <span className="tel__prefixe">+228</span>
              <input className="tel__saisie" inputMode="numeric" placeholder="90 12 34 56"
                value={tel} onChange={(e) => setTel(e.target.value)} />
            </div>
            <p className="mention"><Smartphone size={12} /> Vous recevrez une demande de confirmation sur ce numéro.</p>
          </>
        )}

        {moyen === "carte" && (
          <div className="carteBleue">
            <div className="carteBleue__puce" />
            <p className="carteBleue__num">4 0 2 9 &nbsp; •••• &nbsp; •••• &nbsp; 8 8 1 4</p>
            <div className="carteBleue__pied"><span>TITULAIRE</span><span>12 / 29</span></div>
          </div>
        )}

        {moyen === "especes" && (
          <p className="mention">
            <Banknote size={12} /> Réglez au comptoir le jour du retrait. Munissez-vous d'une pièce d'identité et de votre permis.
          </p>
        )}

        <p className="mention"><Lock size={12} /> Démonstration : aucun paiement n'est réellement effectué.</p>

        <button className="bouton bouton--plein bouton--large" onClick={onConfirmer} disabled={!telValide}>
          {moyen === "especes"
            ? <>Confirmer la réservation <ArrowRight size={16} /></>
            : <><CreditCard size={16} /> Payer {fcfa(calcul.total)}</>}
        </button>
        {!telValide && <p className="erreur">Entrez un numéro à 8 chiffres pour valider le paiement mobile.</p>}
      </Verre>
    </section>
  );
}
