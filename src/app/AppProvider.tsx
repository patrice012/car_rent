import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { CATALOGUE, AGENCES, OPTIONS, FRAIS_DOSSIER } from "../lib/mockData";
import { EN_LIGNE, EMAIL_ADMIN, sb, messageErreur } from "../lib/supabase";
import { dansNJours, dateCourte, nbJours, refReservation, MOT_GENERAL } from "../lib/utils";
import type { Calcul, OptionCalculee, Reservation, Vehicule } from "../types/vehicule";

export interface AppState {
  flotte: Vehicule[];
  setFlotte: React.Dispatch<React.SetStateAction<Vehicule[]>>;
  chargement: boolean;
  panne: string;
  rafraichir: () => Promise<void>;

  categorie: string;
  setCategorie: (v: string) => void;
  recherche: string;
  setRecherche: (v: string) => void;
  agence: string;
  setAgence: (v: string) => void;
  depart: string;
  setDepart: (v: string) => void;
  retour: string;
  setRetour: (v: string) => void;
  jours: number;

  options: string[];
  bascule: (id: string) => void;
  favoris: number[];
  basculeFavori: (id: number) => void;

  moyen: string;
  setMoyen: (v: string) => void;
  tel: string;
  setTel: (v: string) => void;

  reservations: Reservation[];
  derniere: Reservation | null;
  confirmer: (vehicule: Vehicule, jours: number, calcul: Calcul) => Reservation;

  guide: boolean;
  setGuide: (v: boolean) => void;
  etapeGuide: number;
  setEtapeGuide: (v: number) => void;

  session: Session | null;
  admin: boolean;
  connecteNonAdmin: boolean;
  visiteDemo: boolean;
  setVisiteDemo: (v: boolean) => void;
  accesGestion: boolean;
  seDeconnecter: () => Promise<void>;

  /* Le véhicule ouvert par la route courante (/vehicules/:id, .../paiement),
     posé ici pour que le Dock, la Confirmation et le Contact le retrouvent
     sans le recalculer. */
  choisi: Vehicule | null;
  setChoisiId: (id: number | null) => void;
  motVehicule: string;
  motReservation: string;
  calculPour: (v: Vehicule, jours: number) => Calcul;
}

