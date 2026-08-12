const SILHOUETTES: Record<string, {
  caisse: string; vitres: string[]; roues: [number, number][]; rayon: number; traits?: { d: string; w: number }[];
}> = {
  berline: {
    caisse: "M8 56 Q8 44 22 41 L52 36 Q66 20 100 19 Q134 18 150 34 L178 40 Q192 44 192 56 L192 60 Q192 65 187 65 L13 65 Q8 65 8 60 Z",
    vitres: ["M62 36 Q74 26 97 25 L97 36 Z", "M103 25 Q126 27 140 36 L103 36 Z"],
    roues: [[52, 65], [152, 65]], rayon: 12,
  },
  suv: {
    caisse: "M8 52 Q8 40 20 37 L46 32 Q58 15 100 14 Q142 13 156 31 L180 37 Q192 41 192 54 L192 60 Q192 65 187 65 L13 65 Q8 65 8 58 Z",
    vitres: ["M56 32 Q68 21 97 20 L97 32 Z", "M103 20 Q132 22 146 32 L103 32 Z"],
    roues: [[52, 65], [152, 65]], rayon: 14,
  },
  sport: {
    caisse: "M6 58 Q6 47 20 44 L56 39 Q72 25 102 25 Q134 25 150 39 L182 44 Q194 47 194 58 L194 61 Q194 66 189 66 L11 66 Q6 66 6 61 Z",
    vitres: ["M66 39 Q78 31 99 30 L99 39 Z", "M105 30 Q126 32 138 39 L105 39 Z"],
    roues: [[54, 66], [150, 66]], rayon: 12,
  },
  van: {
    caisse: "M10 58 Q10 24 30 22 L118 20 Q140 20 152 33 L178 41 Q190 45 190 58 L190 61 Q190 66 185 66 L15 66 Q10 66 10 61 Z",
    vitres: ["M24 32 L86 31 L86 45 L24 45 Z", "M94 31 L120 31 Q134 33 142 42 L94 42 Z"],
    roues: [[46, 66], [152, 66]], rayon: 13,
  },
  pickup: {
    caisse: "M10 40 L10 58 Q10 65 17 65 L183 65 Q192 65 192 56 L192 50 Q192 44 183 42 L175 40 Q168 20 146 19 L106 18 Q92 18 88 30 L86 40 Z",
    vitres: ["M96 33 Q100 25 116 25 L116 35 L96 35 Z", "M122 25 L144 26 Q156 28 162 35 L122 35 Z"],
    roues: [[50, 65], [152, 65]], rayon: 14,
    traits: [{ d: "M12 42 L84 42", w: 2 }],
  },
};

function Roue({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#080B14" stroke="rgba(255,255,255,.3)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={r * 0.5} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" />
    </g>
  );
}

interface SilhouetteProps {
  forme?: string;
  teinte?: string;
  teinte2?: string;
  hauteur?: number;
}

export function Silhouette({ forme = "berline", teinte = "#6C7BFF", teinte2 = "#B8C0FF", hauteur = 132 }: SilhouetteProps) {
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
  const cadre = { width: "100%", height: hauteur, display: "block", overflow: "visible" } as const;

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
