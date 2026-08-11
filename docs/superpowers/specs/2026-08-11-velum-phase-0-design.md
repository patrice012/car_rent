# Velum Togo — Phase 0: from prototype to production codebase

**Date:** 2026-08-11
**Status:** approved, ready for planning
**Scope:** Phase 0 only. Phases 1–3 are sketched at the end for sequencing, not specified here.

## Context

`car_rent` today is a single file, `velum-togo-location-vehicules_1.jsx`, of 2574 lines. It holds
the catalogue data, SVG car silhouettes, a photo gallery, an auth screen, an admin CRUD panel, a
booking flow, and roughly 560 lines of CSS in a template string. Alongside it sits
`velum-supabase-setup.sql` and an empty `package-lock.json`. There is no `package.json`, no build
tool, and no entry point: the application cannot run.

The product thinking is strong and specific to its market — prices in F CFA, agencies in Lomé,
T-Money and Flooz as payment methods, WhatsApp as the contact channel, a French interface. The
SQL is sound: RLS is enabled, and `est_admin()` reads the email from the signed Supabase JWT, so
the admin check cannot be bypassed from the browser.

The engineering around that product is absent. Phase 0 supplies it and changes nothing else.

### Decisions taken

| Question | Decision |
|---|---|
| Destination | Real production application for a working rental business |
| Stack | Next.js (App Router) + Supabase, deployed on Vercel |
| Language | TypeScript, converted file by file during the split |
| Naming | Stays French throughout — domain and infrastructure alike |
| Team | Solo developer, working with Claude Code |
| Payments | Mobile-money aggregator with server-side webhook (Phase 2) |

### Findings from reading the current code

**Reservations are never persisted.** `confirmer()` (line 760) builds a reservation object, pushes
it into React state, and renders a confirmation screen showing a reference number. Nothing is sent
anywhere. A refresh discards it and the owner never learns the booking happened. There is no
`reservations` table in the SQL at all. The application appears to take bookings and does not.

**The offline fallback becomes a production liability.** At line 172, when `SUPABASE_URL` is empty
the app falls back to the hardcoded `CATALOGUE` — ten vehicles with invented plates such as
`2418-AC`. As a demo device this is clever. In production it means a database outage shows
customers vehicles that do not exist, which they will then phone about.

**The admin email is a literal inside a SQL function.** `est_admin()` (line 71) compares
`auth.jwt() ->> 'email'` against a hardcoded string. The security is correct; the operations are
not. Changing the admin means editing a function in production, and only one admin can ever exist.

**Credentials are constants in source.** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `EMAIL_ADMIN`
(lines 168–170) are empty strings meant to be filled in by editing the file. The anon key is
public by design and RLS protects the data, so this is not a secret leak. It is still blocking:
separate development and production projects are impossible with values baked into a file.

## Non-goals

Phase 0 ships **no feature changes**. Every screen must behave exactly as it does today. If the
port also changes behaviour, a bug cannot be attributed to either the port or the change. The
booking flow remains non-persisting at the end of Phase 0; fixing it is Phase 1.

Three behaviour changes are deliberate exceptions, each justified in its own section below. No
others are permitted:

1. The `EN_LIGNE` / `CATALOGUE` offline fallback is removed in favour of an explicit error state.
2. Admin identity moves from a hardcoded email to an `admins` table.
3. Screens become URLs, so the back button, deep links, and shareable filtered views begin to work.

Also excluded, as not earning their cost for one developer and one application: Docker, a
monorepo, Storybook, a coverage threshold, and any environment tier beyond dev and prod.

## Architecture

### Routing

The current application is a client-side screen switcher: an `ecran` state string selects between
eight views from line 803 onward — `explorer`, `vehicule`, `paiement`, `confirmation`,
`reservations`, `contact`, `connexion`, `admin`. These become real routes.

This is what makes server rendering and therefore SEO possible. `velum.tg/vehicule/8` becomes a
page Google can index, which is a primary discovery channel for a local rental business. It also
restores the back button and shareable links, neither of which works today.

Every current screen maps to a route:

