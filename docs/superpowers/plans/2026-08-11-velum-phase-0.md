# Velum Togo — Phase 0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `velum-togo-location-vehicules_1.jsx` — a single 2574-line file that cannot run — into a deployable Next.js + TypeScript application with identical behaviour, tests, and CI.

**Architecture:** Next.js 15 App Router. The eight client-side `ecran` values become real routes so vehicle pages are server-rendered and indexable. The one file splits into `lib/` (pure logic, unit-tested), `components/` (presentational, extracted verbatim), and `app/` (routes and data fetching). Supabase stays the backend; RLS remains the sole authority on writes.

**Tech Stack:** Next.js 15, React 19, TypeScript 5, `@supabase/supabase-js` v2, `@supabase/ssr`, `lucide-react`, Vitest + Testing Library, Playwright, Supabase CLI, GitHub Actions, Vercel.

**Spec:** `docs/superpowers/specs/2026-08-11-velum-phase-0-design.md`

## Global Constraints

- **Source of truth for all extractions:** `velum-togo-location-vehicules_1.jsx` at the repository root. It stays untouched until Task 17. Cite it as `SOURCE:<start>-<end>`.
- **Extraction convention:** where a step says "extract `SOURCE:265-328`", copy that code verbatim, then apply only the changes the step lists (add types, swap a `className` for a CSS Module import). Extraction steps must not rewrite logic, rename variables, or adjust styling. This code already works; the risk is in changing it, not in moving it.
- **All identifiers stay French** — domain and infrastructure alike. `flotte`, `nbJours`, `Verre`, `rafraichir`. Do not anglicise anything, including new code.
- **No feature changes**, except the three exceptions in the spec's Non-goals: the offline `CATALOGUE` fallback is removed, admin identity moves to an `admins` table, and screens become URLs.
- **Rendered CSS output must not change.** Values move between files; none are edited.
- **No credentials in source.** Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, read from the environment.
- **The client never bypasses RLS.** No service-role key ships to the browser. Phase 0 introduces no service-role usage at all.
- **Node 20+**, npm as the package manager.
- Every task ends with a commit. Commit messages are in French, `type: sujet` form.

---

### Task 1: Scaffold the project and CI

Nothing runs today. This task's deliverable is a repository where `npm run dev`, `npm run build`, and `npm test` all work.

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `.env.local.example`, `.github/workflows/ci.yml`, `app/layout.tsx`, `app/page.tsx`, `tests/echafaudage.test.ts`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: nothing.
- Produces: `npm test` (Vitest), `npm run build`, `npm run dev`, `npm run lint`, `npm run typecheck`. Path alias `@/*` → repository root.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "velum-togo",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test"
  },
  "dependencies": {
    "@supabase/ssr": "^0.5.2",
    "@supabase/supabase-js": "^2.45.0",
    "lucide-react": "^0.460.0",
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.1.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "eslint": "^9.0.0",
    "eslint-config-next": "^15.0.0",
    "jsdom": "^25.0.0",
    "typescript": "^5.6.0",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "velum-togo-location-vehicules_1.jsx"]
}
```

The `exclude` of the original file matters: it is not valid TypeScript and would fail `typecheck` while it remains in the tree.

- [ ] **Step 3: Create `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`**

`next.config.ts`:

```ts
import type { NextConfig } from "next";

const config: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }] },
};

export default config;
```

`eslint.config.mjs`:

```js
import next from "eslint-config-next";

export default [
  { ignores: [".next/**", "node_modules/**", "velum-togo-location-vehicules_1.jsx"] },
  ...next(),
];
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/config.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
  resolve: { alias: { "@": resolve(__dirname, ".") } },
});
```

- [ ] **Step 4: Create `tests/config.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 5: Write the scaffold test**

`tests/echafaudage.test.ts` — proves the runner, the TypeScript transform, and the `@/` alias all work:

```ts
import { describe, expect, it } from "vitest";

describe("échafaudage", () => {
  it("exécute les tests TypeScript", () => {
    const somme = (a: number, b: number): number => a + b;
    expect(somme(2, 3)).toBe(5);
  });
});
```

- [ ] **Step 6: Run the test to verify the runner works**

Run: `npm install && npm test`
Expected: PASS, 1 test.

- [ ] **Step 7: Create the stub layout and page**

`app/layout.tsx`:

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Velum Togo — location de véhicules",
  description: "Location de véhicules à Lomé et dans tout le Togo.",
};

export default function RacineLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
```

`app/page.tsx`:

```tsx
export default function Accueil() {
  return <main>Velum Togo</main>;
}
```

- [ ] **Step 8: Create `.env.local.example`**

```bash
# Supabase — Project Settings > API
# La clé « anon » est publique par conception : ce sont les règles RLS,
# côté serveur, qui décident qui peut écrire. Elle n'est pas un secret.
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

- [ ] **Step 9: Append to `.gitignore`**

```
# Next.js
.next/
next-env.d.ts
out/

# Tests
coverage/
playwright-report/
test-results/
```

Note `.gitignore` already contains `.env`, `.env.*`, and `node_modules/` — do not duplicate them. It also contains `.vscode/`, which is why `.vscode/human-simulator.json.example` is currently untracked; leave that alone.

- [ ] **Step 10: Create `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  verifier:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm test
      - run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: https://exemple.supabase.co
          NEXT_PUBLIC_SUPABASE_ANON_KEY: cle-de-test-pour-la-compilation
```

The build needs those variables present but not valid — nothing connects at build time in Phase 0.

- [ ] **Step 11: Verify the full pipeline locally**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all four succeed.

- [ ] **Step 12: Commit**

```bash
git add package.json tsconfig.json next.config.ts eslint.config.mjs vitest.config.ts \
        .env.local.example .gitignore .github app tests
git commit -m "chore: échafaudage Next.js, TypeScript, Vitest et CI"
```

---

### Task 2: Extract formatting helpers

**Files:**
- Create: `lib/format.ts`, `tests/lib/format.test.ts`
- Reference: `SOURCE:202-207`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `iso(d: Date): string`
  - `dansNJours(n: number): string`
  - `nbJours(a: string, b: string): number`
  - `nombre(n: number): string`
  - `fcfa(n: number): string`
  - `dateCourte(s: string): string`

- [ ] **Step 1: Write the failing tests**

`tests/lib/format.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { dansNJours, dateCourte, fcfa, iso, nbJours, nombre } from "@/lib/format";

describe("iso", () => {
  it("rend une date au format AAAA-MM-JJ", () => {
    expect(iso(new Date("2026-08-11T14:30:00Z"))).toBe("2026-08-11");
  });
});

describe("dansNJours", () => {
  it("rend une date future au format ISO court", () => {
    expect(dansNJours(2)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("avance bien du nombre de jours demandé", () => {
    const depart = new Date(dansNJours(0));
    const arrivee = new Date(dansNJours(5));
    expect(Math.round((+arrivee - +depart) / 86400000)).toBe(5);
  });
});

describe("nbJours", () => {
  it("compte les jours entre deux dates", () => {
    expect(nbJours("2026-08-10", "2026-08-15")).toBe(5);
  });

  it("rend au moins un jour quand les dates sont identiques", () => {
    expect(nbJours("2026-08-10", "2026-08-10")).toBe(1);
  });

  it("rend au moins un jour quand le retour précède le départ", () => {
    expect(nbJours("2026-08-15", "2026-08-10")).toBe(1);
  });
});

describe("nombre", () => {
  it("sépare les milliers à la française", () => {
    // Intl utilise une espace insécable étroite (U+202F) en fr-FR.
    expect(nombre(18000).replace(/\s/g, " ")).toBe("18 000");
  });
});

describe("fcfa", () => {
  it("suffixe la devise", () => {
    expect(fcfa(18000).replace(/\s/g, " ")).toBe("18 000 F CFA");
  });
});

describe("dateCourte", () => {
  it("rend jour et mois abrégé", () => {
    expect(dateCourte("2026-08-11")).toMatch(/^11 août/);
  });
});
```

The `replace(/\s/g, " ")` guards are deliberate: `Intl.NumberFormat("fr-FR")` emits U+202F, not a plain space, and a test asserting a plain space fails confusingly.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run tests/lib/format.test.ts`
Expected: FAIL — cannot resolve `@/lib/format`.

- [ ] **Step 3: Write `lib/format.ts`**

Extract `SOURCE:202-207` verbatim, adding types and `export`:

```ts
export const iso = (d: Date): string => d.toISOString().slice(0, 10);

export const dansNJours = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const nbJours = (a: string, b: string): number =>
  Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) || 1);

export const nombre = (n: number): string => new Intl.NumberFormat("fr-FR").format(n);

export const fcfa = (n: number): string => `${nombre(n)} F CFA`;

export const dateCourte = (s: string): string =>
  new Date(s).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
```

The only change from source is `new Date(b) - new Date(a)` becoming `+new Date(b) - +new Date(a)`; TypeScript rejects arithmetic on `Date`. Behaviour is identical.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run tests/lib/format.test.ts`
Expected: PASS, 9 tests.

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts tests/lib/format.test.ts
git commit -m "feat: extraction des utilitaires de formatage"
```

---

### Task 3: Extract domain types, constants, and business logic

The price calculation currently lives inside a `useMemo` (`SOURCE:737-745`), so it cannot be tested. This task lifts it into a pure function. It is the single most valuable test target in Phase 0 — it decides what customers are charged.

**Files:**
- Create: `lib/types.ts`, `lib/constantes.ts`, `lib/domaine.ts`, `tests/lib/domaine.test.ts`
- Reference: `SOURCE:93-125` (constants), `SOURCE:139-166` (contact), `SOURCE:180-226` (columns, `photosDe`, `refReservation`, `normPlaque`), `SOURCE:737-745` (price memo)

**Interfaces:**
- Consumes: `@/lib/format`.
- Produces:
  - `lib/types.ts`: `Vehicule`, `Categorie`, `Forme`, `Option`, `OptionCalculee`, `Calcul`, `Moyen`
  - `lib/constantes.ts`: `CATEGORIES`, `CATS_SAISIE`, `FORMES`, `AGENCES`, `OPTIONS`, `MOYENS`, `FRAIS_DOSSIER`, `CONTACT`, `COLONNES`, `lienAppel()`, `lienWhatsApp(message: string): string`, `MOT_GENERAL`
  - `lib/domaine.ts`: `photosDe(v)`, `refReservation()`, `normPlaque(saisie)`, `calculPrix(prixJour, jours, idsOptions)`

- [ ] **Step 1: Write `lib/types.ts`**

Field names and types are read off the `vehicules` table in `velum-supabase-setup.sql:22-44`.

```ts
import type { LucideIcon } from "lucide-react";

