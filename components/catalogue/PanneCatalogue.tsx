// Nouveau composant : remplace le repli silencieux de la source (le mode
// démo qui montrait `CATALOGUE` en dur quand Supabase était injoignable).
// Ne doit jamais afficher de véhicule.
import { CloudOff } from "lucide-react";

import Verre from "@/components/ui/Verre";
import { CONTACT, lienAppel } from "@/lib/constantes";

import styles from "@/app/erreur-catalogue.module.css";

export type ProprietesPanneCatalogue = { message: string };

export default function PanneCatalogue({ message }: ProprietesPanneCatalogue) {
  return (
    <Verre className={styles.panne}>
      <CloudOff size={28} />
      <h2>Le catalogue est momentanément indisponible</h2>
      <p>{message}</p>
      <p>
        Nos véhicules sont toujours là — seule la page ne répond pas.
        Appelez-nous au <a href={lienAppel()}>{CONTACT.appel}</a>, {CONTACT.horaires.toLowerCase()}.
      </p>
    </Verre>
  );
}
