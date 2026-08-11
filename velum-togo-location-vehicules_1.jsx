import React, { useState, useEffect, useRef, useMemo, useCallback, useId } from "react";
import {
  Search, MapPin, Star, Users, Fuel, Gauge, ChevronLeft, Check, Car,
  Heart, Zap, Briefcase, Shield, CreditCard, Clock, Smartphone,
  ArrowRight, X, Sparkles, HelpCircle, Ticket, Snowflake, KeyRound,
  SlidersHorizontal, Route, Lock, Banknote, UserRound,
  ImagePlus, Pencil, Trash2, Plus, Download, AlertTriangle, ImageOff,
  ShieldAlert, Mail, LogOut, RefreshCw, Eye, EyeOff, CloudOff,
  ChevronRight, Maximize2, Images, Phone, MessageSquare, Copy,
} from "lucide-react";
import { createPortal } from "react-dom";
import { createClient } from "@supabase/supabase-js";

/* ------------------------------------------------------------------ */
/*  Catalogue initial                                                  */
/*  photos : liste d'adresses d'images. La première sert de couverture.*/
/*  Liste vide -> silhouette dessinée.                                 */
/* ------------------------------------------------------------------ */

const CATALOGUE = [
  {
    id: 1, marque: "Kia", modele: "Picanto", cat: "Citadine", forme: "berline", photo: "",
    prix: 18000, caution: 150000, note: 4.5, avis: 168, places: 4, bagages: 1,
    boite: "Manuelle", energie: "Essence", puissance: "84 ch", km: "200 km / jour",
    plaque: "2418-AC", clim: true, teinte: "#6C7BFF", teinte2: "#A6AFFF",
    accroche: "Se faufile dans Assigamé et se gare devant le Grand Marché.",
  },
  {
    id: 2, marque: "Toyota", modele: "Yaris", cat: "Citadine", forme: "berline", photo: "",
    prix: 22000, caution: 150000, note: 4.6, avis: 241, places: 5, bagages: 2,
    boite: "Auto", energie: "Essence", puissance: "101 ch", km: "200 km / jour",
    plaque: "5106-TD", clim: true, teinte: "#2FBF71", teinte2: "#8BEFB8",
    accroche: "Sobre à la pompe : Lomé–Aného aller-retour sur un demi-réservoir.",
  },
  {
    id: 3, marque: "Hyundai", modele: "Accent", cat: "Berline", forme: "berline", photo: "",
    prix: 28000, caution: 200000, note: 4.4, avis: 97, places: 5, bagages: 3,
    boite: "Auto", energie: "Essence", puissance: "123 ch", km: "250 km / jour",
    plaque: "3372-BK", clim: true, teinte: "#8DA2C0", teinte2: "#D3DEF0",
    accroche: "Coffre profond, suspension souple : la N1 jusqu'à Atakpamé sans fatigue.",
  },
  {
    id: 4, marque: "Toyota", modele: "Corolla", cat: "Berline", forme: "berline", photo: "",
    prix: 32000, caution: 200000, note: 4.8, avis: 312, places: 5, bagages: 3,
    boite: "Auto", energie: "Essence", puissance: "132 ch", km: "250 km / jour",
    plaque: "7845-LM", clim: true, teinte: "#6C7BFF", teinte2: "#B8C0FF",
    accroche: "La valeur sûre des routes togolaises. Un mécanicien la connaît partout.",
  },
  {
    id: 5, marque: "Toyota", modele: "RAV4", cat: "4×4", forme: "suv", photo: "",
    prix: 55000, caution: 350000, note: 4.7, avis: 143, places: 5, bagages: 4,
    boite: "Auto", energie: "Essence", puissance: "175 ch", km: "300 km / jour",
    plaque: "1290-KR", clim: true, teinte: "#2FBF71", teinte2: "#9CF0C4",
    accroche: "Garde au sol suffisante pour les pistes de la région des Plateaux.",
  },
  {
    id: 6, marque: "Toyota", modele: "Hilux double cabine", cat: "4×4", forme: "pickup", photo: "",
    prix: 70000, caution: 400000, note: 4.6, avis: 88, places: 5, bagages: 6,
    boite: "Manuelle", energie: "Diesel", puissance: "150 ch", km: "300 km / jour",
    plaque: "6034-DP", clim: true, teinte: "#C4703A", teinte2: "#F0B183",
    accroche: "Benne bâchée et 4×4 enclenchable : chantier le matin, famille le soir.",
  },
  {
    id: 7, marque: "Toyota", modele: "Hiace 15 places", cat: "Utilitaire", forme: "van", photo: "",
    prix: 75000, caution: 400000, note: 4.5, avis: 76, places: 15, bagages: 10,
    boite: "Manuelle", energie: "Diesel", puissance: "136 ch", km: "300 km / jour",
    plaque: "4517-HV", clim: true, teinte: "#8DA2C0", teinte2: "#C9D6E8",
    accroche: "Toute l'équipe monte à Kara dans un seul véhicule.",
  },
  {
    id: 8, marque: "Toyota", modele: "Land Cruiser Prado", cat: "4×4", forme: "suv", photo: "",
    prix: 95000, caution: 500000, note: 4.9, avis: 64, places: 7, bagages: 5,
    boite: "Auto", energie: "Diesel", puissance: "204 ch", km: "300 km / jour",
    plaque: "8862-GN", clim: true, teinte: "#FFA94D", teinte2: "#FFD9A6",
    accroche: "Dapaong et les pistes de la Kéran, même en pleine saison des pluies.",
  },
  {
    id: 9, marque: "Mercedes-Benz", modele: "Classe E", cat: "Berline", forme: "sport", photo: "",
    prix: 120000, caution: 750000, note: 5.0, avis: 39, places: 5, bagages: 3,
    boite: "Auto", energie: "Essence", puissance: "258 ch", km: "250 km / jour",
    plaque: "9901-ML", clim: true, teinte: "#FFA94D", teinte2: "#FFE7C4",
    accroche: "Pour un mariage à Lomé ou une délégation à recevoir à l'aéroport.",
  },
  {
    id: 10, marque: "Apsonic", modele: "AP 125", cat: "Moto", forme: "moto", photo: "",
    prix: 8000, caution: 50000, note: 4.3, avis: 205, places: 2, bagages: 1,
    boite: "Manuelle", energie: "Essence", puissance: "125 cm³", km: "Kilométrage illimité",
    plaque: "3208-ZM", clim: false, teinte: "#E0554A", teinte2: "#FFA79E",
    accroche: "Le moyen le plus rapide de traverser Lomé aux heures de pointe.",
  },
];

const CATEGORIES = ["Tout", "Citadine", "Berline", "4×4", "Utilitaire", "Moto"];
const CATS_SAISIE = CATEGORIES.slice(1);

const FORMES = [
  { id: "berline", label: "Berline / citadine" },
  { id: "suv", label: "SUV / 4×4" },
  { id: "pickup", label: "Pick-up" },
  { id: "van", label: "Minibus / utilitaire" },
  { id: "sport", label: "Silhouette basse" },
  { id: "moto", label: "Moto" },
];

/* Le Grand Lomé, et rien d'autre : on ne promet pas un comptoir là où
   il n'y en a pas. Le client peut toujours rouler jusqu'à Kara, mais
   il prend et rend le véhicule ici. */
const AGENCES = [
  "Lomé — Aéroport Gnassingbé Eyadéma",
  "Lomé — Boulevard du 13 Janvier",
  "Lomé — Agoè Assiyéyé",
];

const OPTIONS = [
  { id: "chauffeur", label: "Chauffeur professionnel", detail: "Connaît les axes Lomé–Kara–Dapaong", prix: 15000, parJour: true, icone: UserRound },
];

const MOYENS = [
  { id: "tmoney", label: "T-Money", detail: "Togocom", icone: Smartphone },
  { id: "flooz", label: "Flooz", detail: "Moov Africa", icone: Smartphone },
  { id: "carte", label: "Carte bancaire", detail: "Visa · Mastercard", icone: CreditCard },
  { id: "especes", label: "Espèces à l'agence", detail: "Au retrait du véhicule", icone: Banknote },
];

const FRAIS_DOSSIER = 5000;

/* ------------------------------------------------------------------ */
/*  Nous joindre                                                       */
/* ------------------------------------------------------------------ */

/* Vos vrais numéros vont ici. Écrivez-les au format international :
   l'indicatif du Togo (+228) suivi des huit chiffres, sans le zéro.
   Les espaces sont autorisés, ils ne servent qu'à la lecture — le code
   les retire avant de fabriquer les liens.

   Le même numéro peut servir aux deux lignes. S'il diffère, mettez
   dans « whatsapp » celui du téléphone où le compte WhatsApp est
   installé, sinon la conversation n'aboutira nulle part. */
const CONTACT = {
  appel:    "+228 90 00 00 00",
  whatsapp: "+228 90 00 00 00",
  horaires: "Tous les jours, de 7 h à 21 h",
};

/* tel: accepte le +, wa.me exige des chiffres seuls. */
const lienAppel = () => `tel:${CONTACT.appel.replace(/[^\d+]/g, "")}`;

const lienWhatsApp = (message) => {
  const numero = CONTACT.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
};

/* ------------------------------------------------------------------ */
/*  Connexion au serveur                                               */
/* ------------------------------------------------------------------ */

/* Renseignez ces trois valeurs pour activer l'espace gestion protégé.
   Elles se trouvent dans Supabase : Project Settings > API.

   La clé « anon » est faite pour être publique — elle n'ouvre aucun
   droit par elle-même. Ce sont les règles posées par le script SQL qui
   décident, sur le serveur, qui peut écrire. Renseignez EMAIL_ADMIN
   avec la même adresse que dans ce script.

   Tant que ces valeurs sont vides, l'application tourne en mode
   démonstration : catalogue d'exemple, rien n'est enregistré. */

const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
const EMAIL_ADMIN = "";

const sb = (SUPABASE_URL && SUPABASE_ANON_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/** Vrai quand l'application parle à une vraie base. */
const EN_LIGNE = Boolean(sb);

/** Colonnes acceptées par la table — filtre ce qu'on envoie au serveur. */
const COLONNES = [
  "marque", "modele", "cat", "forme", "photo", "photos", "prix", "caution",
  "note", "avis", "places", "bagages", "boite", "energie", "puissance", "km",
  "plaque", "clim", "teinte", "teinte2", "accroche",
];

/**
 * Liste des photos d'un véhicule, dans l'ordre d'affichage.
 * Les fiches d'avant la galerie n'avaient qu'un champ « photo » : on le
 * relit ici pour qu'aucune image déjà publiée ne disparaisse.
 */
function photosDe(v) {
  /* Une liste présente fait autorité, même vide : c'est ainsi que
     « Tout retirer » peut effacer une photo héritée de l'ancien champ. */
  if (Array.isArray(v?.photos)) return v.photos.filter(Boolean);
  return v?.photo ? [v.photo] : [];
}

/* ------------------------------------------------------------------ */
/*  Utilitaires                                                        */
/* ------------------------------------------------------------------ */

const iso = (d) => d.toISOString().slice(0, 10);
const dansNJours = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const nbJours = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000) || 1);
const nombre = (n) => new Intl.NumberFormat("fr-FR").format(n);
const fcfa = (n) => `${nombre(n)} F CFA`;
const dateCourte = (s) => new Date(s).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });

function refReservation() {
  const L = "ABCDEFGHJKLMNPRSTVWXYZ";
  const l = () => L[Math.floor(Math.random() * L.length)];
  return `${Math.floor(Math.random() * 9000) + 1000}-${l()}${l()}`;
}

/** Impose le format togolais 1234-AB */
function normPlaque(saisie) {
  const brut = String(saisie).toUpperCase();
  const chiffres = brut.replace(/[^0-9]/g, "").slice(0, 4);
  const lettres = brut.replace(/[^A-Z]/g, "").slice(0, 2);
  return lettres ? `${chiffres}-${lettres}` : chiffres;
}

/* ------------------------------------------------------------------ */
/*  Silhouettes de secours                                             */
/* ------------------------------------------------------------------ */

const SILHOUETTES = {
  berline: {
    caisse: "M8 56 Q8 44 22 41 L52 36 Q66 20 100 19 Q134 18 150 34 L178 40 Q192 44 192 56 L192 60 Q192 65 187 65 L13 65 Q8 65 8 60 Z",
    vitres: ["M62 36 Q74 26 97 25 L97 36 Z", "M103 25 Q126 27 140 36 L103 36 Z"],
    roues: [[52, 65], [152, 65]], rayon: 12,
  },
  suv: {
    caisse: "M8 52 Q8 40 20 37 L46 32 Q58 15 100 14 Q142 13 156 31 L180 37 Q192 41 192 54 L192 60 Q192 65 187 65 L13 65 Q8 65 8 58 Z",
    vitres: ["M56 32 Q68 21 97 20 L97 32 Z", "M103 20 Q132 22 146 32 L103 32 Z"],
    roues: [[52, 65], [152, 65]], rayon: 14,
  },
  sport: {
    caisse: "M6 58 Q6 47 20 44 L56 39 Q72 25 102 25 Q134 25 150 39 L182 44 Q194 47 194 58 L194 61 Q194 66 189 66 L11 66 Q6 66 6 61 Z",
    vitres: ["M66 39 Q78 31 99 30 L99 39 Z", "M105 30 Q126 32 138 39 L105 39 Z"],
    roues: [[54, 66], [150, 66]], rayon: 12,
  },
  van: {
    caisse: "M10 58 Q10 24 30 22 L118 20 Q140 20 152 33 L178 41 Q190 45 190 58 L190 61 Q190 66 185 66 L15 66 Q10 66 10 61 Z",
    vitres: ["M24 32 L86 31 L86 45 L24 45 Z", "M94 31 L120 31 Q134 33 142 42 L94 42 Z"],
    roues: [[46, 66], [152, 66]], rayon: 13,
  },
  pickup: {
    caisse: "M10 40 L10 58 Q10 65 17 65 L183 65 Q192 65 192 56 L192 50 Q192 44 183 42 L175 40 Q168 20 146 19 L106 18 Q92 18 88 30 L86 40 Z",
    vitres: ["M96 33 Q100 25 116 25 L116 35 L96 35 Z", "M122 25 L144 26 Q156 28 162 35 L122 35 Z"],
    roues: [[50, 65], [152, 65]], rayon: 14,
    traits: [{ d: "M12 42 L84 42", w: 2 }],
  },
};