export type Categorie = "Citadine" | "Berline" | "4×4" | "Utilitaire" | "Moto";
export type Forme = "berline" | "suv" | "pickup" | "van" | "sport" | "moto";
export type Boite = "Manuelle" | "Auto";

export type Vehicule = {
  id: number;
  marque: string;
  modele: string;
  cat: Categorie;
  forme: Forme;
  photo: string;
  photos: string[];
  prix: number;
  caution: number;
  note: number;
  avis: number;
  places: number;
  bagages: number;
  boite: Boite;
  energie: string;
  puissance: string;
  km: string;
  plaque: string;
  clim: boolean;
  teinte: string;
  teinte2: string;
  accroche: string;
  cree_le?: string;
};

export type Option = {
  id: string;
  label: string;
  detail: string;
  prix: number;
  parJour: boolean;
  icone: LucideIcon;
};

export type OptionCalculee = Option & { montant: number };

export type Calcul = {
  base: number;
  opts: OptionCalculee[];
  sommeOpts: number;
  total: number;
};

export type Moyen = {
  id: "tmoney" | "flooz" | "carte" | "especes";
  label: string;
  detail: string;
  icone: LucideIcon;
};
```

- [ ] **Step 2: Write `lib/constantes.ts`**

Extract `SOURCE:93-125` and `SOURCE:139-190` verbatim. Add the type annotations below; change no values.

```ts
import { Banknote, CreditCard, Smartphone, UserRound } from "lucide-react";
import type { Categorie, Moyen, Option } from "@/lib/types";

export const CATEGORIES: readonly ("Tout" | Categorie)[] =
  ["Tout", "Citadine", "Berline", "4×4", "Utilitaire", "Moto"] as const;

export const CATS_SAISIE = CATEGORIES.slice(1) as readonly Categorie[];

export const AGENCES = [
  "Lomé — Aéroport Gnassingbé Eyadéma",
  "Lomé — Boulevard du 13 Janvier",
  "Lomé — Agoè Assiyéyé",
] as const;

export const OPTIONS: readonly Option[] = [
  {
    id: "chauffeur",
    label: "Chauffeur professionnel",
    detail: "Connaît les axes Lomé–Kara–Dapaong",
    prix: 15000,
    parJour: true,
    icone: UserRound,
  },
];

export const MOYENS: readonly Moyen[] = [
  { id: "tmoney", label: "T-Money", detail: "Togocom", icone: Smartphone },
  { id: "flooz", label: "Flooz", detail: "Moov Africa", icone: Smartphone },
  { id: "carte", label: "Carte bancaire", detail: "Visa · Mastercard", icone: CreditCard },
  { id: "especes", label: "Espèces à l'agence", detail: "Au retrait du véhicule", icone: Banknote },
];

export const FRAIS_DOSSIER = 5000;

/* Vos vrais numéros vont ici, au format international : l'indicatif du
   Togo (+228) suivi des huit chiffres, sans le zéro. Les espaces ne
   servent qu'à la lecture, le code les retire avant de fabriquer les
   liens. Mettez dans « whatsapp » le numéro du téléphone où le compte
   WhatsApp est installé, sinon la conversation n'aboutira nulle part. */
export const CONTACT = {
  appel: "+228 90 00 00 00",
  whatsapp: "+228 90 00 00 00",
  horaires: "Tous les jours, de 7 h à 21 h",
} as const;

/* tel: accepte le +, wa.me exige des chiffres seuls. */
export const lienAppel = (): string => `tel:${CONTACT.appel.replace(/[^\d+]/g, "")}`;

export const lienWhatsApp = (message: string): string => {
  const numero = CONTACT.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
};

export const MOT_GENERAL =
  "Bonjour Velum Togo, j'aimerais des renseignements sur la location d'un véhicule.";

/** Colonnes acceptées par la table — filtre ce qu'on envoie au serveur. */
export const COLONNES = [
  "marque", "modele", "cat", "forme", "photo", "photos", "prix", "caution",
  "note", "avis", "places", "bagages", "boite", "energie", "puissance", "km",
  "plaque", "clim", "teinte", "teinte2", "accroche",
] as const;
```

Also extract `FORMES` from `SOURCE:96-107` verbatim into this file.

`MOT_GENERAL` moves here from `SOURCE:735`, where it sat inside the component.

- [ ] **Step 3: Write the failing tests**

`tests/lib/domaine.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { calculPrix, normPlaque, photosDe, refReservation } from "@/lib/domaine";
import { FRAIS_DOSSIER } from "@/lib/constantes";

describe("photosDe", () => {
  it("préfère la liste quand elle existe", () => {
    expect(photosDe({ photos: ["a.jpg", "b.jpg"], photo: "vieux.jpg" })).toEqual(["a.jpg", "b.jpg"]);
  });

  it("retombe sur l'ancien champ photo quand la liste manque", () => {
    expect(photosDe({ photo: "vieux.jpg" })).toEqual(["vieux.jpg"]);
  });

  it("respecte une liste vide — c'est ainsi que « Tout retirer » efface une photo héritée", () => {
    expect(photosDe({ photos: [], photo: "vieux.jpg" })).toEqual([]);
  });

  it("écarte les entrées vides", () => {
    expect(photosDe({ photos: ["a.jpg", "", "b.jpg"] })).toEqual(["a.jpg", "b.jpg"]);
  });

  it("rend une liste vide sans données", () => {
    expect(photosDe(null)).toEqual([]);
  });
});

describe("normPlaque", () => {
  it("impose le format togolais 1234-AB", () => {
    expect(normPlaque("2418ac")).toBe("2418-AC");
  });

  it("laisse les chiffres seuls tant qu'aucune lettre n'est saisie", () => {
    expect(normPlaque("2418")).toBe("2418");
  });

  it("tronque au-delà de quatre chiffres et deux lettres", () => {
    expect(normPlaque("123456ABCD")).toBe("1234-AB");
  });

  it("ignore la ponctuation", () => {
    expect(normPlaque("24-18 / AC")).toBe("2418-AC");
  });
});

describe("refReservation", () => {
  it("respecte le format 1234-AB", () => {
    expect(refReservation()).toMatch(/^\d{4}-[A-Z]{2}$/);
  });

  it("n'emploie aucune lettre ambiguë (I, O, Q, U)", () => {
    const refs = Array.from({ length: 300 }, refReservation).join("");
    expect(refs).not.toMatch(/[IOQU]/);
  });

  it("produit des valeurs distinctes", () => {
    const vues = new Set(Array.from({ length: 100 }, refReservation));
    expect(vues.size).toBeGreaterThan(90);
  });
});

describe("calculPrix", () => {
  it("multiplie le prix journalier par le nombre de jours", () => {
    const c = calculPrix(18000, 3, []);
    expect(c.base).toBe(54000);
  });

  it("ajoute toujours les frais de dossier", () => {
    expect(calculPrix(18000, 3, []).total).toBe(54000 + FRAIS_DOSSIER);
  });

  it("facture l'option chauffeur par jour", () => {
    const c = calculPrix(18000, 3, ["chauffeur"]);
    expect(c.sommeOpts).toBe(45000);
    expect(c.total).toBe(54000 + 45000 + FRAIS_DOSSIER);
  });

  it("ignore une option inconnue", () => {
    expect(calculPrix(18000, 3, ["inexistante"]).sommeOpts).toBe(0);
  });

  it("détaille chaque option retenue avec son montant", () => {
    const c = calculPrix(18000, 2, ["chauffeur"]);
    expect(c.opts).toHaveLength(1);
    expect(c.opts[0].id).toBe("chauffeur");
    expect(c.opts[0].montant).toBe(30000);
  });

  it("facture une location d'un jour au tarif d'un jour", () => {
    expect(calculPrix(18000, 1, []).total).toBe(18000 + FRAIS_DOSSIER);
  });
});
```

- [ ] **Step 4: Run the tests to verify they fail**

Run: `npx vitest run tests/lib/domaine.test.ts`
Expected: FAIL — cannot resolve `@/lib/domaine`.

- [ ] **Step 5: Write `lib/domaine.ts`**

`photosDe`, `refReservation`, and `normPlaque` are extracted from `SOURCE:191-226` verbatim with types added. `calculPrix` is lifted out of the `useMemo` at `SOURCE:737-745`, taking `prixJour` instead of the whole vehicle so it can be tested without one.

```ts
import { FRAIS_DOSSIER, OPTIONS } from "@/lib/constantes";
import type { Calcul, OptionCalculee } from "@/lib/types";

/**
 * Liste des photos d'un véhicule, dans l'ordre d'affichage.
 * Les fiches d'avant la galerie n'avaient qu'un champ « photo » : on le
 * relit ici pour qu'aucune image déjà publiée ne disparaisse.
 */
