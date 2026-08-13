// Le brief de la tâche 15 (étape 4) place la garde `estAdmin()` ici. Mais un
// `layout.tsx` sous `app/gestion/` enveloppe TOUTES les routes descendantes,
// y compris `/gestion/connexion` : un visiteur déconnecté qui arrive sur
// `/gestion/connexion` déclencherait cette même garde, échouerait le test
// `estAdmin()`, et serait redirigé vers... `/gestion/connexion` — la page où
// il se trouve déjà. Boucle de redirection infinie, jamais de formulaire de
// connexion rendu.
//
// Résolu en déplaçant la garde dans `app/gestion/page.tsx` lui-même (la
// seule route actuellement protégée), et en laissant `/gestion/connexion`
// juger elle-même de son propre état (session absente / présente mais non
// admin / admin — voir `app/gestion/connexion/page.tsx`). Ce fichier reste
// un simple passe-plat, conformément à la liste de fichiers du brief, prêt à
// accueillir une logique commune à toutes les pages protégées si de
// nouvelles routes `/gestion/*` apparaissent (tâche 16 ajoute du contenu à
// `/gestion` mais aucune route protégée supplémentaire).
export default function GestionLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
