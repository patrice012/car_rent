"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:471-500).
// La directive client est nécessaire : le composant suit le pointeur et écrit
// `--mx` / `--my` sur la brillance.
import { useRef } from "react";
import type { ComponentPropsWithoutRef, ElementType, MouseEvent, ReactNode } from "react";

import styles from "./Verre.module.css";

export type ProprietesVerre<T extends ElementType> = {
  as?: T;
  className?: string;
  intensite?: number;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

export default function Verre<T extends ElementType = "div">(
  { as, className = "", intensite = 1, children, ...props }: ProprietesVerre<T>,
) {
  // `as` reste générique côté appelant (c'est lui qui décide des attributs
  // acceptés) ; à l'intérieur, la balise est ramenée au type large de React,
  // seul type que JSX sait instancier sans connaître `T`.
  const Tag: ElementType = as ?? "div";
  const ref = useRef<HTMLElement | null>(null);
  const brillance = useRef<HTMLSpanElement | null>(null);

  const bouge = (e: MouseEvent) => {
    const el = ref.current, b = brillance.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    b.style.setProperty("--mx", `${e.clientX - r.left}px`);
    b.style.setProperty("--my", `${e.clientY - r.top}px`);
    b.style.opacity = String(0.9 * intensite);
  };
  const sort = () => { if (brillance.current) brillance.current.style.opacity = "0"; };

  return (
    <Tag ref={ref} className={`${styles.verre} ${className}`} onMouseMove={bouge} onMouseLeave={sort} {...props}>
      <span ref={brillance} className={styles.verre__brillance} aria-hidden="true" />
      <span className={styles["verre__liseré"]} aria-hidden="true" />
      {children}
    </Tag>
  );
}