export function photosDe(v: { photos?: string[] | null; photo?: string | null } | null): string[] {
  /* Une liste présente fait autorité, même vide : c'est ainsi que
     « Tout retirer » peut effacer une photo héritée de l'ancien champ. */
  if (Array.isArray(v?.photos)) return v.photos.filter(Boolean);
  return v?.photo ? [v.photo] : [];
}

export function refReservation(): string {
  const L = "ABCDEFGHJKLMNPRSTVWXYZ";
  const l = () => L[Math.floor(Math.random() * L.length)];
  return `${Math.floor(Math.random() * 9000) + 1000}-${l()}${l()}`;
}

/** Impose le format togolais 1234-AB */
export function normPlaque(saisie: string): string {
  const brut = String(saisie).toUpperCase();
  const chiffres = brut.replace(/[^0-9]/g, "").slice(0, 4);
  const lettres = brut.replace(/[^A-Z]/g, "").slice(0, 2);
  return lettres ? `${chiffres}-${lettres}` : chiffres;
}

/** Prix d'une location : base + options retenues + frais de dossier. */
export function calculPrix(prixJour: number, jours: number, idsOptions: string[]): Calcul {
  const base = prixJour * jours;
  const opts: OptionCalculee[] = OPTIONS
    .filter((o) => idsOptions.includes(o.id))
    .map((o) => ({ ...o, montant: o.parJour ? o.prix * jours : o.prix }));
  const sommeOpts = opts.reduce((s, o) => s + o.montant, 0);
  return { base, opts, sommeOpts, total: base + sommeOpts + FRAIS_DOSSIER };
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npx vitest run tests/lib/domaine.test.ts`
Expected: PASS, 18 tests.

- [ ] **Step 7: Commit**

```bash
git add lib/types.ts lib/constantes.ts lib/domaine.ts tests/lib/domaine.test.ts
git commit -m "feat: extraction des types, constantes et logique métier"
```

---

### Task 4: Migrations, the admins table, and seed data

Replaces the hardcoded admin email in `est_admin()` with a table, and moves the schema from a paste-into-console file to versioned migrations.

**Files:**
- Create: `supabase/migrations/20260811000001_catalogue.sql`, `supabase/migrations/20260811000002_admins.sql`, `supabase/migrations/20260811000003_seed_catalogue.sql`, `supabase/config.toml` (generated), `docs/base-de-donnees.md`
- Reference: `velum-supabase-setup.sql` (whole file), `SOURCE:20-92` (CATALOGUE)

**Interfaces:**
- Consumes: nothing.
- Produces: tables `public.vehicules`, `public.admins`; function `public.est_admin()`; storage bucket `photos`; all RLS policies.

- [ ] **Step 1: Initialise the Supabase CLI**

Run: `npx supabase init`
Expected: creates `supabase/config.toml`.

- [ ] **Step 2: Write migration 1 — the catalogue**

`supabase/migrations/20260811000001_catalogue.sql`: copy `velum-supabase-setup.sql:22-54` (the `create table` and the `photos` backfill) verbatim. Drop the `alter table ... add column if not exists` and the backfill `update` — they exist to upgrade an older deployment, and a fresh migration chain has no older deployment. Add the column directly in `create table`, which `velum-supabase-setup.sql:43` already does.

- [ ] **Step 3: Write migration 2 — admins and policies**

`supabase/migrations/20260811000002_admins.sql`:

```sql
-- Qui a le droit d'écrire.
--
-- Remplace l'email codé en dur dans est_admin(). La garantie est la
-- même : la fonction lit l'email du jeton signé par Supabase, qui ne
-- peut être ni fabriqué ni modifié depuis le navigateur. Un visiteur
-- peut réécrire tout le code de l'application, il n'obtiendra jamais un
-- jeton portant un email inscrit ici.
--
-- Ce qui change : il peut y en avoir plusieurs, et en ajouter un ne
-- demande plus de modifier une fonction en production.

create table if not exists public.admins (
  email    text primary key,
  ajoute_le timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
     where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Seul un admin voit la liste des admins. « security definer » sur
-- est_admin() est indispensable : sans lui, la politique interrogerait
-- admins, qui appelle est_admin(), qui interroge admins — récursion
-- infinie et erreur à chaque requête.
drop policy if exists "admins visibles par admins" on public.admins;
create policy "admins visibles par admins"
  on public.admins for select
  using (public.est_admin());

-- Le catalogue : lecture publique, écriture réservée.
alter table public.vehicules enable row level security;

drop policy if exists "catalogue visible par tous"     on public.vehicules;
drop policy if exists "catalogue modifiable par admin" on public.vehicules;

create policy "catalogue visible par tous"
  on public.vehicules for select
  using (true);

-- « using » filtre les lignes existantes, « with check » valide les
-- nouvelles valeurs. Les deux sont nécessaires.
create policy "catalogue modifiable par admin"
  on public.vehicules for all
  using (public.est_admin())
  with check (public.est_admin());

-- Les photos.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "photos visibles par tous"    on storage.objects;
drop policy if exists "photos envoyees par admin"   on storage.objects;
drop policy if exists "photos remplacees par admin" on storage.objects;
drop policy if exists "photos supprimees par admin" on storage.objects;

create policy "photos visibles par tous"
  on storage.objects for select
  using (bucket_id = 'photos');

create policy "photos envoyees par admin"
  on storage.objects for insert
  with check (bucket_id = 'photos' and public.est_admin());

create policy "photos remplacees par admin"
  on storage.objects for update
  using (bucket_id = 'photos' and public.est_admin());

create policy "photos supprimees par admin"
  on storage.objects for delete
  using (bucket_id = 'photos' and public.est_admin());
```

Copy the storage policies from `velum-supabase-setup.sql:106-129` — verify them against the source rather than trusting the transcription above.

The `security definer` addition is required and is not in the original: the original `est_admin()` read a literal and touched no table, so it could not recurse. Reading `admins` from inside a policy on `admins` can.

- [ ] **Step 4: Write migration 3 — seed data**

`supabase/migrations/20260811000003_seed_catalogue.sql`: translate the ten objects in `SOURCE:20-92` into one `insert into public.vehicules (...) values ...`. Omit `id` — the column is `generated always as identity` and rejects explicit values. Guard the whole insert with `where not exists (select 1 from public.vehicules)` so re-running never duplicates the fleet.

- [ ] **Step 5: Apply the migrations locally and verify**

Run: `npx supabase start && npx supabase db reset`
Expected: all three migrations apply with no error.

Then verify the recursion concern is actually resolved:

Run: `npx supabase db reset && psql "$(npx supabase status -o env | grep DB_URL | cut -d= -f2-)" -c "select public.est_admin();"`
Expected: returns `f` — false, not a recursion error. A stack-depth error here means `security definer` or `search_path` is wrong.

- [ ] **Step 6: Document the operational steps**

`docs/base-de-donnees.md`: how to create the two projects (`velum-dev`, `velum-prod`), how to link the CLI (`npx supabase link --project-ref <ref>`), how to push (`npx supabase db push`), and the one manual step — inserting the first admin, which cannot be seeded because it is a personal email:

```sql
insert into public.admins (email) values ('votre.email@exemple.com');
```

- [ ] **Step 7: Commit**

```bash
git add supabase docs/base-de-donnees.md
git commit -m "feat: migrations versionnées et table admins"
```

---

### Task 5: Supabase clients and the fleet query

Removes the offline fallback. This is exception 1 from the spec's Non-goals.

**Files:**
- Create: `lib/supabase/client.ts`, `lib/supabase/serveur.ts`, `lib/flotte.ts`, `tests/lib/flotte.test.ts`
- Reference: `SOURCE:168-177` (client creation), `SOURCE:688-696` (`rafraichir`), `SOURCE:1262-1270` (`messageErreur`)

**Interfaces:**
- Consumes: `@/lib/types`.
- Produces:
  - `navigateurSupabase(): SupabaseClient` — browser client
  - `serveurSupabase(): Promise<SupabaseClient>` — server client, cookie-aware
  - `chargerFlotte(): Promise<Vehicule[]>` — throws `ErreurFlotte` on failure
  - `class ErreurFlotte extends Error`
  - `messageErreur(brut: string): string`

- [ ] **Step 1: Write the failing tests**

`tests/lib/flotte.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { ErreurFlotte, chargerFlotte, messageErreur } from "@/lib/flotte";

function clientFactice(reponse: { data: unknown; error: { message: string } | null }) {
  return {
    from: () => ({ select: () => ({ order: () => Promise.resolve(reponse) }) }),
  } as never;
}

describe("messageErreur", () => {
  it("traduit une panne réseau en langage clair", () => {
    expect(messageErreur("Failed to fetch")).toMatch(/connexion/i);
  });

  it("laisse passer un message déjà lisible", () => {
    expect(messageErreur("Invalid login credentials")).toBeTruthy();
  });
});

describe("chargerFlotte", () => {
  it("rend les véhicules quand la requête aboutit", async () => {
    const flotte = await chargerFlotte(clientFactice({
      data: [{ id: 1, marque: "Kia", modele: "Picanto" }],
      error: null,
    }));
    expect(flotte).toHaveLength(1);
    expect(flotte[0].marque).toBe("Kia");
  });

  it("lève une ErreurFlotte quand la base répond une erreur", async () => {
    await expect(
      chargerFlotte(clientFactice({ data: null, error: { message: "Failed to fetch" } })),
    ).rejects.toBeInstanceOf(ErreurFlotte);
  });

  it("ne retombe jamais sur un catalogue d'exemple", async () => {
    // Une panne doit se voir. Afficher dix véhicules inventés ferait
    // téléphoner des clients pour des voitures qui n'existent pas.
    await expect(
      chargerFlotte(clientFactice({ data: null, error: { message: "boom" } })),
    ).rejects.toThrow();
  });

  it("rend une liste vide quand la base est vide", async () => {
    expect(await chargerFlotte(clientFactice({ data: [], error: null }))).toEqual([]);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run tests/lib/flotte.test.ts`
Expected: FAIL — cannot resolve `@/lib/flotte`.

- [ ] **Step 3: Write `lib/supabase/client.ts` and `lib/supabase/serveur.ts`**

```ts
// lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";

export function navigateurSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
```

```ts
// lib/supabase/serveur.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function serveurSupabase() {
  const magasin = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => magasin.getAll(),
        setAll: (liste) => {
          /* Les composants serveur ne peuvent pas écrire de cookies ;
             le middleware rafraîchit la session. Ignorer est correct. */
          try {
            liste.forEach(({ name, value, options }) => magasin.set(name, value, options));
          } catch { /* appelé depuis un composant serveur */ }
        },
      },
    },
  );
}
```

- [ ] **Step 4: Write `lib/flotte.ts`**

`messageErreur` is extracted from `SOURCE:1262-1270` verbatim — read that function and keep its exact mappings.

```ts
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Vehicule } from "@/lib/types";

export class ErreurFlotte extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ErreurFlotte";
  }
}

