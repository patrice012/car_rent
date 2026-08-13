// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:227-255).
// Les données de tracé sont recopiées caractère pour caractère ; seule
// l'annotation de type est ajoutée.
import type { Forme } from "@/lib/types";

// La source ne décrit ici que les cinq carrosseries : « moto » est dessinée
// directement par `Silhouette`, sans entrée dans cette table.
export type FormeCarrosserie = Exclude<Forme, "moto">;

export type DefinitionSilhouette = {
  caisse: string;
  vitres: string[];
  roues: [number, number][];
  rayon: number;
  traits?: { d: string; w: number }[];
};

export const SILHOUETTES: Record<FormeCarrosserie, DefinitionSilhouette> = {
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
