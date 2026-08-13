"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:663-671).
// Trois appuis rapides sur le logo, à moins de 1200 ms d'écart, ouvrent
// l'espace gestion.
//
// La source distinguait la route d'arrivée selon `accesGestion`
// (`setEcran(accesGestion ? "admin" : "connexion")`), état de session qui
// n'existe pas encore à ce stade du portage (tâches 15/16). En attendant,
// l'entrée pointe toujours vers `/gestion` — cette route n'existe pas
// encore non plus, donc le triple-appui produira un 404 jusqu'à ce que les
// tâches 15/16 la posent ; c'est attendu, pas un défaut de cette tâche.
// `/gestion` sera elle-même responsable de rediriger vers la connexion le
// cas échéant une fois qu'elle existera.
import { useRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { useRouter } from "next/navigation";

export type ProprietesEntreeGestion = Omit<ComponentPropsWithoutRef<"button">, "onClick" | "type">;

export default function EntreeGestion({ children, className = "", ...props }: ProprietesEntreeGestion) {
  const router = useRouter();
  const clics = useRef({ n: 0, t: 0 });

  const toucherLogo = () => {
    const t = Date.now();
    clics.current.n = t - clics.current.t < 1200 ? clics.current.n + 1 : 1;
    clics.current.t = t;
    if (clics.current.n >= 3) {
      clics.current.n = 0;
      router.push("/gestion");
    }
  };

  return (
    <button type="button" className={className} onClick={toucherLogo} {...props}>
      {children}
    </button>
  );
}