/* Extrait verbatim de SOURCE:1262-1269. */
export function messageErreur(brut: string): string {
  const m = String(brut || "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Cette adresse n'a pas encore été confirmée. Vérifiez votre boîte mail.";
  if (m.includes("too many requests") || m.includes("rate limit")) return "Trop de tentatives. Patientez une minute avant de réessayer.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Serveur injoignable. Vérifiez votre connexion internet.";
  return brut || "La connexion a échoué.";
}

/**
 * Charge le catalogue. En cas de panne, lève : il n'existe aucun
 * catalogue de repli. Montrer des véhicules d'exemple ferait
 * téléphoner des clients pour des voitures qui n'existent pas.
 */
export async function chargerFlotte(sb: SupabaseClient): Promise<Vehicule[]> {
  const { data, error } = await sb.from("vehicules").select("*").order("id");
  if (error) throw new ErreurFlotte(messageErreur(error.message));
  return (data ?? []) as Vehicule[];
}
```

The five cases above are the complete set from source — verify against `SOURCE:1262-1269` and add nothing.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx vitest run tests/lib/flotte.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 6: Commit**

```bash
git add lib/supabase lib/flotte.ts tests/lib/flotte.test.ts
git commit -m "feat: clients Supabase et chargement du catalogue sans repli"
```

---

### Task 6: Styles — tokens and globals

**Files:**
- Create: `styles/tokens.css`, `styles/globals.css`
- Modify: `app/layout.tsx`
- Reference: `SOURCE:2008-2574` (the whole `CSS` string)

**Interfaces:**
- Consumes: nothing.
- Produces: CSS custom properties on `.app` (`--nuit`, `--indigo`, `--vert`, `--ambre`, `--laterite`, `--rouge`, `--encre`, `--encre-douce`, `--encre-faible`, `--display`, `--corps`, `--data`); global classes `.app`, `.nuit`, `.halo*`, `.horizon`, `.asphalte`, `.cadre`, `.tete`, `.marque*`; `@keyframes derive`, `fondu`, `monte`.

- [ ] **Step 1: Create `styles/tokens.css`**

Extract `SOURCE:2009-2023` — the `.app` block with the custom properties and base element rules — plus `.app *`, `.app button`, `.app input,...` verbatim.

- [ ] **Step 2: Create `styles/globals.css`**

Extract the atmosphere and structure sections verbatim: `.nuit`, `.halo`, `.halo--indigo`, `.halo--laterite`, `.halo--sodium`, `.horizon`, `.asphalte`, `@keyframes derive` (`SOURCE:2025-2039`), then `.verre*` (`SOURCE:2041-2053`) and `.cadre`/`.tete`/`.marque*`/`.pastille` (`SOURCE:2055-2065` onward).

Also extract the reduced-motion block from the end of the file (`SOURCE:2570-2573`) — it must survive the split.

`@import "./tokens.css";` at the top.

Component-specific rules stay behind for now; each is moved by the task that extracts its component. Track which rules remain unclaimed — Task 17 verifies none were dropped.

- [ ] **Step 3: Add the fonts and stylesheet to the layout**

The original injects a Google Fonts `<link>` from a `useEffect` (`SOURCE:707-714`). Replace it with `next/font`, which self-hosts the files, removes a render-blocking request, and eliminates the flash of unstyled text. This is a mechanism change, not a design change — the same three families at the same weights.

```tsx
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import type { Metadata } from "next";

const display = Bricolage_Grotesque({
  subsets: ["latin"], weight: ["500", "700", "800"], variable: "--police-display",
});
const corps = Inter({
  subsets: ["latin"], weight: ["400", "500", "600"], variable: "--police-corps",
});
const data = JetBrains_Mono({
  subsets: ["latin"], weight: ["500", "700"], variable: "--police-data",
});

export const metadata: Metadata = {
  title: "Velum Togo — location de véhicules à Lomé",
  description:
    "Citadines, berlines, 4×4 et utilitaires en location à Lomé et dans tout le Togo. "
    + "Paiement T-Money ou Flooz, retrait en agence.",
};

export default function RacineLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${corps.variable} ${data.variable}`}>
      <body>
        <div className="app">
          <div className="nuit" aria-hidden="true">
            <div className="halo halo--indigo" />
            <div className="halo halo--laterite" />
            <div className="halo halo--sodium" />
            <div className="horizon" />
            <div className="asphalte" />
          </div>
          <main className="cadre">{children}</main>
        </div>
      </body>
    </html>
  );
}
```

In `tokens.css`, change the three font declarations to consume the CSS variables `next/font` provides:

```css
--display: var(--police-display), system-ui, sans-serif;
--corps: var(--police-corps), system-ui, -apple-system, sans-serif;
--data: var(--police-data), ui-monospace, monospace;
```

The `.nuit` / `.cadre` markup is lifted from `SOURCE:772-785`.

- [ ] **Step 4: Verify visually**

Run: `npm run dev`, open `http://localhost:3000`
Expected: the dark background, the three drifting coloured halos, the horizon line, and the asphalt gradient all render as in the original. Compare side by side against a screenshot of the original before proceeding.

- [ ] **Step 5: Commit**

```bash
git add styles app/layout.tsx
git commit -m "feat: extraction des jetons de style et du décor global"
```

---

### Task 7: UI primitives

**Files:**
- Create: `components/ui/Verre.tsx`, `components/ui/Verre.module.css`, `components/ui/DrapeauTogo.tsx`, `components/ui/LogoWhatsApp.tsx`, `components/vehicule/Plaque.tsx`, `components/vehicule/Plaque.module.css`, `tests/components/Verre.test.tsx`
- Reference: `SOURCE:442-511`

**Interfaces:**
- Consumes: `@/styles`.
- Produces:
  - `<Verre as={Tag} className intensite children {...props} />` — default `as="div"`, `intensite=1`
  - `<DrapeauTogo />`
  - `<LogoWhatsApp taille={16} />`
  - `<Plaque texte taille="s"|"m"|"l" tonalite="claire"|"sombre" />`

- [ ] **Step 1: Write the failing test**

`tests/components/Verre.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Verre from "@/components/ui/Verre";

describe("Verre", () => {
  it("rend un div par défaut", () => {
    render(<Verre>contenu</Verre>);
    expect(screen.getByText("contenu").tagName).toBe("DIV");
  });

  it("prend la balise demandée", () => {
    render(<Verre as="a" href="https://exemple.tg">lien</Verre>);
    expect(screen.getByText("lien").tagName).toBe("A");
  });

  it("transmet les attributs supplémentaires", () => {
    render(<Verre as="button" aria-label="Ouvrir le guide">?</Verre>);
    expect(screen.getByLabelText("Ouvrir le guide")).toBeInTheDocument();
  });
});
```

`Verre` is the one presentational component worth testing: it is polymorphic, so the `as` prop and prop forwarding are real logic, and every surface in the application depends on it.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/components/Verre.test.tsx`
Expected: FAIL — cannot resolve `@/components/ui/Verre`.

- [ ] **Step 3: Extract the four components**

- `Verre` from `SOURCE:471-500` — it tracks pointer position into `--mx`/`--my` for the shine effect, so it needs `"use client"`.
- `DrapeauTogo` from `SOURCE:442-454` — pure SVG, no directive needed.
- `Plaque` from `SOURCE:455-470` — pure, no directive.
- `LogoWhatsApp` from `SOURCE:501-511` — pure, no directive.

Type the props per the Interfaces block above. `Verre`'s polymorphic signature:

```tsx
type ProprietesVerre<T extends React.ElementType> = {
  as?: T;
  className?: string;
  intensite?: number;
  children?: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;
```

Move the `.verre*` rules from `styles/globals.css` into `Verre.module.css` and the `.plaque*` rules into `Plaque.module.css`, converting `className="verre"` to `className={styles.verre}`. Values are not edited.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run tests/components/Verre.test.tsx`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add components tests/components
git commit -m "feat: extraction des primitives d'interface"
```

---

### Task 8: Vehicle visuals — silhouettes and images

**Files:**
- Create: `components/vehicule/Silhouette.tsx`, `components/vehicule/Roue.tsx`, `components/vehicule/Visuel.tsx`, `components/vehicule/silhouettes.ts`, `components/vehicule/Visuel.module.css`
- Reference: `SOURCE:227-350`

**Interfaces:**
- Consumes: `@/lib/domaine` (`photosDe`), `@/lib/types`.
- Produces:
  - `<Silhouette forme teinte teinte2 hauteur />` — defaults `"berline"`, `"#6C7BFF"`, `"#B8C0FF"`, `132`
  - `<Roue cx cy r />`
  - `<Visuel v hauteur arrondi entier />` — defaults `132`, `16`, `false`
  - `SILHOUETTES: Record<Forme, { caisse: string; vitres: string[]; roues: [number, number][] }>`

- [ ] **Step 1: Extract `silhouettes.ts`**

`SILHOUETTES` from `SOURCE:227-255` — a map of SVG path strings per body shape. Copy the path data character for character; a single altered coordinate is invisible in review and wrong on screen. Type it as `Record<Forme, ...>` per the Interfaces block.

- [ ] **Step 2: Extract `Roue` and `Silhouette`**

From `SOURCE:256-328`, verbatim, typed. Both are pure SVG — no `"use client"`.

- [ ] **Step 3: Extract `Visuel`**

From `SOURCE:329-350`. It holds `const [casse, setCasse] = useState(false)` to fall back to the silhouette when an image fails to load, so it needs `"use client"`.

- [ ] **Step 4: Verify visually**

Temporarily render all six shapes in `app/page.tsx`:

```tsx
import Silhouette from "@/components/vehicule/Silhouette";

const FORMES_TEST = ["berline", "suv", "pickup", "van", "sport", "moto"] as const;

export default function Accueil() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      {FORMES_TEST.map((f) => <Silhouette key={f} forme={f} />)}
    </div>
  );
}
```

Run: `npm run dev`
Expected: six recognisable vehicle outlines with wheels. Revert this page change before committing — Task 10 writes the real one.

- [ ] **Step 5: Commit**

```bash
git add components/vehicule
git commit -m "feat: extraction des silhouettes et du visuel véhicule"
```

---

### Task 9: Gallery and lightbox

**Files:**
- Create: `components/vehicule/Galerie.tsx`, `components/vehicule/Galerie.module.css`, `components/vehicule/Visionneuse.tsx`, `components/vehicule/Visionneuse.module.css`
- Reference: `SOURCE:351-441`

**Interfaces:**
- Consumes: `@/components/vehicule/Visuel`, `@/lib/domaine` (`photosDe`).
- Produces: `<Galerie v />`, `<Visionneuse photos depart fermer />`

- [ ] **Step 1: Extract `Galerie`**

From `SOURCE:351-397`. Holds `useState` for the current index and the lightbox toggle — `"use client"`.

- [ ] **Step 2: Extract `Visionneuse`**

From `SOURCE:398-441`. Uses `createPortal` and binds keyboard handlers — `"use client"`.

`createPortal` targets `document.body`, which does not exist during server rendering. Guard the portal so it only mounts after hydration:

```tsx
const [monte, setMonte] = useState(false);
useEffect(() => setMonte(true), []);
if (!monte) return null;
```

This is required by the move to server rendering and does not change behaviour in the browser.

- [ ] **Step 3: Move the CSS**

Move `.galerie*` and `.visionneuse*` rules out of `styles/globals.css` into the two module files.

- [ ] **Step 4: Verify**

Run: `npm run typecheck && npm run build`
Expected: both succeed. A `document is not defined` error means the portal guard is missing or misplaced.

- [ ] **Step 5: Commit**

```bash
git add components/vehicule
git commit -m "feat: extraction de la galerie et de la visionneuse"
```

---

### Task 10: Explorer route with real server-side data

The first route that talks to Supabase, and where the offline fallback's removal becomes visible.

**Files:**
- Create: `components/catalogue/CarteVehicule.tsx`, `components/catalogue/CarteVehicule.module.css`, `components/catalogue/Filtres.tsx`, `components/catalogue/Recherche.tsx`, `components/catalogue/PanneCatalogue.tsx`, `app/erreur-catalogue.module.css`
- Modify: `app/page.tsx`
- Reference: `SOURCE:803-945` (the explorer screen), `SOURCE:716-734` (filtering)

**Interfaces:**
- Consumes: `chargerFlotte`, `serveurSupabase`, `ErreurFlotte`, `CATEGORIES`, `Visuel`, `Plaque`, `Verre`, `fcfa`.
- Produces: `<CarteVehicule v />`, `<Filtres categorie />`, `<Recherche valeur />`, `<PanneCatalogue message />`

- [ ] **Step 1: Extract the card and filter components**

`CarteVehicule` from the `liste.map(...)` body inside `SOURCE:803-945`. `Filtres` from the category pill row. Both were inline; give them explicit props per the Interfaces block.

`Filtres` and `Recherche` write to the URL rather than to `useState`, which is what makes a filtered view shareable:

```tsx
"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const params = useSearchParams();
const router = useRouter();
const chemin = usePathname();

