import type { LucideIcon } from "lucide-react";

export type Categorie = "Citadine" | "Berline" | "4×4" | "Utilitaire" | "Moto";
export type Forme = "berline" | "suv" | "pickup" | "van" | "sport" | "moto";
export type Boite = "Manuelle" | "Auto";

export type Vehicule = {
  id: number;
  marque: string;
  modele: string;
  cat: Categorie;
  forme: Forme;
  photo: string;
  photos: string[];
  prix: number;
  caution: number;
  note: number;
  avis: number;
  places: number;
  bagages: number;
  boite: Boite;
  energie: string;
  puissance: string;
  km: string;
  plaque: string;
  clim: boolean;
  teinte: string;
  teinte2: string;
  accroche: string;
  cree_le?: string;
};

export type Option = {
  id: string;
  label: string;
  detail: string;
  prix: number;
  parJour: boolean;
  icone: LucideIcon;
};

export type OptionCalculee = Option & { montant: number };

export type Calcul = {
  base: number;
  opts: OptionCalculee[];
  sommeOpts: number;
  total: number;
};

export type Moyen = {
  id: "tmoney" | "flooz" | "carte" | "especes";
  label: string;
  detail: string;
  icone: LucideIcon;
};
