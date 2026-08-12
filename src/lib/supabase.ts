import { createClient } from "@supabase/supabase-js";

/* Renseignez ces trois valeurs pour activer l'espace gestion protégé.
   Elles se trouvent dans Supabase : Project Settings > API.

   La clé « anon » est faite pour être publique — elle n'ouvre aucun
   droit par elle-même. Ce sont les règles posées par le script SQL qui
   décident, sur le serveur, qui peut écrire. Renseignez EMAIL_ADMIN
   avec la même adresse que dans ce script.

   Tant que ces valeurs sont vides, l'application tourne en mode
   démonstration : catalogue d'exemple, rien n'est enregistré. */

export const SUPABASE_URL: string = "";
export const SUPABASE_ANON_KEY: string = "";
export const EMAIL_ADMIN: string = "";

export const sb = (SUPABASE_URL && SUPABASE_ANON_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/** Vrai quand l'application parle à une vraie base. */
export const EN_LIGNE = Boolean(sb);

/** Colonnes acceptées par la table — filtre ce qu'on envoie au serveur. */
export const COLONNES = [
  "marque", "modele", "cat", "forme", "photo", "photos", "prix", "caution",
  "note", "avis", "places", "bagages", "boite", "energie", "puissance", "km",
  "plaque", "clim", "teinte", "teinte2", "accroche",
] as const;

/** Traduit les messages d'erreur de Supabase, qui arrivent en anglais. */
export function messageErreur(brut?: string | null): string {
  const m = String(brut || "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Cette adresse n'a pas encore été confirmée. Vérifiez votre boîte mail.";
  if (m.includes("too many requests") || m.includes("rate limit")) return "Trop de tentatives. Patientez une minute avant de réessayer.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Serveur injoignable. Vérifiez votre connexion internet.";
  return brut || "La connexion a échoué.";
}
