import { FRAIS_DOSSIER, OPTIONS } from "@/lib/constantes";
import type { Calcul, OptionCalculee } from "@/lib/types";

/**
 * Liste des photos d'un véhicule, dans l'ordre d'affichage.
 * Les fiches d'avant la galerie n'avaient qu'un champ « photo » : on le
 * relit ici pour qu'aucune image déjà publiée ne disparaisse.
 */
export function photosDe(v: { photos?: string[] | null; photo?: string | null } | null): string[] {
  /* Une liste présente fait autorité, même vide : c'est ainsi que
     « Tout retirer » peut effacer une photo héritée de l'ancien champ. */
  if (Array.isArray(v?.photos)) return v.photos.filter(Boolean);
  return v?.photo ? [v.photo] : [];
}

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

/** Prix d'une location : base + options retenues + frais de dossier. */
export function calculPrix(prixJour: number, jours: number, idsOptions: string[]): Calcul {
  const base = prixJour * jours;
  const opts: OptionCalculee[] = OPTIONS
    .filter((o) => idsOptions.includes(o.id))
    .map((o) => ({ ...o, montant: o.parJour ? o.prix * jours : o.prix }));
  const sommeOpts = opts.reduce((s, o) => s + o.montant, 0);
  return { base, opts, sommeOpts, total: base + sommeOpts + FRAIS_DOSSIER };
}