const changer = (cle: string, valeur: string) => {
  const p = new URLSearchParams(params.toString());
  if (valeur && valeur !== "Tout") p.set(cle, valeur);
  else p.delete(cle);
  router.replace(`${chemin}?${p.toString()}`, { scroll: false });
};
```

- [ ] **Step 2: Write `PanneCatalogue`**

Replaces the silent fallback. It must never render vehicle data.

```tsx
import { CloudOff } from "lucide-react";
import Verre from "@/components/ui/Verre";
import { CONTACT, lienAppel } from "@/lib/constantes";
import styles from "@/app/erreur-catalogue.module.css";

export default function PanneCatalogue({ message }: { message: string }) {
  return (
    <Verre className={styles.panne}>
      <CloudOff size={28} />
      <h2>Le catalogue est momentanément indisponible</h2>
      <p>{message}</p>
      <p>
        Nos véhicules sont toujours là — seule la page ne répond pas.
        Appelez-nous au <a href={lienAppel()}>{CONTACT.appel}</a>, {CONTACT.horaires.toLowerCase()}.
      </p>
    </Verre>
  );
}
```

- [ ] **Step 3: Rewrite `app/page.tsx` as a server component**

```tsx
import { chargerFlotte, ErreurFlotte } from "@/lib/flotte";
import { serveurSupabase } from "@/lib/supabase/serveur";
import CarteVehicule from "@/components/catalogue/CarteVehicule";
import Filtres from "@/components/catalogue/Filtres";
import Recherche from "@/components/catalogue/Recherche";
import PanneCatalogue from "@/components/catalogue/PanneCatalogue";
import type { Vehicule } from "@/lib/types";

export default async function Explorer(
  { searchParams }: { searchParams: Promise<{ cat?: string; q?: string }> },
) {
  const { cat = "Tout", q = "" } = await searchParams;

  let flotte: Vehicule[];
  try {
    flotte = await chargerFlotte(await serveurSupabase());
  } catch (e) {
    return <PanneCatalogue message={e instanceof ErreurFlotte ? e.message : "Erreur inattendue."} />;
  }

  const requete = q.trim().toLowerCase();
  const liste = flotte.filter((v) => {
    const okCat = cat === "Tout" || v.cat === cat;
    const okQ = !requete
      || `${v.marque} ${v.modele} ${v.cat}`.toLowerCase().includes(requete);
    return okCat && okQ;
  });

  return (
    <>
      <Recherche valeur={q} />
      <Filtres categorie={cat} />
      {liste.map((v) => <CarteVehicule key={v.id} v={v} />)}
    </>
  );
}
```

The filter logic is `SOURCE:721-729` verbatim, moved from a `useMemo` to the server.

- [ ] **Step 4: Verify against a real database**

Prerequisite: `.env.local` filled in from a `velum-dev` project with the migrations pushed.

Run: `npm run dev`, open `http://localhost:3000`
Expected: the ten seeded vehicles render as cards. Filters and search narrow the list and update the URL. Copying the URL into a new tab reproduces the same filtered view.

- [ ] **Step 5: Verify the failure path**

Set `NEXT_PUBLIC_SUPABASE_URL` to `https://invalide.supabase.co` and reload.
Expected: `PanneCatalogue` with the phone number. **No vehicles.** Seeing ten cars here means the fallback survived somewhere.

Restore `.env.local` afterwards.

- [ ] **Step 6: Commit**

```bash
git add app components/catalogue
git commit -m "feat: écran explorer rendu côté serveur, sans catalogue de repli"
```

---

### Task 11: Vehicle detail route

Where SEO is actually won: one indexable URL per vehicle.

**Files:**
- Create: `app/vehicule/[id]/page.tsx`, `app/vehicule/[id]/page.module.css`, `app/vehicule/[id]/not-found.tsx`
- Reference: `SOURCE:946-1037`

**Interfaces:**
- Consumes: `chargerFlotte`, `serveurSupabase`, `Galerie`, `Plaque`, `Verre`, `fcfa`, `photosDe`.
- Produces: the route `/vehicule/[id]`; `generateMetadata`; `generateStaticParams`.

- [ ] **Step 1: Build the route**

Extract the detail markup from `SOURCE:946-1037` — the gallery, spec chips (places, bagages, boîte, énergie, puissance, km), the `accroche`, the price, the `caution`, and the reservation call to action, which becomes `<Link href={`/reserver/${v.id}`}>`.

Fetch the single vehicle server-side; call `notFound()` when the id does not exist.

- [ ] **Step 2: Add `generateMetadata`**

```tsx
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await serveurSupabase();
  const { data } = await sb.from("vehicules").select("*").eq("id", Number(id)).single();
  if (!data) return { title: "Véhicule introuvable — Velum Togo" };

  const v = data as Vehicule;
  return {
    title: `${v.marque} ${v.modele} en location à Lomé — ${fcfa(v.prix)} / jour | Velum Togo`,
    description: v.accroche,
    openGraph: {
      title: `${v.marque} ${v.modele} — Velum Togo`,
      description: v.accroche,
      images: photosDe(v).slice(0, 1),
    },
  };
}
```

The `accroche` field is doing real work here — lines like *"Garde au sol suffisante pour les pistes de la région des Plateaux"* are exactly what a search engine wants and what a competitor's generic listing lacks.

