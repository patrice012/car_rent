"use client";

// Extrait de `velum-togo-location-vehicules_1.jsx` (SOURCE:1230-1252).
//
// La règle d'onglet actif portait sur l'état `ecran` d'une page unique
// (SOURCE:1238 : `ecran === t.id || (t.id === "explorer" && ["vehicule",
// "paiement"].includes(ecran))`). Traduite ici sur `usePathname()`, comme
// prescrit par le brief de la tâche 14 : `/` reste actif sur `/vehicule/*`
// et `/reserver/*`, qui correspondent aux anciens écrans "vehicule" et
// "paiement" (carte écran→route de la spec).
//
// L'onglet "Admin" (SOURCE:1234, `accesGestion ? [...] : []`) est omis :
// il dépendait d'une session admin qui n'existe pas encore à ce stade du
// portage (elle arrive aux tâches 15/16 avec `/gestion`). Le seul chemin
// vers la gestion pour l'instant est l'entrée secrète du logo
// (`EntreeGestion`), cohérent avec le caractère volontairement discret de
// cet accès dans la source.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Ticket, Phone, Sparkles } from "lucide-react";

import { lireReservations } from "@/lib/reservations";

import Verre from "./Verre";
import { ouvrirGuide } from "./Guide";
import styles from "./Dock.module.css";

const ONGLETS = [
  { href: "/", label: "Explorer", Ico: Search },
  { href: "/mes-reservations", label: "Réservations", Ico: Ticket },
  { href: "/contact", label: "Contact", Ico: Phone },
] as const;

export default function Dock() {
  const chemin = usePathname();
  const [nbReservations, setNbReservations] = useState(0);

  useEffect(() => {
    // Lecture client uniquement (sessionStorage) : même motif que les
    // tâches 8/9/12, `setState` dans l'effet est nécessaire pour éviter un
    // défaut d'hydratation, le serveur n'ayant jamais accès à ce stockage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNbReservations(lireReservations().length);
  }, [chemin]);

  const actif = (href: string) =>
    href === "/"
      ? chemin === "/" || chemin.startsWith("/vehicule") || chemin.startsWith("/reserver")
      : chemin.startsWith(href);

  return (
    <Verre className={styles.dock}>
      {ONGLETS.map(({ href, label, Ico }) => (
        <Link
          key={href}
          href={href}
          className={`${styles.dock__onglet} ${actif(href) ? styles["dock__onglet--actif"] : ""}`}
        >
          <Ico size={16} />
          <span>{label}</span>
          {href === "/mes-reservations" && nbReservations > 0 && (
            <em className={styles.dock__pastille}>{nbReservations}</em>
          )}
        </Link>
      ))}
      <button className={styles.dock__onglet} onClick={ouvrirGuide}>
        <Sparkles size={16} />
        <span>Guide</span>
      </button>
    </Verre>
  );
}
