import type { SupabaseClient } from "@supabase/supabase-js";
import type { Vehicule } from "@/lib/types";

export class ErreurFlotte extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ErreurFlotte";
  }
}

/* Extrait verbatim de SOURCE:1262-1269. */
export function messageErreur(brut: string): string {
  const m = String(brut || "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Cette adresse n'a pas encore été confirmée. Vérifiez votre boîte mail.";
  if (m.includes("too many requests") || m.includes("rate limit")) return "Trop de tentatives. Patientez une minute avant de réessayer.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Serveur injoignable. Vérifiez votre connexion internet.";
  return brut || "La connexion a échoué.";
}

/**
 * Charge le catalogue. En cas de panne, lève : il n'existe aucun
 * catalogue de repli. Montrer des véhicules d'exemple ferait
 * téléphoner des clients pour des voitures qui n'existent pas.
 */
export async function chargerFlotte(sb: SupabaseClient): Promise<Vehicule[]> {
  const { data, error } = await sb.from("vehicules").select("*").order("id");
  if (error) throw new ErreurFlotte(messageErreur(error.message));
  return (data ?? []) as Vehicule[];
}
