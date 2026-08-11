-- ====================================================================
--  Velum Togo — mise en place de la base et des règles d'accès
-- ====================================================================
--
--  À exécuter dans Supabase :
--  tableau de bord du projet > SQL Editor > New query > coller > Run.
--
--  Le script peut être relancé sans risque : il ne recrée rien qui
--  existe déjà et n'insère le catalogue de départ que sur une base vide.
--
--  AVANT DE LANCER : remplacez les DEUX occurrences de
--  'VOTRE_EMAIL@EXEMPLE.COM' par votre adresse email, en minuscules,
--  celle avec laquelle vous vous connecterez à l'espace gestion.
--
-- ====================================================================


-- --------------------------------------------------------------------
--  1. Le catalogue
-- --------------------------------------------------------------------

create table if not exists public.vehicules (
  id        bigint generated always as identity primary key,
  marque    text    not null default '',
  modele    text    not null default '',
  cat       text    not null default 'Citadine',
  forme     text    not null default 'berline',
  photo     text    not null default '',
  prix      integer not null default 0,
  caution   integer not null default 0,
  note      numeric not null default 4.5,
  avis      integer not null default 0,
  places    integer not null default 5,
  bagages   integer not null default 2,
  boite     text    not null default 'Manuelle',
  energie   text    not null default 'Essence',
  puissance text    not null default '',
  km        text    not null default '200 km / jour',
  plaque    text    not null default '',
  clim      boolean not null default true,
  teinte    text    not null default '#6C7BFF',
  teinte2   text    not null default '#B8C0FF',
  accroche  text    not null default '',
  photos    text[]  not null default '{}',
  cree_le   timestamptz not null default now()
);

-- Si la table existait déjà sans la galerie, on ajoute la colonne et on y
-- verse la photo unique d'origine. Rien n'est perdu.
alter table public.vehicules
  add column if not exists photos text[] not null default '{}';

update public.vehicules
   set photos = array[photo]
 where photo <> '' and cardinality(photos) = 0;


-- --------------------------------------------------------------------
--  2. Qui a le droit d'écrire
-- --------------------------------------------------------------------
--
--  C'est ici que tout se joue. Cette fonction lit l'email contenu dans
--  le jeton d'authentification que Supabase délivre à la connexion.
--  Ce jeton est signé par le serveur : il ne peut être ni fabriqué ni
--  modifié depuis le navigateur. Un visiteur peut réécrire tout le code
--  de l'application, il n'obtiendra jamais un jeton portant votre email.

create or replace function public.est_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('VOTRE_EMAIL@EXEMPLE.COM');
$$;


-- --------------------------------------------------------------------
--  3. Les règles sur le catalogue
-- --------------------------------------------------------------------

alter table public.vehicules enable row level security;

drop policy if exists "catalogue visible par tous"      on public.vehicules;
drop policy if exists "catalogue modifiable par admin"  on public.vehicules;

-- N'importe qui, même sans compte, peut consulter les annonces.
create policy "catalogue visible par tous"
  on public.vehicules
  for select
  using (true);

-- Ajouter, modifier, supprimer : vous seul.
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


-- --------------------------------------------------------------------
--  5. Catalogue de départ
-- --------------------------------------------------------------------
--  Les dix véhicules de la démonstration, pour ne pas partir d'un
--  écran vide. Supprimez-les depuis l'espace gestion quand vous aurez
--  saisi vos vrais véhicules.
--
--  Le bloc ne fait rien si la table contient déjà quelque chose : vous
--  pouvez relancer ce script sans dupliquer votre catalogue.

do $seed$
begin
if exists (select 1 from public.vehicules) then
  raise notice 'Catalogue déjà rempli : rien à insérer.';
  return;
end if;

insert into public.vehicules
  (marque, modele, cat, forme, prix, caution, note, avis, places, bagages,
   boite, energie, puissance, km, plaque, clim, teinte, teinte2, accroche)
values
  ('Kia','Picanto','Citadine','berline',18000,150000,4.5,168,4,1,'Manuelle','Essence','84 ch','200 km / jour','2418-AC',true,'#6C7BFF','#A6AFFF','Se faufile dans Assigamé et se gare devant le Grand Marché.'),
  ('Toyota','Yaris','Citadine','berline',22000,150000,4.6,241,5,2,'Auto','Essence','101 ch','200 km / jour','5106-TD',true,'#2FBF71','#8BEFB8','Sobre à la pompe : Lomé–Aného aller-retour sur un demi-réservoir.'),
  ('Hyundai','Accent','Berline','berline',28000,200000,4.4,97,5,3,'Auto','Essence','123 ch','250 km / jour','3372-BK',true,'#8DA2C0','#D3DEF0','Coffre profond, suspension souple : la N1 jusqu''à Atakpamé sans fatigue.'),
  ('Toyota','Corolla','Berline','berline',32000,200000,4.8,312,5,3,'Auto','Essence','132 ch','250 km / jour','7845-LM',true,'#6C7BFF','#B8C0FF','La valeur sûre des routes togolaises. Un mécanicien la connaît partout.'),
  ('Toyota','RAV4','4×4','suv',55000,350000,4.7,143,5,4,'Auto','Essence','175 ch','300 km / jour','1290-KR',true,'#2FBF71','#9CF0C4','Garde au sol suffisante pour les pistes de la région des Plateaux.'),
  ('Toyota','Hilux double cabine','4×4','pickup',70000,400000,4.6,88,5,6,'Manuelle','Diesel','150 ch','300 km / jour','6034-DP',true,'#C4703A','#F0B183','Benne bâchée et 4×4 enclenchable : chantier le matin, famille le soir.'),
  ('Toyota','Hiace 15 places','Utilitaire','van',75000,400000,4.5,76,15,10,'Manuelle','Diesel','136 ch','300 km / jour','4517-HV',true,'#8DA2C0','#C9D6E8','Toute l''équipe monte à Kara dans un seul véhicule.'),
  ('Toyota','Land Cruiser Prado','4×4','suv',95000,500000,4.9,64,7,5,'Auto','Diesel','204 ch','300 km / jour','8862-GN',true,'#FFA94D','#FFD9A6','Dapaong et les pistes de la Kéran, même en pleine saison des pluies.'),
  ('Mercedes-Benz','Classe E','Berline','sport',120000,750000,5.0,39,5,3,'Auto','Essence','258 ch','250 km / jour','9901-ML',true,'#FFA94D','#FFE7C4','Pour un mariage à Lomé ou une délégation à recevoir à l''aéroport.'),
  ('Apsonic','AP 125','Moto','moto',8000,50000,4.3,205,2,1,'Manuelle','Essence','125 cm³','Kilométrage illimité','3208-ZM',false,'#E0554A','#FFA79E','Le moyen le plus rapide de traverser Lomé aux heures de pointe.');

end
$seed$;


-- --------------------------------------------------------------------
--  6. Vérification
-- --------------------------------------------------------------------
--  Après avoir créé votre compte (Authentication > Users > Add user),
--  connectez-vous à l'application puis relancez cette ligne ici :
--     select public.est_admin();
--  Exécutée depuis le SQL Editor elle renvoie « false », c'est normal :
--  l'éditeur n'est pas connecté en tant qu'utilisateur. Le vrai test se
--  fait dans l'application.
