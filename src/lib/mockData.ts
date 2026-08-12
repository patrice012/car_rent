import {
  UserRound, Smartphone, CreditCard, Banknote,
} from "lucide-react";
import type { Vehicule, OptionDef, MoyenPaiement } from "../types/vehicule";

/* ------------------------------------------------------------------ */
/*  Catalogue initial                                                  */
/*  photos : liste d'adresses d'images. La première sert de couverture.*/
/*  Liste vide -> silhouette dessinée.                                 */
/* ------------------------------------------------------------------ */

export const CATALOGUE: Vehicule[] = [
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

export const CATEGORIES = ["Tout", "Citadine", "Berline", "4×4", "Utilitaire", "Moto"];
export const CATS_SAISIE = CATEGORIES.slice(1);

export const FORMES = [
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
export const AGENCES = [
  "Lomé — Aéroport Gnassingbé Eyadéma",
  "Lomé — Boulevard du 13 Janvier",
  "Lomé — Agoè Assiyéyé",
];

export const OPTIONS: OptionDef[] = [
  { id: "chauffeur", label: "Chauffeur professionnel", detail: "Connaît les axes Lomé–Kara–Dapaong", prix: 15000, parJour: true, icone: UserRound },
];

export const MOYENS: MoyenPaiement[] = [
  { id: "tmoney", label: "T-Money", detail: "Togocom", icone: Smartphone },
  { id: "flooz", label: "Flooz", detail: "Moov Africa", icone: Smartphone },
  { id: "carte", label: "Carte bancaire", detail: "Visa · Mastercard", icone: CreditCard },
  { id: "especes", label: "Espèces à l'agence", detail: "Au retrait du véhicule", icone: Banknote },
];

export const FRAIS_DOSSIER = 5000;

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
export const CONTACT = {
  appel: "+228 90 00 00 00",
  whatsapp: "+228 90 00 00 00",
  horaires: "Tous les jours, de 7 h à 21 h",
};

export const VIDE_MODELE = {
  id: null, marque: "", modele: "", cat: "Citadine", forme: "berline",
  photo: "", photos: [] as string[],
  prix: 20000, caution: 150000, note: 4.5, avis: 0, places: 5, bagages: 2,
  boite: "Manuelle", energie: "Essence", puissance: "", km: "200 km / jour",
  plaque: "", clim: true, teinte: "#6C7BFF", teinte2: "#B8C0FF", accroche: "",
};