function Roue({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#080B14" stroke="rgba(255,255,255,.3)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={r * 0.5} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" />
    </g>
  );
}

function Silhouette({ forme = "berline", teinte = "#6C7BFF", teinte2 = "#B8C0FF", hauteur = 132 }) {
  const uid = `${forme}-${teinte.replace("#", "")}`;
  const defs = (
    <defs>
      <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor={teinte2} />
        <stop offset="55%" stopColor={teinte} />
        <stop offset="100%" stopColor="#0B0F1C" />
      </linearGradient>
      <linearGradient id={`v-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,.55)" />
        <stop offset="100%" stopColor="rgba(255,255,255,.10)" />
      </linearGradient>
      <radialGradient id={`h-${uid}`} cx="0.5" cy="0.5">
        <stop offset="0%" stopColor={teinte2} stopOpacity="0.5" />
        <stop offset="100%" stopColor={teinte2} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
  const cadre = { width: "100%", height: hauteur, display: "block", overflow: "visible" };

  if (forme === "moto") {
    return (
      <svg viewBox="0 0 200 90" style={cadre} aria-hidden="true">
        {defs}
        <ellipse cx="100" cy="80" rx="82" ry="8" fill={`url(#h-${uid})`} />
        <path d="M70 62 L128 62" stroke="rgba(255,255,255,.35)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M54 64 L86 50 L118 48 L138 54 L148 64" stroke={teinte} strokeWidth="7"
          strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M146 34 L148 64" stroke="rgba(255,255,255,.5)" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M130 56 Q140 42 158 44" stroke={teinte2} strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M44 46 Q42 40 50 39 L84 38 Q92 38 94 45 L92 50 L52 52 Q44 52 44 46 Z" fill="#141827" />
        <path d="M96 46 Q102 36 118 36 Q131 36 135 44 L135 49 L98 51 Z" fill={`url(#g-${uid})`} />
        <path d="M136 30 L162 28" stroke="rgba(255,255,255,.6)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="157" cy="37" r="6" fill="#FFE9B8" opacity="0.92" />
        <Roue cx={54} cy={64} r={16} />
        <Roue cx={148} cy={64} r={16} />
      </svg>
    );
  }

  const s = SILHOUETTES[forme] || SILHOUETTES.berline;
  return (
    <svg viewBox="0 0 200 90" style={cadre} aria-hidden="true">
      {defs}
      <ellipse cx="100" cy="80" rx="90" ry="9" fill={`url(#h-${uid})`} />
      <path d={s.caisse} fill={`url(#g-${uid})`} />
      <path d={s.caisse} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="0.8" />
      {s.vitres.map((d, i) => <path key={i} d={d} fill={`url(#v-${uid})`} />)}
      {(s.traits || []).map((t, i) => (
        <path key={i} d={t.d} stroke="rgba(255,255,255,.35)" strokeWidth={t.w} fill="none" />
      ))}
      {s.roues.map(([cx, cy], i) => <Roue key={i} cx={cx} cy={cy} r={s.rayon} />)}
      <ellipse cx="190" cy="52" rx="7" ry="3.5" fill="#FFE9B8" opacity="0.9" />
      <ellipse cx="10" cy="53" rx="5" ry="3" fill="#FF5A6E" opacity="0.75" />
    </svg>
  );
}

/**
 * Photo de couverture si elle existe et se charge, sinon silhouette.
 * « entier » montre l'image complète, quelles que soient ses proportions ;
 * sans lui, l'image remplit le cadre et déborde sur les côtés.
 */
function Visuel({ v, hauteur = 132, arrondi = 16, entier = false }) {
  const [casse, setCasse] = useState(false);
  const couverture = photosDe(v)[0] || "";
  useEffect(() => { setCasse(false); }, [couverture]);

  if (couverture && !casse) {
    return (
      <div className={`visuel ${entier ? "visuel--entier" : ""}`}
        style={{ height: hauteur, borderRadius: arrondi }}>
        <img className="visuel__img" src={couverture} alt={`${v.marque} ${v.modele}`}
          onError={() => setCasse(true)} loading="lazy" />
      </div>
    );
  }
  return <Silhouette forme={v.forme} teinte={v.teinte} teinte2={v.teinte2} hauteur={hauteur} />;
}

/**
 * Galerie de la fiche véhicule. Contrairement aux vignettes du catalogue,
 * elle affiche la photo entière : une image verticale prise au téléphone
 * n'est plus coupée en haut et en bas.
 */
function Galerie({ v }) {
  const photos = photosDe(v);
  const [i, setI] = useState(0);
  const [plein, setPlein] = useState(false);
  useEffect(() => { setI(0); }, [v.id]);

  if (!photos.length) {
    return <Silhouette forme={v.forme} teinte={v.teinte} teinte2={v.teinte2} hauteur={200} />;
  }

  const aller = (d) => setI((n) => (n + d + photos.length) % photos.length);

  return (
    <div className="galerie">
      <div className="galerie__cadre">
        <img className="galerie__img" src={photos[i]} alt={`${v.marque} ${v.modele}`} />
        <button className="galerie__loupe" onClick={() => setPlein(true)} aria-label="Voir la photo en grand">
          <Maximize2 size={14} />
        </button>
        {photos.length > 1 && (
          <>
            <button className="galerie__fleche galerie__fleche--g" onClick={() => aller(-1)}
              aria-label="Photo précédente"><ChevronLeft size={18} /></button>
            <button className="galerie__fleche galerie__fleche--d" onClick={() => aller(1)}
              aria-label="Photo suivante"><ChevronRight size={18} /></button>
            <span className="galerie__compte">{i + 1} / {photos.length}</span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="galerie__bande">
          {photos.map((p, n) => (
            <button key={`${p}-${n}`} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`}
              className={`galerie__onglet ${n === i ? "galerie__onglet--actif" : ""}`}>
              <img src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {plein && <Visionneuse photos={photos} depart={i} fermer={() => setPlein(false)} />}
    </div>
  );
}

/** Photo plein écran, sur fond noir, pour regarder un détail. */
function Visionneuse({ photos, depart, fermer }) {
  const [i, setI] = useState(depart);

  useEffect(() => {
    const clavier = (e) => {
      if (e.key === "Escape") fermer();
      if (e.key === "ArrowRight") setI((n) => (n + 1) % photos.length);
      if (e.key === "ArrowLeft") setI((n) => (n - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", clavier);
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", clavier);
      document.body.style.overflow = avant;
    };
  }, [photos.length, fermer]);

  const bouger = (e, d) => { e.stopPropagation(); setI((n) => (n + d + photos.length) % photos.length); };

  /* Posée directement sur le body : à l'intérieur de la page, la barre de
     navigation du bas passerait devant, quel que soit le z-index. */
  return createPortal(
    <div className="visionneuse" onClick={fermer} role="dialog" aria-modal="true" aria-label="Photo en grand">
      <img className="visionneuse__img" src={photos[i]} alt="" onClick={(e) => e.stopPropagation()} />
      <button className="visionneuse__fermer" onClick={fermer} aria-label="Fermer"><X size={18} /></button>
      {photos.length > 1 && (
        <>
          <button className="visionneuse__fleche visionneuse__fleche--g" onClick={(e) => bouger(e, -1)}
            aria-label="Photo précédente"><ChevronLeft size={22} /></button>
          <button className="visionneuse__fleche visionneuse__fleche--d" onClick={(e) => bouger(e, 1)}
            aria-label="Photo suivante"><ChevronRight size={22} /></button>
          <span className="visionneuse__compte">{i + 1} / {photos.length}</span>
        </>
      )}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/*  Plaque togolaise (élément signature)                               */
/* ------------------------------------------------------------------ */

function DrapeauTogo() {
  return (
    <svg viewBox="0 0 30 20" className="plaque__drapeau" aria-hidden="true">
      <rect width="30" height="20" fill="#006A4E" />
      <rect y="4" width="30" height="4" fill="#FFCE00" />
      <rect y="12" width="30" height="4" fill="#FFCE00" />
      <rect width="12" height="12" fill="#D21034" />
      <polygon fill="#fff"
        points="6,1.8 6.99,4.64 9.99,4.7 7.6,6.52 8.47,9.4 6,7.68 3.53,9.4 4.4,6.52 2,4.7 5.01,4.64" />
    </svg>
  );
}

function Plaque({ texte, taille = "m", tonalite = "claire" }) {
  return (
    <span className={`plaque plaque--${taille} plaque--${tonalite}`}>
      <span className="plaque__bande">
        <DrapeauTogo />
        <span className="plaque__pays">TG</span>
      </span>
      <span className="plaque__num">{texte || "————"}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Verre                                                              */
/* ------------------------------------------------------------------ */

function Verre({ as: Tag = "div", className = "", intensite = 1, children, ...props }) {
  const ref = useRef(null);
  const brillance = useRef(null);

  const bouge = (e) => {
    const el = ref.current, b = brillance.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    b.style.setProperty("--mx", `${e.clientX - r.left}px`);
    b.style.setProperty("--my", `${e.clientY - r.top}px`);
    b.style.opacity = String(0.9 * intensite);
  };
  const sort = () => { if (brillance.current) brillance.current.style.opacity = "0"; };

  return (
    <Tag ref={ref} className={`verre ${className}`} onMouseMove={bouge} onMouseLeave={sort} {...props}>
      <span ref={brillance} className="verre__brillance" aria-hidden="true" />
      <span className="verre__liseré" aria-hidden="true" />
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/*  Joindre l'agence                                                   */
/* ------------------------------------------------------------------ */

/* Le logo officiel, redessiné : sur un bouton WhatsApp, le combiné
   générique de la bibliothèque d'icônes ne se reconnaît pas d'un coup
   d'œil, alors que celui-ci est identifié sans lire le mot. */
function LogoWhatsApp({ taille = 16 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.25 8.24a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24Zm-4.5 4.4c-.21 0-.55.08-.84.39-.29.31-1.1 1.08-1.1 2.62 0 1.55 1.13 3.04 1.28 3.25.16.21 2.18 3.48 5.38 4.74 2.66 1.05 3.2.84 3.78.79.58-.05 1.87-.76 2.14-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.6-.37-.31-.16-1.86-.92-2.15-1.02-.29-.11-.5-.16-.71.16-.21.31-.81 1.02-1 1.23-.18.21-.37.24-.68.08-.31-.16-1.32-.49-2.51-1.55-.93-.83-1.56-1.85-1.74-2.17-.18-.31-.02-.48.14-.64.14-.14.31-.37.47-.55.16-.19.21-.32.31-.53.11-.21.05-.4-.03-.55-.08-.16-.7-1.72-.98-2.35-.26-.61-.52-.53-.71-.54h-.6Z" />
    </svg>
  );
}

/* Le message est pré-écrit pour que le client n'ait qu'à appuyer sur
   « envoyer » : il arrive avec le véhicule et les dates déjà dedans,
   au lieu d'un « bonjour » auquel il faut répondre par trois questions. */
function Joindre({ message, large = false }) {
  return (
    <div className={`joindre ${large ? "joindre--large" : ""}`}>
      <a className="bouton bouton--whatsapp" href={lienWhatsApp(message)}
        target="_blank" rel="noopener noreferrer">
        <LogoWhatsApp taille={16} /> Écrire sur WhatsApp
      </a>
      <a className="bouton bouton--appel" href={lienAppel()}>
        <Phone size={15} /> Appeler
      </a>
    </div>
  );
}

/* Bandeau court, posé au bas d'une fiche ou d'une confirmation. */
function BlocJoindre({ titre, texte, message }) {
  return (
    <Verre className="bloc bloc--joindre">
      <div className="joindre__mot">
        <h3 className="bloc__sous">{titre}</h3>
        <p className="joindre__texte">{texte}</p>
      </div>
      <Joindre message={message} />
      <p className="joindre__heures"><Clock size={12} /> {CONTACT.horaires}</p>
    </Verre>
  );
}

/* Un numéro qu'on peut copier : sur un ordinateur, « Appeler » n'ouvre
   souvent rien du tout, il faut pouvoir emporter le numéro ailleurs. */
function NumeroCopiable({ label, numero, ico: Ico }) {
  const [copie, setCopie] = useState(false);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(numero.replace(/\s/g, ""));
      setCopie(true);
      setTimeout(() => setCopie(false), 1800);
    } catch {
      /* Navigateur qui refuse le presse-papiers : le numéro reste
         affiché en clair juste à côté, rien n'est perdu. */
    }
  };

  return (
    <div className="numero">
      <span className="numero__ico"><Ico size={15} /></span>
      <div className="numero__texte">
        <span className="numero__label">{label}</span>
        <strong className="numero__valeur">{numero}</strong>
      </div>
      <button className="numero__copier" onClick={copier} aria-label={`Copier le numéro ${label}`}>
        {copie ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
      </button>
    </div>
  );
}

function Contact({ message }) {
  return (
    <section className="vue vue--etroite">
      <h1 className="titre titre--petit">Parlons-en de vive voix</h1>
      <p className="soustitre">
        Une question sur un véhicule, une date qui ne colle pas, un retrait
        à votre hôtel ? Écrivez-nous ou appelez-nous : quelqu'un répond.
      </p>

      <Verre className="bloc">
        <Joindre message={message} large />
        <p className="joindre__heures joindre__heures--seul">
          <Clock size={12} /> {CONTACT.horaires}
        </p>
        <div className="numeros">
          <NumeroCopiable label="WhatsApp" numero={CONTACT.whatsapp} ico={MessageSquare} />
          <NumeroCopiable label="Téléphone" numero={CONTACT.appel} ico={Phone} />
        </div>
      </Verre>

      <Verre className="bloc">
        <h3 className="bloc__sous">Nos points de retrait</h3>
        <ul className="agences">
          {AGENCES.map((a) => (
            <li key={a} className="agences__ligne"><MapPin size={13} /> {a}</li>
          ))}
        </ul>
        <p className="agences__note">
          Tous dans le Grand Lomé. Le véhicule se prend et se rend ici — rien
          ne vous empêche ensuite de rouler jusqu'à Kpalimé, Kara ou Dapaong.
        </p>
      </Verre>

      <Verre className="bloc bloc--conseil">
        <Sparkles size={15} />
        <p>
          Pour aller vite, dites-nous d'emblée le véhicule qui vous intéresse,
          vos dates et l'agence de retrait. Si vous partez d'une fiche véhicule,
          le message WhatsApp est déjà rempli avec tout cela.
        </p>
      </Verre>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Application                                                        */
/* ------------------------------------------------------------------ */

export default function Velum() {
  /* En ligne on part vide : mieux vaut un écran de chargement qu'un faux
     catalogue affiché comme s'il venait du serveur. */
  const [flotte, setFlotte] = useState(EN_LIGNE ? [] : CATALOGUE);
  const [ecran, setEcran] = useState("explorer");
  const [categorie, setCategorie] = useState("Tout");
  const [recherche, setRecherche] = useState("");
  const [agence, setAgence] = useState(AGENCES[0]);
  const [depart, setDepart] = useState(dansNJours(2));
  const [retour, setRetour] = useState(dansNJours(5));
  const [choisiId, setChoisiId] = useState(null);
  /* Aucune option cochée d'avance : le prix affiché est celui qu'on
     annonce dans le catalogue, sans supplément glissé en douce. */
  const [options, setOptions] = useState([]);
  const [favoris, setFavoris] = useState([4]);
  const [moyen, setMoyen] = useState("tmoney");
  const [tel, setTel] = useState("");
  const [reservations, setReservations] = useState([]);
  const [derniere, setDerniere] = useState(null);
  const [guide, setGuide] = useState(true);
  const [etapeGuide, setEtapeGuide] = useState(0);
  const [session, setSession] = useState(null);
  const [chargement, setChargement] = useState(EN_LIGNE);
  const [panne, setPanne] = useState("");
  /* Uniquement quand le serveur n'est pas configuré : permet de visiter
     l'espace gestion sans rien protéger, pour découvrir l'interface. */
  const [visiteDemo, setVisiteDemo] = useState(false);
  const clics = useRef({ n: 0, t: 0 });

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

  /* Trois appuis rapides sur le logo ouvrent l'espace gestion. */
  const toucherLogo = () => {
    const t = Date.now();
    clics.current.n = t - clics.current.t < 1200 ? clics.current.n + 1 : 1;
    clics.current.t = t;
    if (clics.current.n >= 3) {
      clics.current.n = 0;
      setEcran(accesGestion ? "admin" : "connexion");
    }
  };

  /* ---- Session ---- */
  useEffect(() => {
    if (!sb) return;
    let vivant = true;
    sb.auth.getSession().then(({ data }) => { if (vivant) setSession(data.session); });
    const { data: abo } = sb.auth.onAuthStateChange((_e, s) => {
      if (!vivant) return;
      setSession(s);
      /* On sort de l'écran de connexion dès que la session est ouverte. */
      if (s) setEcran((e) => (e === "connexion" ? "admin" : e));
      else setEcran((e) => (e === "admin" ? "explorer" : e));
    });
    return () => { vivant = false; abo.subscription.unsubscribe(); };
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
    setEcran("explorer");
  };

  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap";
    document.head.appendChild(l);
    return () => { document.head.removeChild(l); };
  }, []);

  const choisi = useMemo(() => flotte.find((v) => v.id === choisiId) || null, [flotte, choisiId]);
  const jours = nbJours(depart, retour);

  const liste = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return flotte.filter((v) => {
      const okCat = categorie === "Tout" || v.cat === categorie;
      const okQ = !q || `${v.marque} ${v.modele} ${v.cat}`.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [flotte, categorie, recherche]);

  const calcul = useMemo(() => {
    if (!choisi) return null;
    const base = choisi.prix * jours;
    const opts = OPTIONS.filter((o) => options.includes(o.id))
      .map((o) => ({ ...o, montant: o.parJour ? o.prix * jours : o.prix }));
    const sommeOpts = opts.reduce((s, o) => s + o.montant, 0);
    return { base, opts, sommeOpts, total: base + sommeOpts + FRAIS_DOSSIER };
  }, [choisi, jours, options]);

  /* Messages pré-écrits pour WhatsApp. Chacun part de là où se trouve le
     client : depuis une fiche il contient le véhicule et les dates,
     depuis une confirmation il contient la référence. */
  const MOT_GENERAL = "Bonjour Velum Togo, j'aimerais des renseignements sur la location d'un véhicule.";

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

  const mobile = moyen === "tmoney" || moyen === "flooz";
  const telValide = !mobile || tel.replace(/\D/g, "").length >= 8;

  const ouvrir = (v) => { setChoisiId(v.id); setEcran("vehicule"); window.scrollTo?.({ top: 0 }); };
  const bascule = (id) => setOptions((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const basculeFavori = (id) => setFavoris((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const confirmer = () => {
    if (!telValide) return;
    const r = {
      ref: refReservation(), vehicule: choisi, agence, depart, retour, jours,
      options: calcul.opts, total: calcul.total, moyen, cree: new Date().toISOString(),
    };
    setReservations((rs) => [r, ...rs]);
    setDerniere(r);
    setEcran("confirmation");
  };

  return (
    <div className="app">
      <style>{CSS}</style>

      <div className="nuit" aria-hidden="true">
        <div className="halo halo--indigo" />
        <div className="halo halo--laterite" />
        <div className="halo halo--sodium" />
        <div className="horizon" />
        <div className="asphalte" />
      </div>

      <main className="cadre">
        <header className="tete">
          <div className="marque">
            <button className="marque__signe" onClick={toucherLogo} aria-label="Velum">
              <Car size={18} strokeWidth={2.2} />
            </button>
            <span className="marque__nom">Velum</span>
            <span className="marque__pays">Togo</span>
          </div>
          <div className="tete__actions">
            <Verre as="a" className="pastille pastille--whatsapp" href={lienWhatsApp(MOT_GENERAL)}
              target="_blank" rel="noopener noreferrer" aria-label="Nous écrire sur WhatsApp">
              <LogoWhatsApp taille={17} />
            </Verre>
            <Verre as="button" className="pastille" onClick={() => { setGuide(true); setEtapeGuide(0); }} aria-label="Ouvrir le guide">
              <HelpCircle size={17} />
            </Verre>
          </div>
        </header>

        {ecran === "explorer" && (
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
                  onChange={(e) => { setDepart(e.target.value); if (e.target.value >= retour) setRetour(dansNJours(1)); }} />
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
                        <button className="bouton" onClick={() => ouvrir(v)}>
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
        )}

        {ecran === "vehicule" && choisi && (
          <section className="vue">
            <button className="retour" onClick={() => setEcran("explorer")}><ChevronLeft size={16} /> Tous les véhicules</button>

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
                    <button className="bouton bouton--plein" onClick={() => setEcran("paiement")}>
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
        )}

        {ecran === "paiement" && choisi && (
          <section className="vue vue--etroite">
            <button className="retour" onClick={() => setEcran("vehicule")}><ChevronLeft size={16} /> Modifier la location</button>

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

              <button className="bouton bouton--plein bouton--large" onClick={confirmer} disabled={!telValide}>
                {moyen === "especes"
                  ? <>Confirmer la réservation <ArrowRight size={16} /></>
                  : <><CreditCard size={16} /> Payer {fcfa(calcul.total)}</>}
              </button>
              {!telValide && <p className="erreur">Entrez un numéro à 8 chiffres pour valider le paiement mobile.</p>}
            </Verre>
          </section>
        )}

        {ecran === "confirmation" && derniere && (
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
              <button className="bouton bouton--fin" onClick={() => setEcran("reservations")}>Voir mes réservations</button>
              <button className="bouton bouton--plein" onClick={() => { setEcran("explorer"); setChoisiId(null); }}>
                Réserver un autre véhicule
              </button>
            </div>

            <BlocJoindre
              titre="Un changement, un retard ?"
              texte="Prévenez-nous dès que possible : la référence de votre réservation est déjà dans le message."
              message={motReservation} />
          </section>
        )}

        {ecran === "reservations" && (
          <section className="vue vue--etroite">
            <h1 className="titre titre--petit">Mes réservations</h1>
            {reservations.length === 0 ? (
              <Verre className="vide">
                <Ticket size={22} />
                <p className="vide__titre">Rien de réservé pour l'instant</p>
                <p className="vide__texte">Choisissez un véhicule et vos dates : la réservation apparaîtra ici.</p>
                <button className="bouton bouton--plein" onClick={() => setEcran("explorer")}>Explorer la flotte</button>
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
        )}

        {ecran === "contact" && <Contact message={choisi ? motVehicule : MOT_GENERAL} />}

        {ecran === "connexion" && (
          EN_LIGNE
            ? <Connexion abandonner={() => setEcran("explorer")} />
            : <ModeDemo
                retour={() => setEcran("explorer")}
                visiter={() => { setVisiteDemo(true); setEcran("admin"); }} />
        )}

        {ecran === "admin" && accesGestion && (
          <Admin flotte={flotte} setFlotte={setFlotte} rafraichir={rafraichir}
            chargement={chargement} panne={panne} email={session?.user?.email}
            seDeconnecter={seDeconnecter} />
        )}

        {ecran === "admin" && connecteNonAdmin && (
          <section className="vue vue--etroite">
            <Verre className="bloc avertissement avertissement--securite">
              <ShieldAlert size={16} />
              <p>
                Vous êtes connecté en tant que <strong>{session.user.email}</strong>, mais cette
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
        )}
      </main>

      <Verre className="dock">
        {[
          { id: "explorer", label: "Explorer", ico: Search },
          { id: "reservations", label: "Réservations", ico: Ticket },
          { id: "contact", label: "Contact", ico: Phone },
          ...(accesGestion ? [{ id: "admin", label: "Admin", ico: KeyRound }] : []),
        ].map((t) => {
          const Ico = t.ico;
          const actif = ecran === t.id || (t.id === "explorer" && ["vehicule", "paiement"].includes(ecran));
          return (
            <button key={t.id} className={`dock__onglet ${actif ? "dock__onglet--actif" : ""}`} onClick={() => setEcran(t.id)}>
              <Ico size={16} />
              <span>{t.label}</span>
              {t.id === "reservations" && reservations.length > 0 && <em className="dock__pastille">{reservations.length}</em>}
            </button>
          );
        })}
        <button className="dock__onglet" onClick={() => { setGuide(true); setEtapeGuide(0); }}>
          <Sparkles size={16} /><span>Guide</span>
        </button>
      </Verre>

      {guide && <Guide etape={etapeGuide} setEtape={setEtapeGuide} fermer={() => setGuide(false)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Connexion à l'espace gestion                                       */
/* ------------------------------------------------------------------ */

/* Traduit les messages d'erreur de Supabase, qui arrivent en anglais. */
function messageErreur(brut) {
  const m = String(brut || "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Cette adresse n'a pas encore été confirmée. Vérifiez votre boîte mail.";
  if (m.includes("too many requests") || m.includes("rate limit")) return "Trop de tentatives. Patientez une minute avant de réessayer.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Serveur injoignable. Vérifiez votre connexion internet.";
  return brut || "La connexion a échoué.";
}

function Connexion({ abandonner }) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);

  const envoyer = async (e) => {
    e.preventDefault();
    if (occupe) return;
    if (!email.trim() || !motDePasse) {
      setErreur("Renseignez votre email et votre mot de passe.");
      return;
    }
    setOccupe(true);
    setErreur("");
    const { error } = await sb.auth.signInWithPassword({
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
    const clavier = (e) => { if (e.key === "Escape") abandonner(); };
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

        <p className="verrou__message">{erreur || " "}</p>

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

/** Affiché à la place de la connexion tant que les clés ne sont pas
    renseignées, pour que l'écran ne reste pas muet. */
function ModeDemo({ retour, visiter }) {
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

/* ------------------------------------------------------------------ */
/*  Préparation des photos                                             */
/* ------------------------------------------------------------------ */

/* Le plus grand côté après réduction. Au-delà, on transporte des pixels
   que personne ne verra, au prix de la connexion du client. */
const COTE_MAX = 1600;

/* Poids du fichier d'origine. Large, parce qu'on réduit juste après :
   une photo de téléphone de 8 Mo passe sans que l'utilisateur ait à
   s'occuper de quoi que ce soit. */
const POIDS_MAX = 30_000_000;

/**
 * Ramène n'importe quelle image à quelque chose que tous les navigateurs
 * savent afficher, et à un poids raisonnable. Le navigateur décode le
 * fichier, on le redessine dans un canevas, on ressort du JPEG.
 * Les proportions sont conservées : rien n'est déformé ni coupé.
 */
function preparerImage(fichier) {
  return new Promise((resoudre, rejeter) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const ech = Math.min(1, COTE_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const l = Math.max(1, Math.round(img.naturalWidth * ech));
      const h = Math.max(1, Math.round(img.naturalHeight * ech));
      const toile = document.createElement("canvas");
      toile.width = l;
      toile.height = h;
      const ctx = toile.getContext("2d");
      /* Un PNG transparent deviendrait noir sans ce fond : on le pose
         dans le bleu nuit de l'application plutôt qu'en blanc criard. */
      ctx.fillStyle = "#0E1220";
      ctx.fillRect(0, 0, l, h);
      ctx.drawImage(img, 0, 0, l, h);
      toile.toBlob(
        (b) => (b ? resoudre(b) : rejeter(new Error("encodage"))),
        "image/jpeg",
        0.86,
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); rejeter(new Error("decodage")); };
    img.src = url;
  });
}

/** Transforme l'image réduite en texte, pour le mode démonstration. */
function blobEnTexte(blob) {
  return new Promise((resoudre, rejeter) => {
    const r = new FileReader();
    r.onload = () => resoudre(r.result);
    r.onerror = () => rejeter(new Error("lecture"));
    r.readAsDataURL(blob);
  });
}

/* Extensions acceptées quand le système ne renseigne pas le type MIME,
   ce qui arrive avec certains gestionnaires de fichiers Android. */
const EXT_IMAGES = /\.(jpe?g|png|webp|avif|gif|bmp|tiff?|heic|heif)$/i;

/** Explique pourquoi une photo n'a pas pu être ajoutée, en clair. */
function pourquoiRefusee(f, cause) {
  if (cause === "type") return `« ${f.name} » n'est pas une image.`;
  if (cause === "poids") return `« ${f.name} » dépasse 30 Mo.`;
  if (/hei[cf]/i.test(`${f.type} ${f.name}`)) {
    return `« ${f.name} » est au format HEIC, que la plupart des navigateurs ne savent pas lire. `
      + `Sur iPhone : Réglages > Appareil photo > Formats > « Le plus compatible ».`;
  }
  return `« ${f.name} » n'a pas pu être lu par le navigateur.`;
}

/* ------------------------------------------------------------------ */
/*  Écran d'administration                                             */
/* ------------------------------------------------------------------ */

const VIDE_MODELE = {
  id: null, marque: "", modele: "", cat: "Citadine", forme: "berline",
  photo: "", photos: [],
  prix: 20000, caution: 150000, note: 4.5, avis: 0, places: 5, bagages: 2,
  boite: "Manuelle", energie: "Essence", puissance: "", km: "200 km / jour",
  plaque: "", clim: true, teinte: "#6C7BFF", teinte2: "#B8C0FF", accroche: "",
};

function Champ({ label, aide, children, large }) {
  return (
    <label className={`fchamp ${large ? "fchamp--large" : ""}`}>
      <span className="fchamp__label">{label}</span>
      {children}
      {aide && <span className="fchamp__aide">{aide}</span>}
    </label>
  );
}

function Admin({ flotte, setFlotte, rafraichir, chargement, panne, email, seDeconnecter }) {
  const [brouillon, setBrouillon] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);
  const [alerte, setAlerte] = useState("");
  const [exportOuvert, setExportOuvert] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [progres, setProgres] = useState(null);
  const [adresse, setAdresse] = useState("");
  const fichier = useRef(null);

  const maj = (cle, valeur) => setBrouillon((b) => ({ ...b, [cle]: valeur }));

  /* Un refus du serveur arrive ici. C'est le seul contrôle qui compte :
     il tient même si quelqu'un a trafiqué l'interface. */
  const refus = (error) => {
    const m = String(error?.message || "");
    if (/row-level security|policy|permission|not authorized/i.test(m)) {
      return "Le serveur a refusé cette modification : votre compte n'est pas celui de l'administrateur.";
    }
    return messageErreur(m);
  };

  /* ---- Photos ---- */
  const photos = brouillon ? photosDe(brouillon) : [];

  const ajouterPhotos = (nouvelles) =>
    setBrouillon((b) => ({ ...b, photos: [...photosDe(b), ...nouvelles] }));

  const retirerPhoto = (i) =>
    setBrouillon((b) => ({ ...b, photos: photosDe(b).filter((_, n) => n !== i) }));

  /* Déplace une photo dans la liste. La première est la couverture :
     c'est elle qu'on voit dans le catalogue. */
  const deplacerPhoto = (i, d) =>
    setBrouillon((b) => {
      const l = [...photosDe(b)];
      const j = i + d;
      if (j < 0 || j >= l.length) return b;
      [l[i], l[j]] = [l[j], l[i]];
      return { ...b, photos: l };
    });

  const importer = async (e) => {
    const fichiers = [...(e.target.files || [])];
    e.target.value = "";
    if (!fichiers.length) return;

    setOccupe(true);
    setAlerte("");
    setProgres({ fait: 0, total: fichiers.length });

    const ajoutees = [];
    const refusees = [];

    for (const f of fichiers) {
      if (!f.type.startsWith("image/") && !EXT_IMAGES.test(f.name)) {
        refusees.push(pourquoiRefusee(f, "type"));
      } else if (f.size > POIDS_MAX) {
        refusees.push(pourquoiRefusee(f, "poids"));
      } else {
        let reduite = null;
        try {
          reduite = await preparerImage(f);
        } catch {
          refusees.push(pourquoiRefusee(f, "decodage"));
        }
        if (reduite) {
          if (!sb) {
            /* Hors ligne : l'image réduite reste en texte, le temps d'une démo. */
            try { ajoutees.push(await blobEnTexte(reduite)); }
            catch { refusees.push(pourquoiRefusee(f, "decodage")); }
          } else {
            /* En ligne : la photo part dans Supabase Storage et on ne garde
               que son adresse. Une base de données n'est pas faite pour
               stocker des images encodées en texte. */
            const nom = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
            const { error } = await sb.storage.from("photos").upload(nom, reduite, {
              cacheControl: "31536000", upsert: false, contentType: "image/jpeg",
            });
            if (error) {
              refusees.push(refus(error));
              break; /* un refus du serveur se répétera sur les suivantes */
            }
            ajoutees.push(sb.storage.from("photos").getPublicUrl(nom).data.publicUrl);
          }
        }
      }
      setProgres((p) => ({ ...p, fait: p.fait + 1 }));
    }

    if (ajoutees.length) ajouterPhotos(ajoutees);
    setAlerte(refusees.join(" "));
    setProgres(null);
    setOccupe(false);
  };

  /* Ajout par adresse, pour une image déjà hébergée ailleurs. */
  const ajouterAdresse = () => {
    const u = adresse.trim();
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) { setAlerte("Une adresse d'image commence par http:// ou https://"); return; }
    ajouterPhotos([u]);
    setAdresse("");
    setAlerte("");
  };

  /* ---- Enregistrement ---- */
  const enregistrer = async () => {
    if (occupe) return;
    if (!brouillon.marque.trim() || !brouillon.modele.trim()) {
      setAlerte("Renseignez la marque et le modèle avant d'enregistrer."); return;
    }
    /* « photo » reste renseignée avec la couverture : les fiches déjà
       exportées et tout code qui lit encore ce champ continuent de
       fonctionner. */
    const liste = photosDe(brouillon);
    const propre = {
      ...brouillon,
      photos: liste,
      photo: liste[0] || "",
      marque: brouillon.marque.trim(),
      modele: brouillon.modele.trim(),
      prix: Number(brouillon.prix) || 0,
      caution: Number(brouillon.caution) || 0,
      places: Number(brouillon.places) || 1,
      bagages: Number(brouillon.bagages) || 0,
    };

    if (!sb) {
      setFlotte((f) => (propre.id
        ? f.map((v) => (v.id === propre.id ? propre : v))
        : [...f, { ...propre, id: Math.max(0, ...f.map((v) => v.id)) + 1, note: 4.5, avis: 0 }]));
      setBrouillon(null);
      setAlerte("");
      return;
    }

    setOccupe(true);
    setAlerte("");
    /* On n'envoie que les colonnes que la table connaît. */
    const charge = Object.fromEntries(COLONNES.map((c) => [c, propre[c]]));
    const { error } = propre.id
      ? await sb.from("vehicules").update(charge).eq("id", propre.id)
      : await sb.from("vehicules").insert(charge);
    setOccupe(false);
    if (error) { setAlerte(refus(error)); return; }
    await rafraichir();
    setBrouillon(null);
  };

  /* ---- Suppression ---- */
  const supprimer = async (id) => {
    if (!sb) { setFlotte((f) => f.filter((v) => v.id !== id)); setASupprimer(null); return; }
    setOccupe(true);
    const { error } = await sb.from("vehicules").delete().eq("id", id);
    setOccupe(false);
    setASupprimer(null);
    if (error) { setAlerte(refus(error)); return; }
    await rafraichir();
  };

  /* Une image en base64 pèse des centaines de milliers de caractères :
     l'export deviendrait illisible. On la remplace par un repère. */
  const horsLigne = (u) => String(u || "").startsWith("data:");

  const json = useMemo(() => {
    const propre = flotte.map((v) => {
      const l = photosDe(v).map((p) => (horsLigne(p) ? "REMPLACER_PAR_URL_HEBERGEE" : p));
      return { ...v, photos: l, photo: l[0] || "" };
    });
    return JSON.stringify(propre, null, 2);
  }, [flotte]);

  const importees = flotte.reduce((n, v) => n + photosDe(v).filter(horsLigne).length, 0);

  /* ---- Formulaire ---- */
  if (brouillon) {
    return (
      <section className="vue vue--etroite">
        <button className="retour" onClick={() => { setBrouillon(null); setAlerte(""); }}>
          <ChevronLeft size={16} /> Retour à la flotte
        </button>

        <Verre className="bloc">
          <h2 className="bloc__titre">{brouillon.id ? "Modifier le véhicule" : "Nouveau véhicule"}</h2>

          <h3 className="fsection">Photos</h3>

          {photos.length > 0 ? (
            <>
              <div className="apercu">
                <Visuel v={brouillon} hauteur={200} entier />
              </div>
              <div className="pgalerie">
                {photos.map((p, i) => (
                  <div key={`${p}-${i}`} className={`pvignette ${i === 0 ? "pvignette--couv" : ""}`}>
                    <img src={p} alt="" loading="lazy" />
                    {i === 0 && <span className="pvignette__badge">Couverture</span>}
                    <div className="pvignette__actions">
                      <button className="micro" onClick={() => deplacerPhoto(i, -1)}
                        disabled={i === 0 || occupe} aria-label="Reculer cette photo">
                        <ChevronLeft size={13} />
                      </button>
                      <button className="micro" onClick={() => deplacerPhoto(i, 1)}
                        disabled={i === photos.length - 1 || occupe} aria-label="Avancer cette photo">
                        <ChevronRight size={13} />
                      </button>
                      <button className="micro micro--danger" onClick={() => retirerPhoto(i)}
                        disabled={occupe} aria-label="Retirer cette photo">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="fchamp__aide fchamp__aide--seul">
                {photos.length} photo{photos.length > 1 ? "s" : ""}. La première sert de
                couverture dans le catalogue ; les flèches changent l'ordre.
              </p>
            </>
          ) : (
            <div className="apercu">
              <Visuel v={brouillon} hauteur={120} />
            </div>
          )}

          <div className="fboutons">
            <button className="bouton" onClick={() => fichier.current?.click()} disabled={occupe}>
              {occupe
                ? <>
                    <RefreshCw size={15} className="tourne" />
                    {progres ? ` Photo ${progres.fait + 1} sur ${progres.total}…` : " Envoi en cours…"}
                  </>
                : <><ImagePlus size={15} /> Ajouter des photos</>}
            </button>
            {photos.length > 0 && (
              <button className="bouton bouton--fin" onClick={() => maj("photos", [])} disabled={occupe}>
                <ImageOff size={15} /> Tout retirer
              </button>
            )}
          </div>
          <input ref={fichier} type="file" accept="image/*" multiple onChange={importer}
            style={{ display: "none" }} />
          <p className="fchamp__aide fchamp__aide--seul">
            Sélectionnez plusieurs fichiers d'un coup. N'importe quel format lisible par le
            navigateur convient (JPEG, PNG, WebP, AVIF, GIF…) : chaque photo est réduite
            à {COTE_MAX} px de côté et réencodée, sans jamais être déformée ni rognée.
          </p>

          <div className="fgrille">
            <Champ label="Ou ajouter par adresse" aide="Pour une image déjà hébergée ailleurs" large>
              <span className="fsaisie--joint">
                <input className="fsaisie" value={adresse}
                  placeholder="https://exemple.tg/photos/corolla.jpg"
                  onChange={(e) => setAdresse(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouterAdresse(); } }} />
                <button className="bouton" onClick={ajouterAdresse} disabled={occupe || !adresse.trim()}>
                  <Plus size={15} /> Ajouter
                </button>
              </span>
            </Champ>
            <Champ label="Silhouette de secours" aide="Utilisée quand il n'y a aucune photo">
              <select className="fsaisie" value={brouillon.forme} onChange={(e) => maj("forme", e.target.value)}>
                {FORMES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
              </select>
            </Champ>
            <Champ label="Couleurs de la silhouette">
              <span className="fcouleurs">
                <input type="color" value={brouillon.teinte} onChange={(e) => maj("teinte", e.target.value)} aria-label="Couleur principale" />
                <input type="color" value={brouillon.teinte2} onChange={(e) => maj("teinte2", e.target.value)} aria-label="Couleur claire" />
              </span>
            </Champ>
          </div>

          <h3 className="fsection">Immatriculation</h3>
          <div className="fplaque">
            <Plaque texte={brouillon.plaque} taille="m" />
            <input className="fsaisie fsaisie--plaque" value={brouillon.plaque} placeholder="1234-AB"
              onChange={(e) => maj("plaque", normPlaque(e.target.value))} />
          </div>
          <p className="fchamp__aide fchamp__aide--seul">
            Format togolais : quatre chiffres, deux lettres. La mise en forme est automatique.
          </p>

          <h3 className="fsection">Identité</h3>
          <div className="fgrille">
            <Champ label="Marque">
              <input className="fsaisie" value={brouillon.marque} onChange={(e) => maj("marque", e.target.value)} placeholder="Toyota" />
            </Champ>
            <Champ label="Modèle">
              <input className="fsaisie" value={brouillon.modele} onChange={(e) => maj("modele", e.target.value)} placeholder="Corolla" />
            </Champ>
            <Champ label="Catégorie">
              <select className="fsaisie" value={brouillon.cat} onChange={(e) => maj("cat", e.target.value)}>
                {CATS_SAISIE.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Champ>
          </div>

          <h3 className="fsection">Tarif</h3>
          <div className="fgrille">
            <Champ label="Prix par jour (F CFA)">
              <input className="fsaisie" type="number" min="0" step="500" value={brouillon.prix}
                onChange={(e) => maj("prix", e.target.value)} />
            </Champ>
            <Champ label="Caution (F CFA)">
              <input className="fsaisie" type="number" min="0" step="10000" value={brouillon.caution}
                onChange={(e) => maj("caution", e.target.value)} />
            </Champ>
            <Champ label="Kilométrage inclus">
              <input className="fsaisie" value={brouillon.km} onChange={(e) => maj("km", e.target.value)} placeholder="250 km / jour" />
            </Champ>
          </div>

          <h3 className="fsection">Fiche technique</h3>
          <div className="fgrille">
            <Champ label="Places">
              <input className="fsaisie" type="number" min="1" value={brouillon.places} onChange={(e) => maj("places", e.target.value)} />
            </Champ>
            <Champ label="Bagages">
              <input className="fsaisie" type="number" min="0" value={brouillon.bagages} onChange={(e) => maj("bagages", e.target.value)} />
            </Champ>
            <Champ label="Boîte">
              <select className="fsaisie" value={brouillon.boite} onChange={(e) => maj("boite", e.target.value)}>
                <option>Manuelle</option><option>Auto</option>
              </select>
            </Champ>
            <Champ label="Énergie">
              <select className="fsaisie" value={brouillon.energie} onChange={(e) => maj("energie", e.target.value)}>
                <option>Essence</option><option>Diesel</option><option>Hybride</option><option>Électrique</option>
              </select>
            </Champ>
            <Champ label="Puissance">
              <input className="fsaisie" value={brouillon.puissance} onChange={(e) => maj("puissance", e.target.value)} placeholder="132 ch" />
            </Champ>
            <Champ label="Climatisation">
              <button className={`interrupteur ${brouillon.clim ? "interrupteur--on" : ""}`}
                onClick={() => maj("clim", !brouillon.clim)} type="button">
                <span className="interrupteur__bille" />
                <span className="interrupteur__texte">{brouillon.clim ? "Équipé" : "Sans clim"}</span>
              </button>
            </Champ>
          </div>

          <h3 className="fsection">Accroche</h3>
          <Champ label="Une phrase, affichée sur la fiche" large>
            <textarea className="fsaisie fsaisie--zone" rows={2} value={brouillon.accroche}
              onChange={(e) => maj("accroche", e.target.value)}
              placeholder="Garde au sol suffisante pour les pistes des Plateaux." />
          </Champ>

          {alerte && <p className="falerte"><AlertTriangle size={14} /> {alerte}</p>}

          <div className="factions">
            <button className="bouton bouton--fin" onClick={() => { setBrouillon(null); setAlerte(""); }}
              disabled={occupe}>Annuler</button>
            <button className="bouton bouton--plein" onClick={enregistrer} disabled={occupe}>
              {occupe
                ? <><RefreshCw size={15} className="tourne" /> Enregistrement…</>
                : <><Check size={15} /> Enregistrer</>}
            </button>
          </div>
        </Verre>
      </section>
    );
  }

  /* ---- Liste ---- */
  return (
    <section className="vue">
      <div className="atete">
        <div>
          <h1 className="titre titre--petit">Gestion de la flotte</h1>
          <p className="compte">
            <Car size={12} /> {flotte.length} véhicule{flotte.length > 1 ? "s" : ""} au catalogue
            {email && <> · connecté en tant que <strong>{email}</strong></>}
          </p>
        </div>
        <div className="fboutons">
          <button className="bouton bouton--fin" onClick={seDeconnecter}>
            <LogOut size={15} /> Se déconnecter
          </button>
          {sb && (
            <button className="bouton bouton--fin" onClick={rafraichir} disabled={chargement}>
              <RefreshCw size={15} className={chargement ? "tourne" : ""} /> Actualiser
            </button>
          )}
          <button className="bouton bouton--fin" onClick={() => setExportOuvert((o) => !o)}>
            <Download size={15} /> Exporter
          </button>
          <button className="bouton bouton--plein" onClick={() => setBrouillon({ ...VIDE_MODELE })}>
            <Plus size={15} /> Ajouter
          </button>
        </div>
      </div>

      {sb ? (
        <Verre className="bloc avertissement avertissement--ok">
          <Shield size={16} />
          <p>
            <strong>Écriture réservée à {EMAIL_ADMIN}.</strong> La règle est posée sur le
            serveur, pas dans cette page : une requête venant d'une autre adresse — ou d'aucune —
            est rejetée par la base, même si l'interface a été trafiquée. Vos modifications sont
            permanentes et visibles par tous les visiteurs.
          </p>
        </Verre>
      ) : (
        <Verre className="bloc avertissement avertissement--securite">
          <ShieldAlert size={16} />
          <p>
            <strong>Mode démonstration : rien n'est protégé ni enregistré.</strong> Renseignez
            <code> SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code> et <code>EMAIL_ADMIN</code>{" "}
            en haut du fichier, puis exécutez le script SQL fourni, pour que le catalogue vive
            sur un serveur qui vérifie votre identité.
          </p>
        </Verre>
      )}

      {panne && (
        <Verre className="bloc avertissement">
          <AlertTriangle size={16} />
          <p>{panne} <button className="lienTexte" onClick={rafraichir}>Réessayer</button></p>
        </Verre>
      )}

      {alerte && !brouillon && (
        <Verre className="bloc avertissement">
          <AlertTriangle size={16} />
          <p>{alerte}</p>
        </Verre>
      )}

      {exportOuvert && (
        <Verre className="bloc">
          <h3 className="bloc__sous">Catalogue au format JSON</h3>
          <p className="mention">
            Une copie de sauvegarde du catalogue, à conserver hors ligne.
            {importees > 0 && ` ${importees} photo${importees > 1 ? "s" : ""} en base64 apparaissent comme REMPLACER_PAR_URL_HEBERGEE : elles ne sont pas hébergées.`}
          </p>
          <textarea className="fsaisie fsaisie--zone fsaisie--code" rows={12} readOnly value={json}
            onFocus={(e) => e.target.select()} />
        </Verre>
      )}

      <div className="agrille">
        {flotte.map((v) => (
          <Verre key={v.id} className="aligne">
            <div className="aligne__scene"><Visuel v={v} hauteur={72} arrondi={12} /></div>
            <div className="aligne__corps">
              <p className="carte__marque">{v.marque}</p>
              <h3 className="carte__modele">{v.modele}</h3>
              <div className="aligne__meta">
                <Plaque texte={v.plaque} taille="s" />
                <span className="aligne__prix">{nombre(v.prix)} F / j</span>
                {photosDe(v).length === 0
                  ? <span className="aligne__tag"><ImageOff size={11} /> silhouette</span>
                  : <span className="aligne__tag"><Images size={11} /> {photosDe(v).length}</span>}
              </div>
            </div>
            <div className="aligne__actions">
              <button className="micro" aria-label="Modifier"
                onClick={() => { setBrouillon({ ...v, photos: photosDe(v) }); setAlerte(""); }}>
                <Pencil size={14} />
              </button>
              {aSupprimer === v.id ? (
                <button className="micro micro--danger micro--large" disabled={occupe}
                  onClick={() => supprimer(v.id)}>{occupe ? "…" : "Confirmer"}</button>
              ) : (
                <button className="micro micro--danger" onClick={() => setASupprimer(v.id)}
                  disabled={occupe} aria-label="Supprimer">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </Verre>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Guide                                                              */
/* ------------------------------------------------------------------ */

const ETAPES = [
  { titre: "Posez le cadre", texte: "Dans la capsule en haut, choisissez le point de retrait — aéroport, boulevard du 13 Janvier ou Agoè Assiyéyé — puis les dates. La durée se recalcule seule et pilote tous les prix." },
  { titre: "Filtrez la flotte", texte: "Les puces trient par Citadine, Berline, 4×4, Utilitaire ou Moto. Le champ de recherche accepte une marque ou un modèle ; le cœur met un véhicule de côté." },
  { titre: "Ouvrez une fiche", texte: "« Choisir » affiche les photos, les caractéristiques, le kilométrage inclus et la caution. Vous pouvez y ajouter un chauffeur professionnel si vous préférez ne pas conduire." },
  { titre: "Vérifiez le total", texte: "Le récapitulatif détaille prix × durée, le chauffeur s'il est demandé, et les frais de dossier. La caution est signalée à part : elle est bloquée, puis restituée." },
  { titre: "Payez et gardez la plaque", texte: "T-Money, Flooz, carte bancaire ou espèces à l'agence. La référence s'affiche ensuite en plaque togolaise et vous suit dans « Réservations »." },
  { titre: "Un doute ? Appelez-nous", texte: "L'onglet « Contact » et le bouton vert en haut de l'écran ouvrent WhatsApp ou lancent l'appel. Depuis une fiche véhicule, le message part déjà rempli : modèle, dates et agence." },
];

function Guide({ etape, setEtape, fermer }) {
  const e = ETAPES[etape];
  const dernier = etape === ETAPES.length - 1;
  return (
    <div className="voile" role="dialog" aria-modal="true" aria-label="Guide d'utilisation">
      <Verre className="guide">
        <button className="guide__fermer" onClick={fermer} aria-label="Fermer le guide"><X size={16} /></button>
        <p className="guide__compteur">{String(etape + 1).padStart(2, "0")} / {String(ETAPES.length).padStart(2, "0")}</p>
        <h2 className="guide__titre">{e.titre}</h2>
        <p className="guide__texte">{e.texte}</p>
        <div className="guide__points">
          {ETAPES.map((_, i) => (
            <button key={i} className={`point ${i === etape ? "point--actif" : ""}`} onClick={() => setEtape(i)}
              aria-label={`Étape ${i + 1}`} />
          ))}
        </div>
        <div className="guide__actions">
          {etape > 0 && <button className="bouton bouton--fin" onClick={() => setEtape(etape - 1)}>Précédent</button>}
          <button className="bouton bouton--plein" onClick={() => (dernier ? fermer() : setEtape(etape + 1))}>
            {dernier ? "Commencer" : "Suivant"} <ArrowRight size={14} />
          </button>
        </div>
      </Verre>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const CSS = `
.app{
  --nuit:#080A12; --indigo:#6C7BFF; --vert:#2FBF71; --ambre:#FFA94D; --laterite:#B4472A; --rouge:#FF7A88;
  --encre:#F2F5FF; --encre-douce:rgba(242,245,255,.62); --encre-faible:rgba(242,245,255,.38);
  --display:"Bricolage Grotesque",system-ui,sans-serif;
  --corps:"Inter",system-ui,-apple-system,sans-serif;
  --data:"JetBrains Mono",ui-monospace,monospace;
  position:relative; min-height:100vh; width:100%;
  background:var(--nuit); color:var(--encre);
  font-family:var(--corps); font-size:15px; line-height:1.55;
  overflow-x:hidden; -webkit-font-smoothing:antialiased;
}
.app *{box-sizing:border-box;}
.app button{font:inherit;color:inherit;background:none;border:none;cursor:pointer;}
.app button:disabled{opacity:.45;cursor:not-allowed;}
.app input,.app select,.app textarea{font:inherit;color:inherit;}

/* ---- Atmosphère ---- */
.nuit{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;}
.halo{position:absolute;border-radius:50%;filter:blur(94px);}
.halo--indigo{width:54vw;height:54vw;background:var(--indigo);opacity:.42;top:-18vw;left:-12vw;animation:derive 28s ease-in-out infinite;}
.halo--laterite{width:46vw;height:46vw;background:var(--laterite);opacity:.44;bottom:-8vh;left:14vw;animation:derive 36s ease-in-out infinite reverse;}
.halo--sodium{width:34vw;height:34vw;background:var(--ambre);opacity:.26;top:26vh;right:-12vw;animation:derive 42s ease-in-out infinite;}
.horizon{position:absolute;left:0;right:0;top:58%;height:1px;background:linear-gradient(90deg,transparent,rgba(255,214,150,.55),transparent);}
.asphalte{position:absolute;inset:58% 0 0 0;background:
  radial-gradient(120% 80% at 50% 0%,rgba(180,71,42,.28),transparent 70%),
  linear-gradient(180deg,rgba(8,10,18,.25),var(--nuit) 62%);}
@keyframes derive{
  0%,100%{transform:translate3d(0,0,0) scale(1);}
  33%{transform:translate3d(6vw,4vh,0) scale(1.12);}
  66%{transform:translate3d(-4vw,-3vh,0) scale(.94);}
}

/* ---- Verre ---- */
.verre{
  position:relative; overflow:hidden; border-radius:26px;
  background:linear-gradient(140deg,rgba(255,255,255,.13),rgba(255,255,255,.035) 55%,rgba(255,255,255,.07));
  backdrop-filter:blur(26px) saturate(175%);
  -webkit-backdrop-filter:blur(26px) saturate(175%);
  border:1px solid rgba(255,255,255,.14);
  box-shadow:0 18px 48px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.30),inset 0 -1px 0 rgba(255,255,255,.05);
}
.verre__brillance{position:absolute;inset:0;opacity:0;transition:opacity .35s ease;pointer-events:none;
  background:radial-gradient(300px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.15),transparent 62%);}
.verre__liseré{position:absolute;top:0;left:12%;right:12%;height:1px;pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);}

/* ---- Structure ---- */
.cadre{position:relative;z-index:1;max-width:1080px;margin:0 auto;padding:22px 18px 128px;}
.tete{display:flex;align-items:center;justify-content:space-between;margin-bottom:34px;}
.marque{display:flex;align-items:center;gap:10px;}
.marque__signe{display:grid;place-items:center;width:32px;height:32px;border-radius:11px;
  background:linear-gradient(140deg,var(--indigo),#3B45C4);box-shadow:0 6px 18px rgba(108,123,255,.45);}
.marque__nom{font-family:var(--display);font-weight:800;font-size:20px;letter-spacing:-.03em;}
.marque__pays{font-family:var(--data);font-size:9.5px;font-weight:700;letter-spacing:.16em;
  text-transform:uppercase;color:var(--vert);padding:3px 7px;border-radius:7px;
  background:rgba(47,191,113,.14);border:1px solid rgba(47,191,113,.3);}
.pastille{display:grid;place-items:center;width:38px;height:38px;border-radius:14px;}

.vue{animation:monte .5s cubic-bezier(.2,.8,.2,1) both;}
.vue--etroite{max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:16px;}
@keyframes monte{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:none;}}

.titre{font-family:var(--display);font-weight:800;font-size:clamp(29px,5vw,45px);
  line-height:1.04;letter-spacing:-.045em;margin:0 0 22px;}
.titre--petit{font-size:clamp(23px,4vw,31px);margin-bottom:6px;}
.titre__doux{color:var(--encre-douce);font-weight:500;}

/* ---- Capsule ---- */
.capsule{display:flex;align-items:stretch;padding:8px;margin-bottom:18px;flex-wrap:wrap;}
.capsule__sep{width:1px;align-self:stretch;background:rgba(255,255,255,.12);margin:6px 0;}
.capsule__duree{display:flex;align-items:center;gap:6px;margin-left:auto;padding:0 16px;
  font-family:var(--data);font-size:12px;color:var(--vert);white-space:nowrap;}
.champ{display:flex;flex-direction:column;gap:2px;padding:8px 14px;flex:1 1 160px;min-width:0;border-radius:18px;transition:background .2s;}
.champ:hover{background:rgba(255,255,255,.05);}
.champ--court{flex:0 1 132px;}
.champ__label{display:flex;align-items:center;gap:4px;font-size:10px;text-transform:uppercase;
  letter-spacing:.13em;color:var(--encre-faible);font-weight:600;}
.champ__saisie{width:100%;background:transparent;border:none;outline:none;font-size:14px;font-weight:500;
  color:var(--encre);padding:1px 0;color-scheme:dark;}
.champ__saisie option{background:#11151F;}
.champ__saisie:focus-visible{outline:2px solid var(--indigo);outline-offset:4px;border-radius:4px;}

/* ---- Filtres ---- */
.filtres{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;}
.chercher{display:flex;align-items:center;gap:9px;padding:10px 15px;border-radius:16px;flex:1 1 220px;color:var(--encre-douce);}
.chercher__saisie{flex:1;background:transparent;border:none;outline:none;font-size:14px;color:var(--encre);min-width:0;}
.chercher__saisie::placeholder{color:var(--encre-faible);}
.chercher__vider{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.12);}
.puces{display:flex;gap:7px;flex-wrap:wrap;}
.puce{display:flex;align-items:center;gap:5px;padding:9px 15px;border-radius:14px;font-size:13px;font-weight:500;
  color:var(--encre-douce);border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.045);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:all .22s;}
.puce:hover{color:var(--encre);border-color:rgba(255,255,255,.26);}
.puce--active{color:#0A0D18;background:linear-gradient(140deg,#fff,#D9DEFF);border-color:transparent;font-weight:600;
  box-shadow:0 6px 20px rgba(255,255,255,.18);}
.compte{display:flex;align-items:center;gap:6px;font-family:var(--data);font-size:11px;
  color:var(--encre-faible);margin:0 0 16px;}

/* ---- Visuel ---- */
.visuel{overflow:hidden;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);}
.visuel__img{width:100%;height:100%;object-fit:cover;display:block;}
/* Photo entière : rien n'est coupé, quelles que soient les proportions. */
.visuel--entier{background:rgba(6,8,16,.55);}
.visuel--entier .visuel__img{object-fit:contain;}

/* ---- Galerie de la fiche ---- */
.galerie{display:flex;flex-direction:column;gap:10px;}
.galerie__cadre{position:relative;border-radius:18px;overflow:hidden;
  background:rgba(6,8,16,.55);border:1px solid rgba(255,255,255,.08);
  aspect-ratio:4/3;}
/* Détachée du flux : sans cela une photo verticale étire le cadre et
   « aspect-ratio » est ignoré. */
.galerie__img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;}
.galerie__loupe,.galerie__fleche{position:absolute;display:grid;place-items:center;
  border-radius:11px;background:rgba(8,10,18,.55);border:1px solid rgba(255,255,255,.18);
  color:var(--encre-douce);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:all .25s;}
.galerie__loupe{top:10px;right:10px;width:32px;height:32px;}
.galerie__fleche{top:50%;transform:translateY(-50%);width:36px;height:36px;}
.galerie__fleche--g{left:10px;}
.galerie__fleche--d{right:10px;}
.galerie__loupe:hover,.galerie__fleche:hover{background:rgba(8,10,18,.85);color:var(--encre);}
.galerie__compte{position:absolute;left:10px;bottom:10px;padding:3px 9px;border-radius:9px;
  font-family:var(--data);font-size:11px;color:var(--encre-douce);
  background:rgba(8,10,18,.55);border:1px solid rgba(255,255,255,.14);}
.galerie__bande{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;scrollbar-width:thin;}
.galerie__onglet{flex:0 0 auto;width:64px;height:48px;padding:0;border-radius:10px;overflow:hidden;
  border:1px solid rgba(255,255,255,.12);background:rgba(6,8,16,.55);opacity:.55;transition:all .22s;}
.galerie__onglet img{width:100%;height:100%;object-fit:cover;display:block;}
.galerie__onglet:hover{opacity:.85;}
.galerie__onglet--actif{opacity:1;border-color:rgba(255,255,255,.55);
  box-shadow:0 0 0 1px rgba(255,255,255,.28);}

/* ---- Photo plein écran ----
   Posée sur le body, hors de « .app » : ces règles ne peuvent hériter ni
   des variables de couleur ni des remises à zéro de boutons. Tout y est
   donc écrit en toutes lettres. */
.visionneuse{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;
  justify-content:center;padding:24px;box-sizing:border-box;
  background:rgba(4,5,10,.93);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  animation:apparait .2s ease both;}
.visionneuse *{box-sizing:border-box;}
/* Les dimensions sont calculées sur la fenêtre, sans dépendre de la taille
   du parent : une photo verticale garde ses proportions au lieu d'être étirée. */
.visionneuse__img{width:auto;height:auto;max-width:calc(100vw - 48px);max-height:calc(100vh - 48px);
  object-fit:contain;border-radius:12px;display:block;}
.visionneuse__fermer,.visionneuse__fleche{position:absolute;display:grid;place-items:center;
  padding:0;font:inherit;cursor:pointer;border-radius:12px;
  background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);
  color:rgba(242,245,255,.62);transition:all .25s;}
.visionneuse__fermer{top:18px;right:18px;width:38px;height:38px;}
.visionneuse__fleche{top:50%;transform:translateY(-50%);width:44px;height:44px;}
.visionneuse__fleche--g{left:18px;}
.visionneuse__fleche--d{right:18px;}
.visionneuse__fermer:hover,.visionneuse__fleche:hover{background:rgba(255,255,255,.16);color:#F2F5FF;}
.visionneuse__compte{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);
  padding:4px 11px;border-radius:9px;font-size:12px;
  font-family:"JetBrains Mono",ui-monospace,monospace;
  color:rgba(242,245,255,.62);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);}
@keyframes apparait{from{opacity:0}to{opacity:1}}

/* ---- Vignettes du formulaire ---- */
.pgalerie{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;margin-bottom:8px;}
.pvignette{position:relative;border-radius:13px;overflow:hidden;aspect-ratio:4/3;
  background:rgba(6,8,16,.55);border:1px solid rgba(255,255,255,.1);}
.pvignette--couv{border-color:rgba(255,255,255,.4);box-shadow:0 0 0 1px rgba(255,255,255,.2);}
.pvignette img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;}
.pvignette__badge{position:absolute;top:6px;left:6px;padding:2px 7px;border-radius:7px;
  font-size:10px;letter-spacing:.05em;text-transform:uppercase;font-weight:600;
  color:#0A0D18;background:rgba(255,255,255,.9);}
.pvignette__actions{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:4px;
  padding:5px;background:linear-gradient(to top,rgba(6,8,16,.88),transparent);}
.fsaisie--joint{display:flex;gap:8px;align-items:stretch;}
.fsaisie--joint .fsaisie{flex:1;min-width:0;}
.fsaisie--joint .bouton{flex:0 0 auto;white-space:nowrap;}
.carte__photos{position:absolute;left:14px;top:14px;z-index:2;display:inline-flex;align-items:center;gap:4px;
  padding:3px 8px;border-radius:9px;font-family:var(--data);font-size:11px;color:var(--encre-douce);
  background:rgba(8,10,18,.55);border:1px solid rgba(255,255,255,.16);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}

/* ---- Cartes véhicules ---- */
.grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:16px;}
.carte{padding:0;animation:monte .55s cubic-bezier(.2,.8,.2,1) both;transition:transform .35s cubic-bezier(.2,.8,.2,1),border-color .35s;}
.carte:hover{transform:translateY(-5px);border-color:rgba(255,255,255,.3);}
.carte__scene{padding:20px 20px 6px;background:radial-gradient(80% 90% at 50% 30%,rgba(255,255,255,.07),transparent 70%);}
.carte__corps{padding:8px 20px 20px;display:flex;flex-direction:column;gap:12px;align-items:flex-start;}
.carte__ligne{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;width:100%;}
.carte__marque{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--encre-faible);font-weight:600;}
.carte__modele{margin:1px 0 0;font-family:var(--display);font-size:19px;font-weight:700;letter-spacing:-.03em;}
.etoile{display:inline-flex;align-items:center;gap:4px;font-family:var(--data);font-size:11px;color:var(--ambre);white-space:nowrap;}
.coeur{position:absolute;top:14px;right:14px;z-index:2;display:grid;place-items:center;width:32px;height:32px;
  border-radius:11px;background:rgba(8,10,18,.45);border:1px solid rgba(255,255,255,.18);
  color:var(--encre-douce);backdrop-filter:blur(10px);transition:all .25s;}
.coeur:hover{background:rgba(8,10,18,.7);}
.coeur--on{color:#FF6E8A;border-color:rgba(255,110,138,.5);}
.specs{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0;}
.specs li{display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:9px;font-size:11.5px;
  color:var(--encre-douce);background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.08);}
.carte__pied{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;
  padding-top:12px;border-top:1px solid rgba(255,255,255,.1);}
.prix{margin:0;display:flex;flex-direction:column;line-height:1.15;}
.prix strong{font-family:var(--display);font-size:21px;font-weight:800;letter-spacing:-.03em;}
.prix span{font-size:10px;letter-spacing:.05em;color:var(--encre-faible);}

/* ---- Boutons ---- */
.bouton{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 17px;border-radius:14px;
  font-size:13.5px;font-weight:600;color:var(--encre);background:rgba(255,255,255,.10);
  border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  transition:all .24s cubic-bezier(.2,.8,.2,1);white-space:nowrap;}
.bouton:hover:not(:disabled){background:rgba(255,255,255,.19);border-color:rgba(255,255,255,.36);transform:translateY(-1px);}
.bouton:focus-visible{outline:2px solid var(--indigo);outline-offset:3px;}
.bouton--plein{color:#080B16;background:linear-gradient(140deg,#FFFFFF,#C9D1FF);border-color:transparent;
  box-shadow:0 10px 28px rgba(140,155,255,.32);}
.bouton--plein:hover:not(:disabled){background:linear-gradient(140deg,#fff,#E2E7FF);box-shadow:0 14px 34px rgba(140,155,255,.45);}
.bouton--fin{background:transparent;}
.bouton--large{width:100%;padding:14px;font-size:15px;}
.paireBoutons{display:flex;gap:10px;flex-wrap:wrap;}
.paireBoutons .bouton{flex:1;}
.retour{display:inline-flex;align-items:center;gap:5px;font-size:13px;color:var(--encre-douce);
  margin-bottom:18px;padding:6px 12px 6px 6px;border-radius:12px;transition:all .2s;}
.retour:hover{color:var(--encre);background:rgba(255,255,255,.07);}

/* ---- Nous joindre ---- */
/* Les liens d'appel sont habillés en boutons : sans cela le navigateur
   les souligne en bleu au milieu du verre. */
.app a{color:inherit;text-decoration:none;}
.tete__actions{display:flex;align-items:center;gap:8px;}
.pastille--whatsapp{color:#3DDC84;}
.pastille--whatsapp:hover{color:#6BF0A8;}
.soustitre{margin:0 0 18px;max-width:54ch;font-size:14px;color:var(--encre-douce);line-height:1.6;}

.joindre{display:flex;gap:10px;flex-wrap:wrap;}
.joindre .bouton{flex:1 1 148px;min-width:0;}
.joindre--large .bouton{padding:14px;font-size:14.5px;border-radius:16px;}
/* Sur un téléphone, les deux libellés côte à côte dépassent le cadre :
   « Appeler » se retrouverait coupé. On les empile. */
@media(max-width:560px){
  .joindre{flex-direction:column;}
  .joindre .bouton{flex:none;width:100%;}
}
/* Le vert de WhatsApp : c'est lui qu'on reconnaît avant de lire le mot. */
.bouton--whatsapp{color:#04240F;background:linear-gradient(140deg,#3DDC84,#1BA75A);
  border-color:transparent;box-shadow:0 10px 26px rgba(37,211,102,.26);}
.bouton--whatsapp:hover:not(:disabled){background:linear-gradient(140deg,#5CE79B,#22BE68);
  border-color:transparent;box-shadow:0 14px 32px rgba(37,211,102,.4);}
.bouton--appel:hover:not(:disabled){border-color:rgba(255,255,255,.4);}

.bloc--joindre{display:flex;flex-direction:column;gap:14px;margin-top:18px;}
.bloc--joindre .bloc__sous{margin:0 0 6px;}
.joindre__mot{min-width:0;}
.joindre__texte{margin:0;font-size:13px;color:var(--encre-douce);line-height:1.55;}
.joindre__heures{display:flex;align-items:center;gap:6px;margin:0;font-size:11.5px;color:var(--encre-faible);}
.joindre__heures--seul{margin-top:14px;}

.numeros{display:grid;gap:10px;margin-top:18px;}
.numero{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:16px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);}
.numero__ico{display:grid;place-items:center;width:32px;height:32px;border-radius:11px;flex:none;
  color:var(--encre-douce);background:rgba(255,255,255,.07);}
.numero__texte{display:flex;flex-direction:column;flex:1;min-width:0;}
.numero__label{font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--encre-faible);}
.numero__valeur{font-family:var(--data);font-size:14.5px;font-weight:700;}
.numero__copier{display:grid;place-items:center;width:32px;height:32px;border-radius:11px;flex:none;
  color:var(--encre-douce);background:rgba(255,255,255,.07);transition:all .2s;}
.numero__copier:hover{color:var(--encre);background:rgba(255,255,255,.17);}

.agences{list-style:none;margin:0;padding:0;display:grid;gap:9px;}
.agences__ligne{display:flex;align-items:center;gap:9px;font-size:13px;color:var(--encre-douce);}
.agences__ligne svg{flex:none;color:var(--indigo);}
.agences__note{margin:16px 0 0;font-size:12px;color:var(--encre-faible);line-height:1.55;}

.bloc--conseil{display:flex;align-items:flex-start;gap:11px;padding:16px 18px;color:var(--ambre);}
.bloc--conseil svg{flex:none;margin-top:2px;}
.bloc--conseil p{margin:0;font-size:12.5px;line-height:1.55;color:var(--encre-douce);}

/* ---- Plaque ---- */
.plaque{display:inline-flex;align-items:stretch;border-radius:5px;overflow:hidden;
  box-shadow:0 3px 10px rgba(0,0,0,.4),inset 0 0 0 1px rgba(0,0,0,.2);vertical-align:middle;}
.plaque__bande{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  background:linear-gradient(180deg,#123C82,#0B2758);padding:0 4px;}
.plaque__drapeau{display:block;border-radius:1px;}
.plaque__pays{font-family:var(--data);font-weight:700;line-height:1;color:#fff;}
.plaque__num{font-family:var(--data);font-weight:700;letter-spacing:.1em;
  background:linear-gradient(180deg,#FFFFFF,#E4E7EF);color:#132049;display:flex;align-items:center;}
.plaque--s .plaque__num{font-size:11px;padding:4px 8px;}
.plaque--s .plaque__bande{width:17px;}
.plaque--s .plaque__drapeau{width:11px;}
.plaque--s .plaque__pays{font-size:7px;}
.plaque--m .plaque__num{font-size:14px;padding:6px 12px;}
.plaque--m .plaque__bande{width:22px;}
.plaque--m .plaque__drapeau{width:14px;}
.plaque--m .plaque__pays{font-size:8.5px;}
.plaque--l .plaque__num{font-size:clamp(24px,7vw,34px);padding:12px 20px;letter-spacing:.12em;}
.plaque--l .plaque__bande{width:38px;}
.plaque--l .plaque__drapeau{width:26px;}
.plaque--l .plaque__pays{font-size:12px;}
.plaque--sombre .plaque__num{background:linear-gradient(180deg,#1B2030,#121724);color:#C6CEEA;}

/* ---- Fiche véhicule ---- */
.fiche{display:grid;grid-template-columns:1fr;gap:16px;}
@media(min-width:880px){.fiche{grid-template-columns:1.05fr 1fr;align-items:start;}
  .fiche__scene{position:sticky;top:20px;}}
.fiche__colonne{display:flex;flex-direction:column;gap:16px;}
.fiche__scene{padding:22px 24px 24px;}
.badge{display:inline-block;margin-bottom:14px;padding:5px 11px;border-radius:9px;font-size:10.5px;font-weight:700;
  letter-spacing:.13em;text-transform:uppercase;color:var(--encre);background:rgba(255,255,255,.11);
  border:1px solid rgba(255,255,255,.16);}
.accroche{margin:14px 0 18px;font-size:15px;color:var(--encre-douce);line-height:1.5;}
.attributs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;}
.attribut{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:13px;font-size:12.5px;
  color:var(--encre-douce);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);}
.attribut span{color:var(--encre);}

.bloc{padding:22px;}
.bloc--total{padding:18px 22px;position:sticky;bottom:96px;}
.bloc__marque{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--encre-faible);font-weight:600;}
.bloc__titre{margin:2px 0 14px;font-family:var(--display);font-size:26px;font-weight:800;letter-spacing:-.04em;}
.bloc__sous{margin:0 0 14px;font-family:var(--display);font-size:16px;font-weight:700;letter-spacing:-.02em;}
.bloc__meta{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px;}

.periode{display:flex;align-items:center;gap:6px;padding:6px;border-radius:18px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);}
.periode__fleche{color:var(--encre-faible);flex:none;}
.periode__note{display:flex;align-items:center;gap:6px;margin:10px 0 0;font-family:var(--data);
  font-size:11px;color:var(--encre-faible);}

/* ---- Options ---- */
.options{display:flex;flex-direction:column;gap:8px;}
.option{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;text-align:left;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);transition:all .24s;}
.option:hover{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.2);}
.option--on{background:rgba(108,123,255,.16);border-color:rgba(108,123,255,.5);}
.option__ico{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;flex:none;
  background:rgba(255,255,255,.08);color:var(--encre-douce);}
.option--on .option__ico{background:rgba(108,123,255,.3);color:#fff;}
.option__texte{display:flex;flex-direction:column;flex:1;min-width:0;}
.option__label{font-size:13.5px;font-weight:600;}
.option__detail{font-size:11.5px;color:var(--encre-faible);}
.option__prix{font-family:var(--data);font-size:11.5px;color:var(--encre-douce);white-space:nowrap;}
.option__coche{display:grid;place-items:center;width:21px;height:21px;border-radius:7px;flex:none;
  border:1.5px solid rgba(255,255,255,.24);color:#0A0D18;transition:all .24s;}
.option--on .option__coche{background:#fff;border-color:#fff;}

/* ---- Totaux ---- */
.total{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;}
.total__label{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--encre-faible);font-weight:600;}
.total__valeur{margin:2px 0 0;font-family:var(--display);font-size:clamp(22px,4.6vw,28px);font-weight:800;letter-spacing:-.04em;}
.recap__tete{display:flex;align-items:center;gap:16px;margin-bottom:18px;}
.recap__vignette{width:118px;flex:none;}
.lignes{margin:0;display:flex;flex-direction:column;gap:9px;}
.ligne{display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:13.5px;}
.ligne dt{display:flex;align-items:center;gap:6px;color:var(--encre-douce);margin:0;}
.ligne dd{margin:0;font-family:var(--data);font-size:12px;text-align:right;}
.ligne--fort dt{color:var(--encre);font-family:var(--display);font-weight:700;font-size:16px;}
.ligne--fort dd{font-family:var(--display);font-size:clamp(18px,4.4vw,23px);font-weight:800;letter-spacing:-.03em;}
.separateur{height:1px;background:rgba(255,255,255,.11);margin:16px 0;}
.caution{display:flex;align-items:flex-start;gap:7px;margin:14px 0 0;font-size:12px;color:var(--encre-faible);line-height:1.5;}

/* ---- Paiement ---- */
.moyens{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:14px;}
.moyen{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:13px 14px;border-radius:16px;
  color:var(--encre-douce);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);transition:all .24s;}
.moyen:hover{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.22);}
.moyen--on{background:rgba(47,191,113,.15);border-color:rgba(47,191,113,.55);color:var(--encre);}
.moyen__label{font-size:13.5px;font-weight:600;color:var(--encre);margin-top:5px;}
.moyen__detail{font-size:11px;color:var(--encre-faible);}
.tel{display:flex;align-items:center;gap:10px;padding:11px 15px;border-radius:16px;margin-bottom:10px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.11);}
.tel__prefixe{font-family:var(--data);font-size:13px;color:var(--encre-faible);padding-right:10px;
  border-right:1px solid rgba(255,255,255,.14);}
.tel__saisie{flex:1;background:transparent;border:none;outline:none;font-family:var(--data);
  font-size:14px;letter-spacing:.08em;min-width:0;}
.tel__saisie::placeholder{color:var(--encre-faible);}
.carteBleue{position:relative;border-radius:18px;padding:18px;margin-bottom:12px;overflow:hidden;
  background:linear-gradient(140deg,rgba(108,123,255,.4),rgba(47,191,113,.18));
  border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);}
.carteBleue__puce{width:34px;height:25px;border-radius:6px;
  background:linear-gradient(140deg,#FFE9B8,#C9A657);margin-bottom:22px;}
.carteBleue__num{margin:0 0 14px;font-family:var(--data);font-size:15px;letter-spacing:.06em;}
.carteBleue__pied{display:flex;justify-content:space-between;font-family:var(--data);font-size:10px;
  letter-spacing:.16em;color:rgba(255,255,255,.7);}
.mention{display:flex;align-items:flex-start;gap:7px;margin:0 0 12px;font-size:11.5px;color:var(--encre-faible);line-height:1.5;}
.mention code{font-family:var(--data);font-size:11px;color:var(--encre-douce);}
.erreur{margin:10px 0 0;font-size:12px;color:var(--rouge);text-align:center;}

/* ---- Confirmation ---- */
.succes{text-align:center;padding:12px 0 4px;}
.succes__rond{display:grid;place-items:center;width:62px;height:62px;margin:0 auto 16px;border-radius:22px;
  background:linear-gradient(140deg,#4EDC94,#149655);color:#04150F;
  box-shadow:0 14px 40px rgba(47,191,113,.42);animation:pop .55s cubic-bezier(.2,1.4,.4,1) both;}
@keyframes pop{from{transform:scale(.5);opacity:0;}to{transform:none;opacity:1;}}
.succes__titre{margin:0 0 8px;font-family:var(--display);font-size:30px;font-weight:800;letter-spacing:-.04em;}
.succes__texte{margin:0 auto;max-width:420px;font-size:14px;color:var(--encre-douce);}
.billet{padding:26px 24px;text-align:center;}
.billet__label{margin:0 0 14px;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;
  color:var(--encre-faible);font-weight:600;}
.billet__cran{position:absolute;width:26px;height:26px;border-radius:50%;background:var(--nuit);
  top:calc(50% - 13px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);}
.billet__cran--g{left:-13px;}
.billet__cran--d{right:-13px;}
.billet__perfo{height:1px;margin:24px 0;background:repeating-linear-gradient(90deg,
  rgba(255,255,255,.3) 0 6px,transparent 6px 12px);}
.billet__infos{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:14px;text-align:left;}
.billet__infos span{display:block;font-size:10px;letter-spacing:.13em;text-transform:uppercase;
  color:var(--encre-faible);font-weight:600;margin-bottom:3px;}
.billet__infos strong{font-family:var(--data);font-size:12px;font-weight:500;}

/* ---- Réservations ---- */
.reservation{display:flex;align-items:center;gap:14px;padding:14px 18px;}
.reservation__scene{width:104px;flex:none;}
.reservation__corps{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;align-items:flex-start;}
.reservation__dates{margin:0;font-size:12px;color:var(--encre-faible);}
.reservation__prix{margin:0;display:flex;flex-direction:column;align-items:flex-end;line-height:1.1;
  font-family:var(--display);font-size:18px;font-weight:800;letter-spacing:-.03em;white-space:nowrap;}
.reservation__prix em{font-family:var(--corps);font-style:normal;font-size:9.5px;font-weight:500;
  letter-spacing:.08em;color:var(--encre-faible);}

/* ---- Vide ---- */
.vide{padding:38px 26px;text-align:center;color:var(--encre-faible);display:flex;flex-direction:column;
  align-items:center;gap:8px;}
.vide__titre{margin:6px 0 0;font-family:var(--display);font-size:18px;font-weight:700;color:var(--encre);}
.vide__texte{margin:0 0 8px;font-size:13.5px;max-width:340px;}

/* ---- Administration ---- */
.atete{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:16px;}
.fboutons{display:flex;gap:8px;flex-wrap:wrap;}
.avertissement{display:flex;align-items:flex-start;gap:11px;padding:16px 18px;margin-bottom:16px;
  color:var(--ambre);border-color:rgba(255,169,77,.28);background:linear-gradient(140deg,rgba(255,169,77,.14),rgba(255,255,255,.04));}
.avertissement p{margin:0;font-size:12.5px;line-height:1.55;color:var(--encre-douce);}
.avertissement strong{color:var(--encre);font-weight:600;}
.agrille{display:grid;grid-template-columns:1fr;gap:10px;}
@media(min-width:760px){.agrille{grid-template-columns:1fr 1fr;}}
.aligne{display:flex;align-items:center;gap:14px;padding:12px 14px;}
.aligne__scene{width:96px;flex:none;}
.aligne__corps{flex:1;min-width:0;}
.aligne__meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:7px;}
.aligne__prix{font-family:var(--data);font-size:11px;color:var(--vert);}
.aligne__tag{display:inline-flex;align-items:center;gap:4px;font-size:10px;letter-spacing:.06em;
  color:var(--encre-faible);padding:3px 7px;border-radius:7px;background:rgba(255,255,255,.06);}
.aligne__actions{display:flex;flex-direction:column;gap:6px;flex:none;}
.micro{display:grid;place-items:center;width:32px;height:32px;border-radius:11px;color:var(--encre-douce);
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);transition:all .2s;}
.micro:hover{background:rgba(255,255,255,.16);color:var(--encre);}
.micro--danger:hover{color:var(--rouge);border-color:rgba(255,122,136,.45);}
.micro--large{width:auto;padding:0 12px;font-size:11.5px;font-weight:600;color:var(--rouge);
  border-color:rgba(255,122,136,.5);background:rgba(255,122,136,.14);}

.fsection{margin:22px 0 12px;font-family:var(--data);font-size:10.5px;font-weight:700;letter-spacing:.18em;
  text-transform:uppercase;color:var(--encre-faible);padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.1);}
.fsection:first-of-type{margin-top:6px;}
.fgrille{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:11px;}
.fchamp{display:flex;flex-direction:column;gap:5px;min-width:0;}
.fchamp--large{grid-column:1 / -1;}
.fchamp__label{font-size:10.5px;text-transform:uppercase;letter-spacing:.12em;color:var(--encre-faible);font-weight:600;}
.fchamp__aide{font-size:11px;color:var(--encre-faible);line-height:1.45;}
.fchamp__aide--seul{display:block;margin-top:8px;}
.fsaisie{width:100%;padding:10px 13px;border-radius:13px;font-size:13.5px;color:var(--encre);
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.13);outline:none;
  color-scheme:dark;transition:border-color .2s,background .2s;}
.fsaisie:focus{border-color:rgba(108,123,255,.7);background:rgba(255,255,255,.09);}
.fsaisie::placeholder{color:var(--encre-faible);}
.fsaisie option{background:#11151F;}
.fsaisie--zone{resize:vertical;font-family:inherit;line-height:1.5;}
.fsaisie--code{font-family:var(--data);font-size:11px;line-height:1.6;}
.fsaisie--plaque{font-family:var(--data);letter-spacing:.14em;max-width:170px;text-align:center;}
.fcouleurs{display:flex;gap:8px;}
.fcouleurs input[type=color]{width:100%;height:38px;padding:2px;border-radius:13px;cursor:pointer;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.13);}
.apercu{border-radius:18px;padding:14px;margin-bottom:12px;
  background:radial-gradient(70% 90% at 50% 30%,rgba(255,255,255,.08),transparent 72%);
  border:1px solid rgba(255,255,255,.09);}
.fplaque{display:flex;align-items:center;gap:14px;flex-wrap:wrap;}
.falerte{display:flex;align-items:center;gap:8px;margin:18px 0 0;padding:11px 14px;border-radius:13px;
  font-size:12.5px;color:var(--ambre);background:rgba(255,169,77,.13);border:1px solid rgba(255,169,77,.3);}
.factions{display:flex;gap:8px;justify-content:flex-end;margin-top:22px;padding-top:18px;
  border-top:1px solid rgba(255,255,255,.1);}

/* ---- Verrou ---- */
.vue--verrou{display:grid;place-items:center;min-height:58vh;padding:10px 0;}
.verrou{width:100%;max-width:328px;padding:30px 26px;text-align:center;}
.verrou--erreur{animation:secousse .5s cubic-bezier(.36,.07,.19,.97) both;}
@keyframes secousse{
  10%,90%{transform:translateX(-2px);} 20%,80%{transform:translateX(4px);}
  30%,50%,70%{transform:translateX(-7px);} 40%,60%{transform:translateX(7px);}
}
.verrou__ecusson{display:grid;place-items:center;width:52px;height:52px;margin:0 auto 15px;
  border-radius:18px;color:var(--encre);background:linear-gradient(140deg,rgba(255,255,255,.16),rgba(255,255,255,.05));
  border:1px solid rgba(255,255,255,.18);}
.verrou__titre{margin:0 0 6px;font-family:var(--display);font-size:22px;font-weight:800;letter-spacing:-.035em;}
.verrou__texte{margin:0;font-size:13px;color:var(--encre-douce);line-height:1.5;}
.verrou__message{min-height:17px;margin:4px 0 14px;font-size:12px;color:var(--rouge);text-align:left;}
.verrou .fchamp{margin-top:16px;text-align:left;}
.verrou .factions{margin-top:4px;}
.verrou__pied{display:flex;align-items:flex-start;gap:7px;margin:20px 0 0;padding-top:16px;
  border-top:1px solid rgba(255,255,255,.1);font-size:11px;line-height:1.5;
  color:var(--encre-faible);text-align:left;}
.verrou__pied svg{flex:none;margin-top:2px;}
.verrou__texte code{font-family:var(--data);font-size:11px;color:var(--encre);
  background:rgba(255,255,255,.08);padding:1px 5px;border-radius:6px;}

/* Champ avec icône à gauche et bouton œil à droite */
.fsaisie--orne{display:flex;align-items:center;gap:9px;padding:0 13px;color:var(--encre-faible);}
.fsaisie--orne input{flex:1;min-width:0;padding:11px 0;background:none;border:0;outline:none;
  font-family:inherit;font-size:13.5px;color:var(--encre);}
.fsaisie--orne input::placeholder{color:var(--encre-faible);}
.fsaisie--orne:focus-within{border-color:rgba(108,123,255,.7);background:rgba(255,255,255,.09);}
.fsaisie__oeil{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;
  color:var(--encre-faible);transition:all .16s;}
.fsaisie__oeil:hover{color:var(--encre);background:rgba(255,255,255,.1);}

.avertissement--securite{color:var(--rouge);border-color:rgba(255,122,136,.3);
  background:linear-gradient(140deg,rgba(255,122,136,.15),rgba(255,255,255,.04));}
.avertissement--ok{color:var(--vert);border-color:rgba(47,191,113,.32);
  background:linear-gradient(140deg,rgba(47,191,113,.14),rgba(255,255,255,.04));}
.avertissement code{font-family:var(--data);font-size:11px;color:var(--encre);
  background:rgba(255,255,255,.09);padding:1px 5px;border-radius:6px;}

/* Bouton qui se fond dans une phrase */
.lienTexte{margin-left:6px;font:inherit;color:var(--indigo);text-decoration:underline;
  text-underline-offset:2px;}
.lienTexte:hover{color:var(--encre);}

/* Attente */
.tourne{animation:tourner 1s linear infinite;}
@keyframes tourner{to{transform:rotate(360deg);}}
.squelette{height:322px;border-radius:22px;border:1px solid rgba(255,255,255,.08);
  background:linear-gradient(100deg,rgba(255,255,255,.04) 30%,rgba(255,255,255,.09) 50%,rgba(255,255,255,.04) 70%);
  background-size:220% 100%;animation:balayer 1.4s ease-in-out infinite;}
@keyframes balayer{to{background-position:-220% 0;}}
@media (prefers-reduced-motion:reduce){
  .tourne,.squelette{animation-duration:.01ms;animation-iteration-count:1;}
}

/* ---- Dock ---- */
.dock{position:fixed;z-index:20;left:50%;bottom:20px;transform:translateX(-50%);
  display:flex;gap:4px;padding:6px;border-radius:22px;max-width:calc(100vw - 24px);}
.dock__onglet{position:relative;display:flex;align-items:center;gap:7px;padding:11px 15px;border-radius:17px;
  font-size:13px;font-weight:500;color:var(--encre-douce);transition:all .26s cubic-bezier(.2,.8,.2,1);}
.dock__onglet:hover{color:var(--encre);background:rgba(255,255,255,.08);}
.dock__onglet--actif{color:#0A0D18;background:linear-gradient(140deg,#fff,#D5DBFF);font-weight:600;
  box-shadow:0 6px 20px rgba(255,255,255,.2);}
.dock__pastille{position:absolute;top:4px;right:6px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;
  display:grid;place-items:center;font-family:var(--data);font-size:9px;font-style:normal;font-weight:700;
  background:var(--vert);color:#04150F;}
@media(max-width:620px){.dock__onglet span{display:none;}.dock__onglet{padding:12px 14px;}}

/* ---- Guide ---- */
.voile{position:fixed;inset:0;z-index:40;display:grid;place-items:center;padding:20px;
  background:rgba(4,6,14,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  animation:fondu .3s ease both;}
@keyframes fondu{from{opacity:0;}to{opacity:1;}}
.guide{width:100%;max-width:430px;padding:28px;animation:monte .45s cubic-bezier(.2,.8,.2,1) both;}
.guide__fermer{position:absolute;top:16px;right:16px;display:grid;place-items:center;width:28px;height:28px;
  border-radius:9px;color:var(--encre-douce);background:rgba(255,255,255,.08);}
.guide__fermer:hover{background:rgba(255,255,255,.18);}
.guide__compteur{margin:0 0 10px;font-family:var(--data);font-size:11px;letter-spacing:.16em;color:var(--vert);}
.guide__titre{margin:0 0 10px;font-family:var(--display);font-size:24px;font-weight:800;letter-spacing:-.04em;}
.guide__texte{margin:0 0 20px;font-size:14px;color:var(--encre-douce);line-height:1.6;}
.guide__points{display:flex;gap:6px;margin-bottom:20px;}
.point{width:24px;height:3px;border-radius:2px;background:rgba(255,255,255,.18);transition:all .3s;}
.point--actif{background:#fff;width:36px;}
.guide__actions{display:flex;gap:8px;justify-content:flex-end;}

@media(prefers-reduced-motion:reduce){
  .app *{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;}
}
`;
