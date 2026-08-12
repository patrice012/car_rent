import type { LucideIcon } from "lucide-react";

export interface Vehicule {
  id: number;
  marque: string;
  modele: string;
  cat: string;
  forme: string;
  photo: string;
  photos?: string[];
  prix: number;
  caution: number;
  note: number;
  avis: number;
  places: number;
  bagages: number;
  boite: string;
  energie: string;
  puissance: string;
  km: string;
  plaque: string;
  clim: boolean;
  teinte: string;
  teinte2: string;
  accroche: string;
}

/** Brouillon en cours d'édition dans l'admin : id absent tant qu'il n'est pas enregistré. */
export type BrouillonVehicule = Omit<Vehicule, "id"> & { id: number | null };

export interface OptionDef {
  id: string;
  label: string;
  detail: string;
  prix: number;
  parJour: boolean;
  icone: LucideIcon;
}

export interface OptionCalculee extends OptionDef {
  montant: number;
}

export interface MoyenPaiement {
  id: string;
  label: string;
  detail: string;
  icone: LucideIcon;
}

export interface Reservation {
  ref: string;
  vehicule: Vehicule;
  agence: string;
  depart: string;
  retour: string;
  jours: number;
  options: OptionCalculee[];
  total: number;
  moyen: string;
  cree: string;
}

export interface Calcul {
  base: number;
  opts: OptionCalculee[];
  sommeOpts: number;
  total: number;
}
