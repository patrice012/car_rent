// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:256-263).
export type ProprietesRoue = {
  cx: number;
  cy: number;
  r: number;
};

export default function Roue({ cx, cy, r }: ProprietesRoue) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#080B14" stroke="rgba(255,255,255,.3)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={r * 0.5} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" />
    </g>
  );
}
