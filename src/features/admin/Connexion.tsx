import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, RefreshCw, Shield } from "lucide-react";
import { Verre } from "../../components/ui/Verre";
import { sb, messageErreur } from "../../lib/supabase";

export function Connexion({ abandonner }: { abandonner: () => void }) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (occupe) return;
    if (!email.trim() || !motDePasse) {
      setErreur("Renseignez votre email et votre mot de passe.");
      return;
    }
    setOccupe(true);
    setErreur("");
    const { error } = await sb!.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: motDePasse,
    });
    /* En cas de succès, onAuthStateChange bascule l'écran tout seul. */
    if (error) {
      setErreur(messageErreur(error.message));
      setMotDePasse("");
      setOccupe(false);
    }
  };

  useEffect(() => {
    const clavier = (e: KeyboardEvent) => { if (e.key === "Escape") abandonner(); };
    window.addEventListener("keydown", clavier);
    return () => window.removeEventListener("keydown", clavier);
  }, [abandonner]);

  return (
    <section className="vue vue--verrou">
      <Verre as="form" className={`verrou ${erreur ? "verrou--erreur" : ""}`} onSubmit={envoyer}>
        <span className="verrou__ecusson"><Lock size={21} /></span>
        <h2 className="verrou__titre">Espace gestion</h2>
        <p className="verrou__texte">
          Réservé au propriétaire de l'agence. Connectez-vous avec votre adresse email.
        </p>

        <label className="fchamp fchamp--large">
          <span className="fchamp__label">Adresse email</span>
          <span className="fsaisie fsaisie--orne">
            <Mail size={15} />
            <input type="email" autoComplete="username" autoFocus
              placeholder="vous@exemple.com" value={email}
              onChange={(e) => { setEmail(e.target.value); setErreur(""); }} />
          </span>
        </label>

        <label className="fchamp fchamp--large">
          <span className="fchamp__label">Mot de passe</span>
          <span className="fsaisie fsaisie--orne">
            <KeyRound size={15} />
            <input type={visible ? "text" : "password"} autoComplete="current-password"
              placeholder="********" value={motDePasse}
              onChange={(e) => { setMotDePasse(e.target.value); setErreur(""); }} />
            <button type="button" className="fsaisie__oeil" onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
              {visible ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </span>
        </label>

        <p className="verrou__message">{erreur || " "}</p>

        <div className="factions">
          <button type="button" className="bouton bouton--fin" onClick={abandonner}>Annuler</button>
          <button type="submit" className="bouton bouton--plein" disabled={occupe}>
            {occupe
              ? <><RefreshCw size={15} className="tourne" /> Connexion…</>
              : <>Se connecter <ArrowRight size={15} /></>}
          </button>
        </div>

        <p className="verrou__pied">
          <Shield size={12} /> Le serveur vérifie votre identité. Toute modification venant
          d'une autre adresse est refusée, quel que soit le navigateur utilisé.
        </p>
      </Verre>
    </section>
  );
}
