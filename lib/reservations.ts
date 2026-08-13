import type { Vehicule } from "@/lib/types";

export type Reservation = {
  ref: string;
  vehicule: Vehicule;
  agence: string;
  depart: string;
  retour: string;
  jours: number;
  options: { id: string; label: string; montant: number }[];
  total: number;
  moyen: string;
  cree: string;
};

const CLE = "velum.reservations";

/* Phase 0 : rien n'est envoyé au serveur, exactement comme aujourd'hui.
   sessionStorage remplace le useState d'origine (SOURCE:636) parce que les
   écrans sont devenus des pages distinctes — l'état en mémoire ne peut plus
   survivre au trajet entre le formulaire et la page de confirmation. La
   persistance réelle est la phase 1. */
export function lireReservations(): Reservation[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(sessionStorage.getItem(CLE) ?? "[]") as Reservation[];
  } catch {
    return [];
  }
}

export function ajouterReservation(r: Reservation): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(CLE, JSON.stringify([r, ...lireReservations()]));
}
