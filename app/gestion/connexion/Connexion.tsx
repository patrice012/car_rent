"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:1271-1359) :
// champs email/mot de passe, bascule afficher/masquer, état d'erreur via
// `messageErreur`, état occupé. Deux adaptations imposées par le passage à
// des routes (le brief de la tâche 15 les demande explicitement) :
// - `abandonner` (fermer l'écran de connexion) devient `router.push("/")` —
//   il n'existe plus d'écran "explorer" partagé vers lequel revenir ;
// - le succès de connexion ne bascule plus tout seul via `onAuthStateChange`
//   (pas d'état de session partagé côté client dans ce portage) : on route
//   explicitement vers `/gestion`, puis `router.refresh()` pour que le layout
//   serveur relise la nouvelle session via les cookies posés par le middleware.
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, RefreshCw, Shield } from "lucide-react";

import { navigateurSupabase } from "@/lib/supabase/client";
import { messageErreur } from "@/lib/flotte";
import Verre from "@/components/ui/Verre";
import styles from "./connexion.module.css";

export default function Connexion() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);

  const abandonner = () => router.push("/");

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    if (occupe) return;
    if (!email.trim() || !motDePasse) {
      setErreur("Renseignez votre email et votre mot de passe.");
      return;
    }
    setOccupe(true);
    setErreur("");
    const sb = navigateurSupabase();
    const { error } = await sb.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: motDePasse,
    });
    if (error) {
      setErreur(messageErreur(error.message));
      setMotDePasse("");
      setOccupe(false);
      return;
    }
    router.push("/gestion");
    router.refresh();
  };

  useEffect(() => {
    const clavier = (e: KeyboardEvent) => { if (e.key === "Escape") abandonner(); };
    window.addEventListener("keydown", clavier);
    return () => window.removeEventListener("keydown", clavier);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className={`vue ${styles["vue--verrou"]}`}>
      <Verre as="form" className={`${styles.verrou} ${erreur ? styles["verrou--erreur"] : ""}`} onSubmit={envoyer}>
        <span className={styles.verrou__ecusson}><Lock size={21} /></span>
        <h2 className={styles.verrou__titre}>Espace gestion</h2>
        <p className={styles.verrou__texte}>
          Réservé au propriétaire de l&apos;agence. Connectez-vous avec votre adresse email.
        </p>

        <label className={`${styles.fchamp} ${styles["fchamp--large"]}`}>
          <span className={styles.fchamp__label}>Adresse email</span>
          <span className={`${styles.fsaisie} ${styles["fsaisie--orne"]}`}>
            <Mail size={15} />
            <input type="email" autoComplete="username" autoFocus
              placeholder="vous@exemple.com" value={email}
              onChange={(e) => { setEmail(e.target.value); setErreur(""); }} />
          </span>
        </label>

        <label className={`${styles.fchamp} ${styles["fchamp--large"]}`}>
          <span className={styles.fchamp__label}>Mot de passe</span>
          <span className={`${styles.fsaisie} ${styles["fsaisie--orne"]}`}>
            <KeyRound size={15} />
            <input type={visible ? "text" : "password"} autoComplete="current-password"
              placeholder="********" value={motDePasse}
              onChange={(e) => { setMotDePasse(e.target.value); setErreur(""); }} />
            <button type="button" className={styles.fsaisie__oeil} onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
              {visible ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </span>
        </label>

        <p className={styles.verrou__message}>{erreur || " "}</p>

        <div className={styles.factions}>
          <button type="button" className={`${styles.bouton} ${styles["bouton--fin"]}`} onClick={abandonner}>Annuler</button>
          <button type="submit" className={`${styles.bouton} ${styles["bouton--plein"]}`} disabled={occupe}>
            {occupe
              ? <><RefreshCw size={15} className={styles.tourne} /> Connexion…</>
              : <>Se connecter <ArrowRight size={15} /></>}
          </button>
        </div>

        <p className={styles.verrou__pied}>
          <Shield size={12} /> Le serveur vérifie votre identité. Toute modification venant
          d&apos;une autre adresse est refusée, quel que soit le navigateur utilisé.
        </p>
      </Verre>
    </section>
  );
}
