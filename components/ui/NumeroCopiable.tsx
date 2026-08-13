"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:540-565).
// Un numéro qu'on peut copier : sur un ordinateur, « Appeler » n'ouvre
// souvent rien du tout, il faut pouvoir emporter le numéro ailleurs.
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import styles from "./contact.module.css";

export type ProprietesNumeroCopiable = {
  label: string;
  numero: string;
  ico: LucideIcon;
};

export default function NumeroCopiable({ label, numero, ico: Ico }: ProprietesNumeroCopiable) {
  const [copie, setCopie] = useState(false);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(numero.replace(/\s/g, ""));
      setCopie(true);
      setTimeout(() => setCopie(false), 1800);
    } catch {
      /* Navigateur qui refuse le presse-papiers : le numéro reste
         affiché en clair juste à côté, rien n'est perdu. */
    }
  };

  return (
    <div className={styles.numero}>
      <span className={styles.numero__ico}>
        <Ico size={15} />
      </span>
      <div className={styles.numero__texte}>
        <span className={styles.numero__label}>{label}</span>
        <strong className={styles.numero__valeur}>{numero}</strong>
      </div>
      <button
        className={styles.numero__copier}
        onClick={copier}
        aria-label={`Copier le numéro ${label}`}
      >
        {copie ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
      </button>
    </div>
  );
}
