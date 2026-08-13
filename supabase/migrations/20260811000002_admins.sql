-- --------------------------------------------------------------------
--  2. Qui a le droit d'écrire
-- --------------------------------------------------------------------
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
  email     text primary key,
  ajoute_le timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Les droits de table, préalable aux politiques. Postgres vérifie d'abord
-- le droit (« grant »), et seulement ensuite la politique RLS : une table
-- sans « grant » reste inaccessible quoi que disent ses politiques. Les
-- privilèges par défaut de Supabase sur le schéma public ne donnent plus
-- lecture ni écriture à anon et authenticated, il faut donc les poser ici.
--
-- Personne ne peut écrire dans admins depuis l'application : la table
-- n'accorde que la lecture, et seulement aux comptes connectés, que la
-- politique restreint ensuite aux administrateurs.
grant select on public.admins to authenticated;

-- « security definer » fait exécuter la fonction avec les droits de son
-- propriétaire, qui n'est pas soumis aux politiques : sans lui, la
-- politique de lecture d'admins interrogerait admins, qui appellerait
-- est_admin(), qui interrogerait admins — récursion infinie et erreur à
-- chaque requête.
--
-- « set search_path » est obligatoire avec « security definer » : sans
-- épinglage, un appelant pourrait placer devant public un schéma à lui
-- contenant sa propre table admins, et se déclarer administrateur.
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

-- Seul un admin voit la liste des admins. Aucune politique d'écriture :
-- la table ne se modifie pas depuis l'application. Ajouter ou retirer un
-- administrateur est un geste d'exploitation, fait depuis l'éditeur SQL
-- du tableau de bord (voir docs/base-de-donnees.md).
drop policy if exists "admins visibles par admins" on public.admins;
create policy "admins visibles par admins"
  on public.admins for select
  using (public.est_admin());


-- --------------------------------------------------------------------
--  3. Les règles sur le catalogue
-- --------------------------------------------------------------------

alter table public.vehicules enable row level security;

-- Lecture pour tout le monde, y compris les visiteurs sans compte.
grant select on public.vehicules to anon, authenticated;

-- L'écriture n'est même pas accordée aux visiteurs sans compte : elle
-- s'arrête au droit de table, avant la politique. Pour les comptes
-- connectés, le droit est accordé et c'est la politique ci-dessous qui
-- tranche — seul un administrateur passe.
grant insert, update, delete on public.vehicules to authenticated;

drop policy if exists "catalogue visible par tous"      on public.vehicules;
drop policy if exists "catalogue modifiable par admin"  on public.vehicules;

-- N'importe qui, même sans compte, peut consulter les annonces.
create policy "catalogue visible par tous"
  on public.vehicules
  for select
  using (true);

-- Ajouter, modifier, supprimer : les administrateurs seuls.
-- « using » filtre les lignes existantes, « with check » valide les
-- nouvelles valeurs. Les deux sont nécessaires.
create policy "catalogue modifiable par admin"
  on public.vehicules
  for all
  using (public.est_admin())
  with check (public.est_admin());


-- --------------------------------------------------------------------
--  4. Les photos
-- --------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "photos visibles par tous"     on storage.objects;
drop policy if exists "photos envoyees par admin"    on storage.objects;
drop policy if exists "photos remplacees par admin"  on storage.objects;
drop policy if exists "photos supprimees par admin"  on storage.objects;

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
