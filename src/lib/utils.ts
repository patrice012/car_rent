import { CONTACT } from "./mockData";

/**
 * Liste des photos d'un véhicule, dans l'ordre d'affichage.
 * Les fiches d'avant la galerie n'avaient qu'un champ « photo » : on le
 * relit ici pour qu'aucune image déjà publiée ne disparaisse.
 */
export function photosDe(v?: { photo?: string | null; photos?: string[] | null } | null): string[] {
  /* Une liste présente fait autorité, même vide : c'est ainsi que
     « Tout retirer » peut effacer une photo héritée de l'ancien champ. */
  if (Array.isArray(v?.photos)) return v!.photos!.filter(Boolean);
  return v?.photo ? [v.photo] : [];
}

export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const dansNJours = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
export const nbJours = (a: string, b: string) => Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) || 1);
export const nombre = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
export const fcfa = (n: number) => `${nombre(n)} F CFA`;
export const dateCourte = (s: string) => new Date(s).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });

export function refReservation(): string {
  const L = "ABCDEFGHJKLMNPRSTVWXYZ";
  const l = () => L[Math.floor(Math.random() * L.length)];
  return `${Math.floor(Math.random() * 9000) + 1000}-${l()}${l()}`;
}

/** Impose le format togolais 1234-AB */
export function normPlaque(saisie: string): string {
  const brut = String(saisie).toUpperCase();
  const chiffres = brut.replace(/[^0-9]/g, "").slice(0, 4);
  const lettres = brut.replace(/[^A-Z]/g, "").slice(0, 2);
  return lettres ? `${chiffres}-${lettres}` : chiffres;
}

/* tel: accepte le +, wa.me exige des chiffres seuls. */
export const lienAppel = () => `tel:${CONTACT.appel.replace(/[^\d+]/g, "")}`;

export const lienWhatsApp = (message: string) => {
  const numero = CONTACT.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
};

export const MOT_GENERAL = "Bonjour Velum Togo, j'aimerais des renseignements sur la location d'un véhicule.";