- [ ] **Step 3: Add `generateStaticParams`**

```tsx
export async function generateStaticParams() {
  try {
    const flotte = await chargerFlotte(await serveurSupabase());
    return flotte.map((v) => ({ id: String(v.id) }));
  } catch {
    return []; // La base indisponible au build ne doit pas casser le build.
  }
}
```

- [ ] **Step 4: Verify**

Run: `npm run dev`, open `http://localhost:3000/vehicule/8`
Expected: the Land Cruiser Prado page. `curl -s localhost:3000/vehicule/8 | grep -i "land cruiser"` returns a match — proving the content is in the server HTML, which is the whole point.

- [ ] **Step 5: Commit**

```bash
git add app/vehicule
git commit -m "feat: fiche véhicule avec URL propre et métadonnées"
```

---

### Task 12: Reservation, confirmation, and reservations list

Behaviour is preserved exactly, including the fact that nothing persists. Phase 1 fixes that.

**Files:**
- Create: `app/reserver/[id]/page.tsx`, `app/reserver/[id]/FormulaireReservation.tsx`, `app/reserver/[id]/confirmation/page.tsx`, `app/mes-reservations/page.tsx`, `components/reservation/Options.tsx`, `components/reservation/Recapitulatif.tsx`, `components/reservation/ChoixMoyen.tsx`, `lib/reservations.ts`
- Reference: `SOURCE:1038-1194` (payment, confirmation, reservations screens), `SOURCE:760-770` (`confirmer`), `SOURCE:746-755` (WhatsApp messages)

**Interfaces:**
- Consumes: `calculPrix`, `nbJours`, `fcfa`, `dateCourte`, `MOYENS`, `OPTIONS`, `AGENCES`, `lienWhatsApp`.
- Produces:
  - `type Reservation = { ref, vehicule, agence, depart, retour, jours, options, total, moyen, cree }`
  - `lireReservations(): Reservation[]`, `ajouterReservation(r): void` — `sessionStorage`-backed
  - `<Options ids onChange jours />`, `<Recapitulatif calcul jours />`, `<ChoixMoyen moyen onChange tel onTel />`

- [ ] **Step 1: Write `lib/reservations.ts`**

The original keeps reservations in `useState` (`SOURCE:636`), so they vanish on navigation. Now that screens are separate routes, in-memory state cannot survive the trip from the form to the confirmation page at all.

Use `sessionStorage`. This preserves the current guarantee exactly — reservations do not outlive the browsing session — while surviving navigation. It is not persistence and must not be mistaken for it.

```ts
import type { Vehicule } from "@/lib/types";

export type Reservation = {
  ref: string;
  vehicule: Vehicule;
  agence: string;
  depart: string;
  retour: string;
  jours: number;
  options: { id: string; label: string; montant: number }[];
  total: number;
  moyen: string;
  cree: string;
};

const CLE = "velum.reservations";

/* Phase 0 : rien n'est envoyé au serveur, exactement comme aujourd'hui.
   sessionStorage remplace le useState d'origine parce que les écrans
   sont devenus des pages distinctes. La persistance réelle est la
   phase 1. */
export function lireReservations(): Reservation[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(sessionStorage.getItem(CLE) ?? "[]") as Reservation[];
  } catch {
    return [];
  }
}

export function ajouterReservation(r: Reservation): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(CLE, JSON.stringify([r, ...lireReservations()]));
}
```

- [ ] **Step 2: Extract the reservation form**

`FormulaireReservation` is a client component holding what `SOURCE:1038-1128` held: `depart`, `retour`, `agence`, `options`, `moyen`, `tel`. Defaults from `SOURCE:627-628`: `dansNJours(2)` and `dansNJours(5)`.

Phone validation is `SOURCE:753-754` verbatim:

```ts
const mobile = moyen === "tmoney" || moyen === "flooz";
const telValide = !mobile || tel.replace(/\D/g, "").length >= 8;
```

On submit, reproduce `confirmer` from `SOURCE:760-770` — build the reservation with `refReservation()`, call `ajouterReservation`, then `router.push(`/reserver/${id}/confirmation?ref=${ref}`)`.

- [ ] **Step 3: Extract confirmation and reservations list**

Confirmation from `SOURCE:1129-1168`, reading the reference from the query string and the record from `lireReservations()`. The pre-written WhatsApp message is `motReservation` from `SOURCE:750-755`.

`/mes-reservations` from `SOURCE:1169-1194`, reading `lireReservations()`, with the same empty state.

- [ ] **Step 4: Verify the full flow**

Run: `npm run dev`
Steps: open a vehicle → **Réserver** → set dates → tick chauffeur → pick T-Money → enter `90000000` → confirm.
Expected: a confirmation page with a `1234-AB` reference. The total matches `prix × jours + 15000 × jours + 5000`. `/mes-reservations` lists it. The WhatsApp link carries the reference.

Also confirm the phone field blocks submission with fewer than 8 digits when T-Money or Flooz is selected, and does not block for cash or card.

- [ ] **Step 5: Commit**

```bash
git add app/reserver app/mes-reservations components/reservation lib/reservations.ts
git commit -m "feat: parcours de réservation, confirmation et liste"
```

---

### Task 13: Contact route

**Files:**
- Create: `app/contact/page.tsx`, `components/ui/Joindre.tsx`, `components/ui/BlocJoindre.tsx`, `components/ui/NumeroCopiable.tsx`, `components/ui/Contact.tsx`, `components/ui/contact.module.css`
- Reference: `SOURCE:512-618`, `SOURCE:1195`

**Interfaces:**
- Consumes: `CONTACT`, `lienAppel`, `lienWhatsApp`, `MOT_GENERAL`, `Verre`, `LogoWhatsApp`.
- Produces: `<Joindre message large />`, `<BlocJoindre titre texte message />`, `<NumeroCopiable label numero ico />`, `<Contact message />`; route `/contact`.

- [ ] **Step 1: Extract the four components**

From `SOURCE:512-618`, verbatim, typed. `NumeroCopiable` uses `navigator.clipboard` and a `copie` state — `"use client"`. `Joindre`, `BlocJoindre`, and `Contact` are otherwise pure but are composed with `NumeroCopiable`, so mark `Contact` as `"use client"` too.

- [ ] **Step 2: Create the route**

```tsx
import Contact from "@/components/ui/Contact";
import { MOT_GENERAL } from "@/lib/constantes";

export const metadata = {
  title: "Nous joindre — Velum Togo",
  description: "Téléphone, WhatsApp et horaires de Velum Togo, à Lomé.",
};

export default function PageContact() {
  return <Contact message={MOT_GENERAL} />;
}
```

- [ ] **Step 3: Verify**

Run: `npm run dev`, open `http://localhost:3000/contact`
Expected: the call button opens `tel:+22890000000`; the WhatsApp button opens `wa.me/22890000000` with the pre-written message; tapping a number copies it and shows the confirmation state.

- [ ] **Step 4: Commit**

```bash
git add app/contact components/ui
git commit -m "feat: page contact et composants de mise en relation"
```

---

### Task 14: Navigation dock and the guide

**Files:**
- Create: `components/ui/Dock.tsx`, `components/ui/Dock.module.css`, `components/ui/Guide.tsx`, `components/ui/Guide.module.css`, `components/ui/EntreeGestion.tsx`
- Modify: `app/layout.tsx`
- Reference: `SOURCE:1230-1260` (dock), `SOURCE:1968-2007` (guide), `SOURCE:663-671` (triple-tap)

**Interfaces:**
- Consumes: `usePathname`, `Verre`.
- Produces: `<Dock />`, `<Guide />`, `<EntreeGestion />`

- [ ] **Step 1: Extract the dock**

From `SOURCE:1230-1260`. The active-tab rule was `ecran === t.id || (t.id === "explorer" && ["vehicule","paiement"].includes(ecran))` (`SOURCE:1238`). Translate it to paths — `/` stays active on `/vehicule/*` and `/reserver/*`:

```tsx
const chemin = usePathname();
const actif = (href: string) =>
  href === "/"
    ? chemin === "/" || chemin.startsWith("/vehicule") || chemin.startsWith("/reserver")
    : chemin.startsWith(href);
```

- [ ] **Step 2: Extract the guide**

`ETAPES` and `Guide` from `SOURCE:1968-2007`. It opens on first visit (`SOURCE:638`, `useState(true)`). Preserve that, but read and write `localStorage` so it does not reappear on every navigation now that pages are separate documents:

```tsx
const [ouvert, setOuvert] = useState(false);
useEffect(() => {
  if (!localStorage.getItem("velum.guide.vu")) setOuvert(true);
}, []);
const fermer = () => {
  localStorage.setItem("velum.guide.vu", "1");
  setOuvert(false);
};
```

Without this the guide would open on every page load, which is worse than current behaviour, not equal to it.

- [ ] **Step 3: Extract the triple-tap admin entry**

From `SOURCE:663-671`, verbatim. Three taps on the logo within 1200 ms route to `/gestion`.

```tsx
"use client";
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
```

- [ ] **Step 4: Add the header, dock, and guide to the layout**

Extract the header from `SOURCE:786-801` — brand mark, `EntreeGestion` on the logo, the WhatsApp pill, and the guide pill.

- [ ] **Step 5: Verify**

Run: `npm run dev`
Expected: the dock highlights the right tab on every route, including `/vehicule/3` highlighting Explorer. The guide appears once and stays closed after dismissal (clear `localStorage` to re-test). Three taps on the logo navigate to `/gestion`.

- [ ] **Step 6: Commit**

```bash
git add components/ui app/layout.tsx
git commit -m "feat: dock de navigation, guide et entrée gestion"
```

---

### Task 15: Authentication and the management area

