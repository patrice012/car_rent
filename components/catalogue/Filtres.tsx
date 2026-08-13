"use client";

// Extrait de `velum-togo-location-vehicules_1.jsx` (rangée de puces de
// catégorie, SOURCE:843-850). La source gardait la catégorie dans un
// `useState` ; ici elle vit dans l'URL (paramètre `cat`), ce qui rend la vue
// filtrée partageable par lien.
import { Zap } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { CATEGORIES } from "@/lib/constantes";

import styles from "./Filtres.module.css";

export type ProprietesFiltres = { categorie: string };

export default function Filtres({ categorie }: ProprietesFiltres) {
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
    <div className={styles.puces}>
      {CATEGORIES.map((c) => (
        <button
          key={c}
          className={`${styles.puce} ${categorie === c ? styles["puce--active"] : ""}`}
          onClick={() => changer("cat", c)}
        >
          {c === "Moto" && <Zap size={12} />}
          {c}
        </button>
      ))}
    </div>
  );
}
