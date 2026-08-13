import { Banknote, CreditCard, Smartphone, UserRound } from "lucide-react";
import type { Categorie, Forme, Moyen, Option } from "@/lib/types";

export const CATEGORIES: readonly ("Tout" | Categorie)[] =
  ["Tout", "Citadine", "Berline", "4×4", "Utilitaire", "Moto"] as const;

export const CATS_SAISIE = CATEGORIES.slice(1) as readonly Categorie[];

export const FORMES: readonly { id: Forme; label: string }[] = [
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
] as const;

export const OPTIONS: readonly Option[] = [
  {
    id: "chauffeur",
    label: "Chauffeur professionnel",
    detail: "Connaît les axes Lomé–Kara–Dapaong",
    prix: 15000,
    parJour: true,
    icone: UserRound,
  },
];

export const MOYENS: readonly Moyen[] = [
  { id: "tmoney", label: "T-Money", detail: "Togocom", icone: Smartphone },
  { id: "flooz", label: "Flooz", detail: "Moov Africa", icone: Smartphone },
  { id: "carte", label: "Carte bancaire", detail: "Visa · Mastercard", icone: CreditCard },
  { id: "especes", label: "Espèces à l'agence", detail: "Au retrait du véhicule", icone: Banknote },
];

export const FRAIS_DOSSIER = 5000;

/* Vos vrais numéros vont ici, au format international : l'indicatif du
   Togo (+228) suivi des huit chiffres, sans le zéro. Les espaces ne
   servent qu'à la lecture, le code les retire avant de fabriquer les
   liens. Mettez dans « whatsapp » le numéro du téléphone où le compte
   WhatsApp est installé, sinon la conversation n'aboutira nulle part. */
export const CONTACT = {
  appel: "+228 90 00 00 00",
  whatsapp: "+228 90 00 00 00",
  horaires: "Tous les jours, de 7 h à 21 h",
} as const;

/* tel: accepte le +, wa.me exige des chiffres seuls. */
export const lienAppel = (): string => `tel:${CONTACT.appel.replace(/[^\d+]/g, "")}`;

export const lienWhatsApp = (message: string): string => {
  const numero = CONTACT.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
};

export const MOT_GENERAL =
  "Bonjour Velum Togo, j'aimerais des renseignements sur la location d'un véhicule.";

/** Colonnes acceptées par la table — filtre ce qu'on envoie au serveur. */
export const COLONNES = [
  "marque", "modele", "cat", "forme", "photo", "photos", "prix", "caution",
  "note", "avis", "places", "bagages", "boite", "energie", "puissance", "km",
  "plaque", "clim", "teinte", "teinte2", "accroche",
] as const;