export const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [flotte, setFlotte] = useState<Vehicule[]>(EN_LIGNE ? [] : CATALOGUE);
  const [categorie, setCategorie] = useState("Tout");
  const [recherche, setRecherche] = useState("");
  const [agence, setAgence] = useState(AGENCES[0]);
  const [depart, setDepartRaw] = useState(dansNJours(2));
  const [retour, setRetour] = useState(dansNJours(5));
  const [choisiId, setChoisiId] = useState<number | null>(null);
  /* Aucune option cochée d'avance : le prix affiché est celui qu'on
     annonce dans le catalogue, sans supplément glissé en douce. */
  const [options, setOptions] = useState<string[]>([]);
  const [favoris, setFavoris] = useState<number[]>([4]);
  const [moyen, setMoyen] = useState("tmoney");
  const [tel, setTel] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [derniere, setDerniere] = useState<Reservation | null>(null);
  const [guide, setGuide] = useState(true);
  const [etapeGuide, setEtapeGuide] = useState(0);
  const [session, setSession] = useState<Session | null>(null);
  const [chargement, setChargement] = useState(EN_LIGNE);
  const [panne, setPanne] = useState("");
  /* Uniquement quand le serveur n'est pas configuré : permet de visiter
     l'espace gestion sans rien protéger, pour découvrir l'interface. */
  const [visiteDemo, setVisiteDemo] = useState(false);

  const setDepart = (v: string) => {
    setDepartRaw(v);
    if (v >= retour) setRetour(dansNJours(1));
  };

  /* Le seul juge, c'est le serveur : cette variable ne fait qu'afficher
     ou masquer l'interface. Même forcée à true depuis la console, elle
     n'obtiendrait aucune écriture — la base refuserait. */
  const admin = Boolean(session && EMAIL_ADMIN
    && session.user?.email?.toLowerCase() === EMAIL_ADMIN.toLowerCase());

  /* Un visiteur connecté qui n'est pas l'admin : cas rare mais possible
     si vous ouvrez d'autres comptes un jour. On le lui dit clairement. */
  const connecteNonAdmin = Boolean(session) && !admin;

  /* Qui a le droit de voir l'écran de gestion. En ligne, cela découle de
     la session ; hors ligne, c'est une simple visite sans effet réel. */
  const accesGestion = admin || (!EN_LIGNE && visiteDemo);

  /* ---- Session ---- */
  useEffect(() => {
    if (!sb) return;
    let vivant = true;
    sb.auth.getSession().then(({ data }) => { if (vivant) setSession(data.session); });
    const { data: abo } = sb.auth.onAuthStateChange((_e, s) => {
      if (!vivant) return;
      setSession(s);
      /* On sort de l'écran de connexion dès que la session est ouverte. */
      if (s && location.pathname === "/connexion") navigate("/admin");
      else if (!s && location.pathname === "/admin") navigate("/");
    });
    return () => { vivant = false; abo.subscription.unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- Catalogue ---- */
  const rafraichir = useCallback(async () => {
    if (!sb) return;
    setChargement(true);
    const { data, error } = await sb.from("vehicules").select("*").order("id");
    if (error) setPanne(messageErreur(error.message));
    else { setFlotte(data || []); setPanne(""); }
    setChargement(false);
  }, []);

  useEffect(() => { rafraichir(); }, [rafraichir]);

  const seDeconnecter = async () => {
    await sb?.auth.signOut();
    setVisiteDemo(false);
    navigate("/");
  };

  const jours = nbJours(depart, retour);

  const bascule = (id: string) => setOptions((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const basculeFavori = (id: number) => setFavoris((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const calculPour = useCallback((v: Vehicule, j: number): Calcul => {
    const base = v.prix * j;
    const opts: OptionCalculee[] = OPTIONS.filter((o) => options.includes(o.id))
      .map((o) => ({ ...o, montant: o.parJour ? o.prix * j : o.prix }));
    const sommeOpts = opts.reduce((s, o) => s + o.montant, 0);
    return { base, opts, sommeOpts, total: base + sommeOpts + FRAIS_DOSSIER };
  }, [options]);

  const confirmer = (vehicule: Vehicule, j: number, calcul: Calcul): Reservation => {
    const r: Reservation = {
      ref: refReservation(), vehicule, agence, depart, retour, jours: j,
      options: calcul.opts, total: calcul.total, moyen, cree: new Date().toISOString(),
    };
    setReservations((rs) => [r, ...rs]);
    setDerniere(r);
    return r;
  };

  const choisi = useMemo(() => flotte.find((v) => v.id === choisiId) || null, [flotte, choisiId]);

  /* Messages pré-écrits pour WhatsApp. Chacun part de là où se trouve le
     client : depuis une fiche il contient le véhicule et les dates,
     depuis une confirmation il contient la référence. */
  const motVehicule = useMemo(() => {
    if (!choisi) return MOT_GENERAL;
    return `Bonjour Velum Togo, je souhaite louer la ${choisi.marque} ${choisi.modele}`
      + ` (${choisi.plaque}) du ${dateCourte(depart)} au ${dateCourte(retour)},`
      + ` au départ de ${agence}. Est-elle disponible ?`;
  }, [choisi, depart, retour, agence]);

  const motReservation = derniere
    ? `Bonjour Velum Togo, au sujet de ma réservation ${derniere.ref}`
      + ` — ${derniere.vehicule.marque} ${derniere.vehicule.modele},`
      + ` du ${dateCourte(derniere.depart)} au ${dateCourte(derniere.retour)} :`
    : MOT_GENERAL;

  const value: AppState = {
    flotte, setFlotte, chargement, panne, rafraichir,
    categorie, setCategorie, recherche, setRecherche, agence, setAgence,
    depart, setDepart, retour, setRetour, jours,
    options, bascule, favoris, basculeFavori,
    moyen, setMoyen, tel, setTel,
    reservations, derniere, confirmer,
    guide, setGuide, etapeGuide, setEtapeGuide,
    session, admin, connecteNonAdmin, visiteDemo, setVisiteDemo, accesGestion, seDeconnecter,
    choisi, setChoisiId, motVehicule, motReservation, calculPour,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