**Files:**
- Create: `app/gestion/layout.tsx`, `app/gestion/page.tsx`, `app/gestion/connexion/page.tsx`, `app/gestion/connexion/Connexion.tsx`, `app/gestion/connexion/connexion.module.css`, `middleware.ts`, `lib/supabase/session.ts`
- Reference: `SOURCE:1271-1359` (`Connexion`), `SOURCE:650-687` (session and admin derivation), `SOURCE:1205-1228` (guarding)
- Delete: nothing — `ModeDemo` (`SOURCE:1360-1393`) is **not** ported; it exists only to explain the offline fallback that Task 5 removed.

**Interfaces:**
- Consumes: `serveurSupabase`, `navigateurSupabase`, `messageErreur`, `Verre`.
- Produces: `estAdmin(): Promise<boolean>`; routes `/gestion` and `/gestion/connexion`; session-refresh middleware.

- [ ] **Step 1: Write `middleware.ts`**

Server components cannot write cookies, so without middleware the Supabase session silently expires and the admin is logged out mid-edit.

```ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(requete: NextRequest) {
  const reponse = NextResponse.next({ request: requete });

  const sb = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => requete.cookies.getAll(),
        setAll: (liste) => liste.forEach(({ name, value, options }) =>
          reponse.cookies.set(name, value, options)),
      },
    },
  );

  await sb.auth.getUser();
  return reponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
```

- [ ] **Step 2: Write `lib/supabase/session.ts`**

The original derives admin status by comparing the session email to a client-side constant (`SOURCE:650-651`). That comparison now happens in the database.

```ts
import { serveurSupabase } from "@/lib/supabase/serveur";

/**
 * Le seul juge reste le serveur. Cette fonction n'ouvre aucun droit :
 * elle décide seulement d'afficher ou non l'interface de gestion.
 * Même forcée à true, elle n'obtiendrait aucune écriture — la base
 * refuserait, car les règles RLS interrogent la table admins.
 */
export async function estAdmin(): Promise<boolean> {
  const sb = await serveurSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { data } = await sb.rpc("est_admin");
  return data === true;
}
```

- [ ] **Step 3: Extract `Connexion`**

From `SOURCE:1271-1359`, verbatim: email and password fields, the show/hide password toggle, the error state via `messageErreur`, the busy state. Client component. On success, `router.push("/gestion")` and `router.refresh()` — the refresh is required for the server layout to observe the new session.

- [ ] **Step 4: Guard the gestion layout**

```tsx
import { redirect } from "next/navigation";
import { estAdmin } from "@/lib/supabase/session";

export default async function GestionLayout({ children }: { children: React.ReactNode }) {
  if (!(await estAdmin())) redirect("/gestion/connexion");
  return <>{children}</>;
}
```

The "connected but not admin" case from `SOURCE:1211-1228` renders on `/gestion/connexion` when a session exists but `est_admin()` is false — keep its wording.

- [ ] **Step 5: Verify the guard**

Prerequisite: your email inserted into `public.admins` in the dev project (see `docs/base-de-donnees.md`).

Expected:
- `/gestion` while logged out → redirects to `/gestion/connexion`
- Logging in with the admin account → reaches `/gestion`
- Logging in with a non-admin account → the "connected but not admin" message, no admin UI
- `curl -s localhost:3000/gestion` with no cookie → no admin markup in the response body

- [ ] **Step 6: Commit**

```bash
git add app/gestion middleware.ts lib/supabase/session.ts
git commit -m "feat: authentification et accès protégé à la gestion"
```

---

### Task 16: Admin CRUD and image handling

The largest extraction: `Admin` is 485 lines mixing four responsibilities.

**Files:**
- Create: `lib/images.ts`, `tests/lib/images.test.ts`, `components/gestion/Champ.tsx`, `components/gestion/FormulaireVehicule.tsx`, `components/gestion/TeleversementPhotos.tsx`, `components/gestion/ListeGestion.tsx`, `components/gestion/gestion.module.css`
- Modify: `app/gestion/page.tsx`
- Reference: `SOURCE:1394-1464` (images), `SOURCE:1465-1482` (`VIDE_MODELE`, `Champ`), `SOURCE:1483-1967` (`Admin`)

**Interfaces:**
- Consumes: `COLONNES`, `normPlaque`, `photosDe`, `navigateurSupabase`, `CATS_SAISIE`, `FORMES`.
- Produces:
  - `COTE_MAX = 1600`, `POIDS_MAX = 30_000_000`, `EXT_IMAGES`
  - `preparerImage(fichier: File): Promise<Blob>`
  - `pourquoiRefusee(f: File, cause: string): string`
  - `blobEnTexte(blob: Blob): Promise<string>`
  - `VIDE_MODELE`
  - `<Champ label aide large children />`, `<FormulaireVehicule vehicule onEnregistre />`, `<TeleversementPhotos photos onChange />`, `<ListeGestion flotte onModifier onSupprimer />`

- [ ] **Step 1: Write the failing tests for image validation**

`tests/lib/images.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { EXT_IMAGES, POIDS_MAX, pourquoiRefusee } from "@/lib/images";

describe("EXT_IMAGES", () => {
  it("accepte les extensions d'image courantes", () => {
    for (const nom of ["a.jpg", "a.jpeg", "a.png", "a.webp", "a.avif", "a.heic", "a.HEIF"]) {
      expect(EXT_IMAGES.test(nom)).toBe(true);
    }
  });

  it("refuse ce qui n'est pas une image", () => {
    for (const nom of ["a.pdf", "a.mp4", "a.txt", "a"]) {
      expect(EXT_IMAGES.test(nom)).toBe(false);
    }
  });
});

describe("pourquoiRefusee", () => {
  // Les causes acceptées sont « type » et « poids » (SOURCE:1451-1459).
  it("explique un fichier trop lourd", () => {
    const f = { name: "grande.jpg", size: POIDS_MAX + 1, type: "image/jpeg" } as File;
    expect(pourquoiRefusee(f, "poids")).toBe("« grande.jpg » dépasse 30 Mo.");
  });

  it("explique un fichier qui n'est pas une image", () => {
    const f = { name: "doc.pdf", size: 1000, type: "application/pdf" } as File;
    expect(pourquoiRefusee(f, "type")).toBe("« doc.pdf » n'est pas une image.");
  });

  it("donne la marche à suivre pour un HEIC d'iPhone", () => {
    const f = { name: "IMG_0042.heic", size: 1000, type: "image/heic" } as File;
    const message = pourquoiRefusee(f, "lecture");
    expect(message).toMatch(/HEIC/);
    expect(message).toMatch(/Le plus compatible/);
  });

  it("retombe sur un message générique pour une cause inconnue", () => {
    const f = { name: "bizarre.png", size: 1000, type: "image/png" } as File;
    expect(pourquoiRefusee(f, "lecture")).toBe("« bizarre.png » n'a pas pu être lu par le navigateur.");
  });
});
```

The HEIC case is worth a test: it is the failure a Togolese admin uploading straight from an iPhone will actually hit, and the message is the only thing that tells them how to fix it.

`preparerImage` uses `canvas` and `createImageBitmap`, which jsdom does not implement; it is covered by the Playwright run in Task 18 instead of being mocked into meaninglessness.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run tests/lib/images.test.ts`
Expected: FAIL — cannot resolve `@/lib/images`.

- [ ] **Step 3: Extract `lib/images.ts`**

From `SOURCE:1394-1464`, verbatim, typed. The `pourquoiRefusee` body is `SOURCE:1451-1459`; its wording is asserted exactly by the tests above, so copy it character for character rather than paraphrasing.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run tests/lib/images.test.ts`
Expected: PASS, 4 tests.

- [ ] **Step 5: Split `Admin` into three components**

Read `SOURCE:1483-1967` in full, then divide by responsibility:

- `FormulaireVehicule` — the field set, `VIDE_MODELE` defaults, `normPlaque` on the plate input, the `COLONNES` filter before insert/update, and the save call.
- `TeleversementPhotos` — file selection, validation via `pourquoiRefusee`, resizing via `preparerImage`, upload to the `photos` bucket, reordering, removal.
- `ListeGestion` — the row list with edit and delete actions.

`Champ` from `SOURCE:1473-1482`, verbatim.

`COLONNES` must keep filtering the payload before it reaches Supabase (`SOURCE:180-190`) — it stops UI-only fields from being sent as unknown columns.

- [ ] **Step 6: Wire `app/gestion/page.tsx`**

Server component: fetch the fleet, render `ListeGestion` and `FormulaireVehicule`. After a mutation, call `router.refresh()` to re-fetch on the server — this replaces the original `rafraichir` callback (`SOURCE:688-696`).

- [ ] **Step 7: Verify the full admin cycle**

Expected, against the dev project:
- Create a vehicle → it appears at `/` and at `/vehicule/<nouvel-id>`
- Upload a photo → it appears in the gallery; the stored file is at most 1600 px on its long side
- Edit the price → the change shows on the public page
- Delete → it disappears from both list and public site
- A `.pdf` in the photo picker → refused with an explanatory message, no upload attempted
- Logged out in a second browser, `/gestion` → redirected, and a direct `POST` to the Supabase REST endpoint for `vehicules` is rejected by RLS

That final check is the important one — it confirms the security boundary is the database, not the interface.

- [ ] **Step 8: Commit**

```bash
git add lib/images.ts tests/lib/images.test.ts components/gestion app/gestion
git commit -m "feat: gestion du catalogue et téléversement des photos"
```

---

### Task 17: Retire the original file

**Files:**
- Delete: `velum-togo-location-vehicules_1.jsx`, `velum-supabase-setup.sql`
- Modify: `tsconfig.json`, `eslint.config.mjs`, `styles/globals.css`

