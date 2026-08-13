"use client";

// Extrait de `velum-togo-location-vehicules_1.jsx` (champ de recherche,
// SOURCE:833-841). Même principe que `Filtres` : la saisie vit dans l'URL
// (paramètre `q`) plutôt que dans un `useState` local.
import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import Verre from "@/components/ui/Verre";

import styles from "./Recherche.module.css";

export type ProprietesRecherche = { valeur: string };

export default function Recherche({ valeur }: ProprietesRecherche) {
  const params = useSearchParams();
  const router = useRouter();
  const chemin = usePathname();

  const changer = (cle: string, valeur: string) => {
    const p = new URLSearchParams(params.toString());
    if (valeur && valeur !== "Tout") p.set(cle, valeur);
    else p.delete(cle);
    router.replace(`${chemin}?${p.toString()}`, { scroll: false });
  };

  return (
    <Verre className={styles.chercher}>
      <Search size={15} />
      <input
        className={styles.chercher__saisie}
        placeholder="Marque ou modèle…"
        defaultValue={valeur}
        onChange={(e) => changer("q", e.target.value)}
      />
      {valeur && (
        <button className={styles.chercher__vider} onClick={() => changer("q", "")} aria-label="Effacer">
          <X size={13} />
        </button>
      )}
    </Verre>
  );
}
