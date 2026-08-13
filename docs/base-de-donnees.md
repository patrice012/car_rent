# La base de données

Le schéma n'est plus un fichier à coller dans la console : il vit dans
`supabase/migrations/`, versionné avec le code. Chaque fichier s'applique une
fois, dans l'ordre de son horodatage, et la CLI garde trace de ceux qui sont
déjà passés.

| Migration | Ce qu'elle pose |
|---|---|
| `20260811000001_catalogue.sql` | la table `public.vehicules` |
| `20260811000002_admins.sql` | la table `public.admins`, la fonction `public.est_admin()`, toutes les politiques RLS, le bucket `photos` |
| `20260811000003_seed_catalogue.sql` | les dix véhicules de départ |

## Travailler en local

Docker doit tourner.

```bash
npx supabase start      # démarre Postgres, l'API, le studio
npx supabase db reset   # recrée la base et rejoue toutes les migrations
npx supabase status     # affiche les URL et les clés locales
npx supabase stop       # arrête tout
```

`npx supabase status` donne l'`API URL` et l'`anon key` à recopier dans
`.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
Les clés locales sont des clés de démonstration, identiques sur toutes les
machines : elles n'ouvrent rien de réel. La clé `service_role` affichée par
`status` ne doit jamais être recopiée dans le code de l'application — elle
contourne les politiques RLS, qui sont la seule autorité sur les écritures.

## Les deux projets distants

Créer deux projets sur [supabase.com](https://supabase.com) :

- `velum-dev` — pour les essais et les branches de travail ;
- `velum-prod` — le site en ligne.

Chacun a sa propre base, ses propres utilisateurs, ses propres clés. Rien ne
circule de l'un à l'autre : une bêtise en `dev` ne touche pas la production.

## Relier la CLI à un projet et pousser le schéma

La référence du projet (`<ref>`) se lit dans son URL de tableau de bord,
`https://supabase.com/dashboard/project/<ref>`.

```bash
npx supabase link --project-ref <ref>   # demande le mot de passe de la base
npx supabase db push                    # applique les migrations manquantes
```

`db push` n'applique que ce qui n'est pas encore passé ; il ne rejoue jamais une
migration déjà appliquée. Pousser d'abord sur `velum-dev`, vérifier, puis
relier `velum-prod` et pousser à nouveau.

Pour ajouter une évolution du schéma, créer un nouveau fichier :

```bash
npx supabase migration new nom_de_l_evolution
```

Ne jamais modifier une migration déjà poussée : elle ne sera pas rejouée, et les
bases se retrouveraient différentes.

## L'étape manuelle : le premier administrateur

Elle ne peut pas figurer dans une migration : c'est une adresse personnelle, et
rien de personnel n'entre dans le dépôt.

1. Tableau de bord du projet > Authentication > Users > Add user : créer le
   compte avec l'adresse voulue.
2. SQL Editor > New query :

```sql
insert into public.admins (email) values ('votre.email@exemple.com');
```

L'adresse doit être écrite en minuscules — la comparaison de `est_admin()` est
insensible à la casse, mais autant rester net.

La table `admins` n'a volontairement ni droit ni politique d'écriture : personne
ne peut s'y ajouter depuis l'application, même connecté, même administrateur.
Ajouter ou retirer un administrateur se fait toujours ici, depuis l'éditeur SQL.

## Droits de table et politiques

Postgres pose deux verrous l'un derrière l'autre : le droit de table (`grant`)
d'abord, la politique RLS ensuite. Une table dont les politiques sont
impeccables mais à qui il manque le `grant` reste totalement inaccessible. Les
privilèges par défaut de Supabase sur le schéma `public` n'accordent plus
lecture ni écriture à `anon` et `authenticated` : la migration
`20260811000002_admins.sql` les pose donc explicitement.

| | `anon` (visiteur) | `authenticated` (connecté) |
|---|---|---|
| lire `vehicules` | droit accordé, politique `using (true)` | idem |
| écrire `vehicules` | aucun droit — refusé avant la politique | droit accordé, politique `est_admin()` |
| lire `admins` | aucun droit | droit accordé, politique `est_admin()` |
| écrire `admins` | aucun droit | aucun droit |

Pour vérifier, se connecter à l'application avec ce compte : l'espace gestion
doit s'ouvrir. Exécuté depuis l'éditeur SQL, `select public.est_admin();` répond
toujours `false` — l'éditeur n'agit au nom d'aucun utilisateur connecté.

## `velum-supabase-setup.sql`

L'ancien fichier à coller dans la console reste à la racine tant que la
migration du prototype n'est pas terminée. Il est remplacé par les migrations :
ne plus l'exécuter.