**Interfaces:**
- Consumes: everything from Tasks 2–16.
- Produces: a tree with no unported code.

- [ ] **Step 1: Audit the CSS for orphaned rules**

Every rule in `SOURCE:2008-2574` must now live in `styles/` or a `.module.css`. Extract the class names from the original and check each one is accounted for:

```bash
grep -o '^\.[a-zA-Z_-][a-zA-Z0-9_-]*' velum-togo-location-vehicules_1.jsx \
  | sort -u > /tmp/classes-origine.txt
cat styles/*.css components/**/*.module.css app/**/*.module.css \
  | grep -o '^\.[a-zA-Z_-][a-zA-Z0-9_-]*' | sort -u > /tmp/classes-portees.txt
comm -23 /tmp/classes-origine.txt /tmp/classes-portees.txt
```

Expected: empty output. Anything listed is a rule that was dropped — port it before continuing.

- [ ] **Step 2: Audit the component inventory**

Confirm each of these has a home: `Roue`, `Silhouette`, `Visuel`, `Galerie`, `Visionneuse`, `DrapeauTogo`, `Plaque`, `Verre`, `LogoWhatsApp`, `Joindre`, `BlocJoindre`, `NumeroCopiable`, `Contact`, `Connexion`, `Champ`, `Admin`, `Guide`.

`ModeDemo` is the sole deliberate omission — it explained the offline fallback, which no longer exists.

- [ ] **Step 3: Delete the source files**

```bash
git rm velum-togo-location-vehicules_1.jsx velum-supabase-setup.sql
```

`velum-supabase-setup.sql` goes too: its content now lives in `supabase/migrations/`, and leaving both invites someone to run the old one and reinstate the hardcoded admin email. Both remain in git history.

- [ ] **Step 4: Remove the now-dead exclusions**

Drop `"velum-togo-location-vehicules_1.jsx"` from `tsconfig.json`'s `exclude` and from `eslint.config.mjs`'s `ignores`.

- [ ] **Step 5: Verify**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all four succeed with the file gone.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: retrait du fichier d'origine, entièrement porté"
```

---

### Task 18: End-to-end tests

**Files:**
- Create: `playwright.config.ts`, `e2e/parcours-client.spec.ts`, `e2e/parcours-admin.spec.ts`
- Modify: `package.json`, `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: the running application.
- Produces: `npm run e2e`.

- [ ] **Step 1: Install and configure Playwright**

Run: `npm i -D @playwright/test && npx playwright install --with-deps chromium`

`playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

- [ ] **Step 2: Write the customer journey test**

`e2e/parcours-client.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("un client parcourt la flotte et arrive à la confirmation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Picanto")).toBeVisible();

  await page.getByRole("link", { name: /Picanto/ }).click();
  await expect(page).toHaveURL(/\/vehicule\/\d+/);

  await page.getByRole("link", { name: /Réserver/i }).click();
  await expect(page).toHaveURL(/\/reserver\/\d+/);

  await page.getByLabel(/T-Money/i).check();
  await page.getByLabel(/téléphone/i).fill("90000000");
  await page.getByRole("button", { name: /Confirmer/i }).click();

  await expect(page.getByText(/^\d{4}-[A-Z]{2}$/)).toBeVisible();
});

test("filtrer par catégorie change l'URL et la liste", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "4×4" }).click();
  await expect(page).toHaveURL(/cat=4/);
  await expect(page.getByText("Picanto")).toHaveCount(0);
});

test("une fiche véhicule est rendue côté serveur", async ({ request }) => {
  const r = await request.get("/vehicule/1");
  expect(await r.text()).toContain("Picanto");
});
```

The third test is the SEO guarantee. If someone later converts the page to client-side fetching, it fails — which is exactly what should happen.

- [ ] **Step 3: Write the admin test**

`e2e/parcours-admin.spec.ts`: log in at `/gestion/connexion` with `E2E_EMAIL_ADMIN` / `E2E_MOT_DE_PASSE` from the environment, create a vehicle with a distinctive marque, assert it appears at `/`, then delete it and assert it is gone. Also assert `/gestion` redirects to `/gestion/connexion` in a fresh context with no session.

Skip the whole file when the credentials are absent so local runs without a dev project still pass:

```ts
test.skip(!process.env.E2E_EMAIL_ADMIN, "identifiants de test absents");
```

- [ ] **Step 4: Add e2e to CI**

Append a job to `.github/workflows/ci.yml` that runs after `verifier`, installs Chromium, and runs `npm run e2e` with the dev project's URL and anon key plus the e2e admin credentials from GitHub secrets.

- [ ] **Step 5: Verify**

Run: `npm run e2e`
Expected: the customer tests pass; the admin tests pass with credentials set, skip without.

- [ ] **Step 6: Commit**

```bash
git add playwright.config.ts e2e package.json .github/workflows/ci.yml
git commit -m "test: parcours client et admin de bout en bout"
```

---

### Task 19: CLAUDE.md, README, and deployment

**Files:**
- Create: `CLAUDE.md`, `README.md`, `docs/deploiement.md`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: everything.
- Produces: a live deployment.

- [ ] **Step 1: Write `CLAUDE.md`**

```markdown
# Velum Togo — repères pour Claude Code

Application de location de véhicules à Lomé. Next.js 15 (App Router),
TypeScript, Supabase.

## Commandes
npm run dev · npm test · npm run e2e · npm run typecheck · npm run lint · npm run build

## Conventions
- **Tout le code est en français** : variables, fonctions, composants, classes CSS,
  messages de commit. `flotte`, `nbJours`, `Verre`, `rafraichir`. Ne rien angliciser.
- Les fichiers restent petits et n'ont qu'une responsabilité.
- Les composants serveur par défaut ; `"use client"` seulement là où il le faut.

## Règles fermes
- **Le client ne contourne jamais RLS.** Aucune clé de service dans le navigateur.
  Les droits d'écriture se décident dans la base, via `public.est_admin()`, qui
  lit la table `admins`.
- **Aucun catalogue de repli.** Si Supabase ne répond pas, on affiche une erreur.
  Montrer des véhicules d'exemple ferait téléphoner des clients pour des voitures
  qui n'existent pas.
- **Le schéma vit dans `supabase/migrations/`.** Jamais de SQL appliqué à la main
  en production.
- Les prix sont en francs CFA, entiers, sans décimale.

## État actuel
Phase 0 terminée. Les réservations ne sont **pas** enregistrées — `lib/reservations.ts`
n'écrit que dans `sessionStorage`, ce que faisait déjà le `useState` d'origine.
La persistance réelle et le contrôle des disponibilités sont la phase 1.
Voir `docs/superpowers/specs/`.
```

- [ ] **Step 2: Write `README.md` and `docs/deploiement.md`**

README: what the project is, the stack, local setup (clone, `npm i`, copy `.env.local.example`, fill from the dev project, `npm run dev`), and the command list.

`docs/deploiement.md`: import the repository into Vercel; set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for Production from `velum-prod` and for Preview/Development from `velum-dev`; add the domain; add the production URL to Supabase Auth's redirect allow-list.

- [ ] **Step 3: Deploy**

Push `main`, connect Vercel, confirm the production build. Add the first admin to `velum-prod`'s `admins` table by hand.

- [ ] **Step 4: Verify production against the definition of done**

Against the live URL:
1. The catalogue loads with the real fleet
2. `/vehicule/<id>` returns vehicle content in `curl` output
3. `/gestion` redirects when logged out; admin login works
4. Creating a vehicle in admin makes it public
5. Point `NEXT_PUBLIC_SUPABASE_URL` at an invalid host in a preview deployment — the error page shows, no fictional vehicles
6. `git grep -i "supabase.co"` finds no URL outside `.env.local.example` and documentation

- [ ] **Step 5: Commit**

```bash
git add CLAUDE.md README.md docs/deploiement.md
git commit -m "docs: repères de développement et procédure de déploiement"
```

---

## Self-review

**Spec coverage.** Every section maps to a task: routing → 10–15; component extraction table → 7–9, 12–16; styling → 6; configuration and environments → 1, 4, 19; schema changes → 4; error handling → 5, 10; testing → 2, 3, 5, 7, 16, 18; workflow → 1, 19; porting strategy → the extraction convention plus Task 17; definition of done → Task 19 Step 4.

**Three decisions made here that the spec did not settle**, each with a stated reason at its step: `sessionStorage` for reservations (Task 12 — separate routes make in-memory state impossible, and this preserves the current session-scoped guarantee without pretending to persist); `security definer` on `est_admin()` (Task 4 — reading `admins` from a policy on `admins` recurses otherwise); `next/font` replacing the runtime Google Fonts `<link>` (Task 6 — the `useEffect` injection has no server-rendered equivalent).

**Types are consistent across tasks.** `Vehicule`, `Calcul`, `Option`, `OptionCalculee`, and `Moyen` are defined once in Task 3 and referenced unchanged thereafter. `calculPrix(prixJour, jours, idsOptions)`, `chargerFlotte(sb)`, `photosDe(v)`, and `estAdmin()` keep the same signatures wherever they appear.

**Placeholder scan found two real defects, both fixed.** `messageErreur` was left as an elided body; the five cases from `SOURCE:1262-1269` are now written out. The `pourquoiRefusee` tests asserted a cause value (`"format"`) the function never receives — it takes `"type"` and `"poids"` — and matched against wording (`/lourd|volumineux/`) that does not appear in the real message (`dépasse 30 Mo`). Both tests would have failed against a correct implementation, which is the worst kind of test: it makes the implementer change working code. The assertions are now exact strings taken from `SOURCE:1451-1459`.

**No step defers its content.** Where a step says "extract `SOURCE:x-y` verbatim", the code exists and is cited precisely; that is an instruction, not a placeholder.