| `ecran` value | Route |
|---|---|
| `explorer` | `/` |
| `vehicule` | `/vehicule/[id]` |
| `paiement` | `/reserver/[id]` |
| `confirmation` | `/reserver/[id]/confirmation` |
| `reservations` | `/mes-reservations` |
| `contact` | `/contact` |
| `connexion` | `/gestion/connexion` |
| `admin` | `/gestion` |

`/mes-reservations` reads the same non-persisted client state it does today. It becomes meaningful
in Phase 1; Phase 0 only moves it.

### Target structure

```
car_rent/
├── app/
│   ├── layout.tsx                    shell, fonts, halo background
│   ├── page.tsx                      explorer — fleet fetched server-side
│   ├── vehicule/[id]/page.tsx        one indexable URL per vehicle
│   ├── reserver/[id]/page.tsx        dates, options, récapitulatif
│   ├── contact/page.tsx
│   ├── gestion/                      admin: login and CRUD
│   └── api/                          empty in Phase 0; webhooks land here in Phase 2
├── components/
│   ├── vehicule/                     Silhouette, Roue, Visuel, Galerie, Visionneuse, Plaque
│   ├── catalogue/                    Filtres, Recherche, CarteVehicule
│   ├── reservation/                  Options, Recapitulatif, ChoixMoyen
│   ├── gestion/                      FormulaireVehicule, Champ, TeleversementPhotos
│   └── ui/                           Verre, DrapeauTogo, Joindre, BlocJoindre,
│                                     NumeroCopiable, Contact, LogoWhatsApp, Guide
├── lib/
│   ├── supabase/{client,server}.ts
│   ├── format.ts                     fcfa, nombre, dateCourte, iso, dansNJours, nbJours
│   ├── domaine.ts                    calculPrix, refReservation, normPlaque, photosDe
│   ├── images.ts                     preparerImage, pourquoiRefusee, blobEnTexte
│   └── constantes.ts                 CATEGORIES, FORMES, AGENCES, OPTIONS, MOYENS,
│                                     FRAIS_DOSSIER, CONTACT, COLONNES
├── styles/                           tokens.css + co-located CSS Modules
├── supabase/migrations/              numbered SQL, applied by the Supabase CLI
├── tests/
├── .env.local.example
└── CLAUDE.md
```

### Component extraction

Source locations in `velum-togo-location-vehicules_1.jsx`:

| Current | Lines | Destination |
|---|---|---|
| `CATALOGUE` | 20–92 | migration seed data + test fixtures |
| Constants (`CATEGORIES`…`CONTACT`, `COLONNES`) | 93–190 | `lib/constantes.ts` |
| `photosDe`, `iso`…`dateCourte` | 191–207 | `lib/format.ts`, `lib/domaine.ts` |
| `refReservation`, `normPlaque` | 209–226 | `lib/domaine.ts` |
| `SILHOUETTES`, `Roue`, `Silhouette` | 227–328 | `components/vehicule/` |
| `Visuel`, `Galerie`, `Visionneuse` | 329–441 | `components/vehicule/` |
| `DrapeauTogo`, `Plaque`, `Verre` | 442–500 | `components/ui/`, `components/vehicule/` |
| `LogoWhatsApp`…`Contact` | 501–618 | `components/ui/` |
| `Velum` | 619–1261 | `app/layout.tsx` + route components |
| `messageErreur`, `Connexion`, `ModeDemo` | 1262–1393 | `app/gestion/` |
| Image handling | 1394–1464 | `lib/images.ts` |
| `Champ`, `Admin` | 1465–1967 | `components/gestion/` |
| `ETAPES`, `Guide` | 1968–2007 | `components/ui/Guide` |
| `CSS` | 2008–2574 | `styles/tokens.css` + CSS Modules |

`Velum` is a 640-line component holding twenty `useState` calls. Most of that state is either URL
state (`categorie`, `recherche`, `depart`, `retour` become search params, which also makes a
filtered view shareable) or server state (`flotte` becomes a server fetch).

`Admin` is 485 lines mixing image resizing, upload, validation, and the CRUD form. It splits into
the form, the photo uploader, and the list.

### Styling

The 560-line `CSS` template string splits into `tokens.css` for colours, spacing, radii, and
animation timings, plus co-located CSS Modules per component. **Rendered output must remain
identical.** The visual design is the strongest part of the existing work and is not in scope.

### Configuration and environments

