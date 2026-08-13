-- --------------------------------------------------------------------
--  1. Le catalogue
-- --------------------------------------------------------------------
--
--  La table des véhicules. « photos » est une liste d'adresses d'images :
--  la première sert de couverture, une liste vide donne la silhouette
--  dessinée.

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
