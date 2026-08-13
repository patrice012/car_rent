-- --------------------------------------------------------------------
--  5. Catalogue de départ
-- --------------------------------------------------------------------
--  Les dix véhicules de la démonstration, pour ne pas partir d'un
--  écran vide. Supprimez-les depuis l'espace gestion quand vous aurez
--  saisi vos vrais véhicules.
--
--  Le « where not exists » ne fait rien si la table contient déjà
--  quelque chose : rejouer la migration ne duplique jamais la flotte.
--
--  « id » est volontairement absent : la colonne est « generated always
--  as identity » et refuse toute valeur explicite.

insert into public.vehicules
  (marque, modele, cat, forme, prix, caution, note, avis, places, bagages,
   boite, energie, puissance, km, plaque, clim, teinte, teinte2, accroche)
select *
  from (values
  ('Kia','Picanto','Citadine','berline',18000,150000,4.5,168,4,1,'Manuelle','Essence','84 ch','200 km / jour','2418-AC',true,'#6C7BFF','#A6AFFF','Se faufile dans Assigamé et se gare devant le Grand Marché.'),
  ('Toyota','Yaris','Citadine','berline',22000,150000,4.6,241,5,2,'Auto','Essence','101 ch','200 km / jour','5106-TD',true,'#2FBF71','#8BEFB8','Sobre à la pompe : Lomé–Aného aller-retour sur un demi-réservoir.'),
  ('Hyundai','Accent','Berline','berline',28000,200000,4.4,97,5,3,'Auto','Essence','123 ch','250 km / jour','3372-BK',true,'#8DA2C0','#D3DEF0','Coffre profond, suspension souple : la N1 jusqu''à Atakpamé sans fatigue.'),
  ('Toyota','Corolla','Berline','berline',32000,200000,4.8,312,5,3,'Auto','Essence','132 ch','250 km / jour','7845-LM',true,'#6C7BFF','#B8C0FF','La valeur sûre des routes togolaises. Un mécanicien la connaît partout.'),
  ('Toyota','RAV4','4×4','suv',55000,350000,4.7,143,5,4,'Auto','Essence','175 ch','300 km / jour','1290-KR',true,'#2FBF71','#9CF0C4','Garde au sol suffisante pour les pistes de la région des Plateaux.'),
  ('Toyota','Hilux double cabine','4×4','pickup',70000,400000,4.6,88,5,6,'Manuelle','Diesel','150 ch','300 km / jour','6034-DP',true,'#C4703A','#F0B183','Benne bâchée et 4×4 enclenchable : chantier le matin, famille le soir.'),
  ('Toyota','Hiace 15 places','Utilitaire','van',75000,400000,4.5,76,15,10,'Manuelle','Diesel','136 ch','300 km / jour','4517-HV',true,'#8DA2C0','#C9D6E8','Toute l''équipe monte à Kara dans un seul véhicule.'),
  ('Toyota','Land Cruiser Prado','4×4','suv',95000,500000,4.9,64,7,5,'Auto','Diesel','204 ch','300 km / jour','8862-GN',true,'#FFA94D','#FFD9A6','Dapaong et les pistes de la Kéran, même en pleine saison des pluies.'),
  ('Mercedes-Benz','Classe E','Berline','sport',120000,750000,5.0,39,5,3,'Auto','Essence','258 ch','250 km / jour','9901-ML',true,'#FFA94D','#FFE7C4','Pour un mariage à Lomé ou une délégation à recevoir à l''aéroport.'),
  ('Apsonic','AP 125','Moto','moto',8000,50000,4.3,205,2,1,'Manuelle','Essence','125 cm³','Kilométrage illimité','3208-ZM',false,'#E0554A','#FFA79E','Le moyen le plus rapide de traverser Lomé aux heures de pointe.')
  ) as depart (marque, modele, cat, forme, prix, caution, note, avis, places, bagages,
               boite, energie, puissance, km, plaque, clim, teinte, teinte2, accroche)
 where not exists (select 1 from public.vehicules);