Two Supabase projects, `velum-dev` and `velum-prod`. Vercel preview deployments point at dev;
production points at prod. Without this separation, exercising the admin panel means mutating the
live fleet.

`.env.local.example` documents `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. No
credentials in source.

### Schema changes

`velum-supabase-setup.sql` becomes numbered migrations under the Supabase CLI, checked into git.
Today the only record of the schema is a file pasted by hand into a web console, with no way to
detect drift from what is actually deployed.

Two changes to the schema itself, both operational rather than functional:

1. An `admins` table replaces the hardcoded email. `est_admin()` becomes a lookup against it,
   keeping the same JWT-based, server-enforced guarantee while allowing more than one admin and
   requiring no code change to add one.
2. `CATALOGUE` becomes seed data in the initial migration, so a fresh dev database is populated
   without the client-side fallback.

### Error handling

The `EN_LIGNE` / `CATALOGUE` fallback is removed. When Supabase is unreachable the application
shows an explicit error state — never fictional vehicles. `CATALOGUE` survives as migration seed
data and as test fixtures, which is where sample data belongs.

## Testing

Test the logic that costs money when it is wrong; skip the rest.

| Layer | Tool | Coverage |
|---|---|---|
| Pure logic | Vitest | `calculPrix` (options, `FRAIS_DOSSIER`, jours), `nbJours` date arithmetic, `normPlaque`, `refReservation` uniqueness, `fcfa`/`nombre` formatting |
| Data access | Vitest | fleet fetch, error state when Supabase is unreachable |
| Critical paths | Playwright | browse → select vehicle → reservation form; admin login → create vehicle → appears publicly |

No tests for presentational components such as `Silhouette` or `Verre`: snapshot tests there break
on every padding adjustment and catch nothing.

## Workflow

Branch, pull request, merge — including when working alone. A PR provides a diff to read before it
is permanent, runs CI, and produces a Vercel preview URL that can be opened on a real phone before
customers see it. `main` stays deployable at all times.

CI on every PR: `tsc --noEmit`, ESLint, Vitest, Playwright. Roughly two minutes on GitHub Actions.

`CLAUDE.md` records the French naming convention, the folder layout, the rule that the client never
bypasses RLS, and the run and test commands.

### Porting strategy

`velum-togo-location-vehicules_1.jsx` stays in the repository, untouched, as the reference. Each PR
extracts one area and verifies rendering still matches. The file is deleted in the final commit,
once nothing imports it. The working original is therefore always available to diff against.

## Definition of done

1. `npm run dev` serves the application.
2. `npm test` and `npm run build` pass in CI.
3. Deployed to Vercel on a real domain, pointed at `velum-prod`.
4. Every screen behaves exactly as in the current file, apart from the three exceptions listed
   under Non-goals.
5. No credentials in source; `.env.local.example` documents what is required.
6. Schema in versioned migrations; admin identity in an `admins` table.
7. A Supabase outage produces an honest error, not ten fictional vehicles.
8. `velum-togo-location-vehicules_1.jsx` deleted, nothing importing it.

## Later phases

Recorded for sequencing. Each gets its own spec.

**Phase 1 — Reservations and availability.** A `reservations` table; server-side persistence
replacing the `useState` array; date-overlap constraints preventing double-booking; owner
notification on a new request.

**Phase 2 — Mobile-money payments.** One aggregator covering both T-Money and Flooz (CinetPay,
PayDunya, and FedaPay are the candidates; coverage and fees to be confirmed directly with each
before committing). The server creates the payment, the operator pushes a PIN prompt to the
customer's own handset, a webhook confirms the result, and the booking transitions state.

Direct USSD invocation from the browser was evaluated and rejected: Android has blocked USSD from
`tel:` links since Android 8, requiring a `CALL_PHONE` permission no browser grants, and iOS Safari
will not dial USSD either. The workable version of that approach degrades to manual reconciliation
with customer-entered transaction IDs, which are unverifiable and trivially forged. Aggregator
integration delivers the same on-device prompt with automatic confirmation.

Payment confirmation must occur on a server under our control. A browser claim of payment is never
trusted.

**Phase 3 — Production hardening.** Error tracking, database backups and restore rehearsal,
uptime monitoring, rate limiting on booking and auth endpoints.
