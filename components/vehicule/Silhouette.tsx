// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:265-322).
import type { CSSProperties } from "react";

import Roue from "@/components/vehicule/Roue";
import { SILHOUETTES } from "@/components/vehicule/silhouettes";
import type { Forme } from "@/lib/types";

export type ProprietesSilhouette = {
  forme?: Forme;
  teinte?: string;
  teinte2?: string;
  hauteur?: number;
};

export default function Silhouette(
  { forme = "berline", teinte = "#6C7BFF", teinte2 = "#B8C0FF", hauteur = 132 }: ProprietesSilhouette,
) {
  const uid = `${forme}-${teinte.replace("#", "")}`;
  const defs = (
    <defs>
      <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor={teinte2} />
        <stop offset="55%" stopColor={teinte} />
        <stop offset="100%" stopColor="#0B0F1C" />
      </linearGradient>
      <linearGradient id={`v-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,.55)" />
        <stop offset="100%" stopColor="rgba(255,255,255,.10)" />
      </linearGradient>
      <radialGradient id={`h-${uid}`} cx="0.5" cy="0.5">
        <stop offset="0%" stopColor={teinte2} stopOpacity="0.5" />
        <stop offset="100%" stopColor={teinte2} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
  const cadre: CSSProperties = { width: "100%", height: hauteur, display: "block", overflow: "visible" };

  if (forme === "moto") {
    return (
      <svg viewBox="0 0 200 90" style={cadre} aria-hidden="true">
        {defs}
        <ellipse cx="100" cy="80" rx="82" ry="8" fill={`url(#h-${uid})`} />
        <path d="M70 62 L128 62" stroke="rgba(255,255,255,.35)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M54 64 L86 50 L118 48 L138 54 L148 64" stroke={teinte} strokeWidth="7"
          strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M146 34 L148 64" stroke="rgba(255,255,255,.5)" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M130 56 Q140 42 158 44" stroke={teinte2} strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M44 46 Q42 40 50 39 L84 38 Q92 38 94 45 L92 50 L52 52 Q44 52 44 46 Z" fill="#141827" />
        <path d="M96 46 Q102 36 118 36 Q131 36 135 44 L135 49 L98 51 Z" fill={`url(#g-${uid})`} />
        <path d="M136 30 L162 28" stroke="rgba(255,255,255,.6)" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="157" cy="37" r="6" fill="#FFE9B8" opacity="0.92" />
        <Roue cx={54} cy={64} r={16} />
        <Roue cx={148} cy={64} r={16} />
      </svg>
    );
  }

  const s = SILHOUETTES[forme] || SILHOUETTES.berline;
  return (
    <svg viewBox="0 0 200 90" style={cadre} aria-hidden="true">
      {defs}
      <ellipse cx="100" cy="80" rx="90" ry="9" fill={`url(#h-${uid})`} />
      <path d={s.caisse} fill={`url(#g-${uid})`} />
      <path d={s.caisse} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="0.8" />
      {s.vitres.map((d, i) => <path key={i} d={d} fill={`url(#v-${uid})`} />)}
      {(s.traits || []).map((t, i) => (
        <path key={i} d={t.d} stroke="rgba(255,255,255,.35)" strokeWidth={t.w} fill="none" />
      ))}
      {s.roues.map(([cx, cy], i) => <Roue key={i} cx={cx} cy={cy} r={s.rayon} />)}
      <ellipse cx="190" cy="52" rx="7" ry="3.5" fill="#FFE9B8" opacity="0.9" />
      <ellipse cx="10" cy="53" rx="5" ry="3" fill="#FF5A6E" opacity="0.75" />
    </svg>
  );
}
