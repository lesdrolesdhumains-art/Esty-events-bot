# La Maîtresse du Jeu — correctif Tentation V6.3

## À remplacer à la racine de GitHub (V6.1 déjà installée)

- `tentation.js`
- `tentation-core.js`

Ne pas remplacer bot.js, package.json, tentation-questions.json, cartes.js, legendes-core.js, les PNG, les fichiers Champions ni les variables ecloudserv. Le fichier de questions actuel contient les 63 questions validées. Aucun changement de schéma SQL n'est nécessaire.

1. Décompresser le ZIP dans Fichiers sur iPhone.
2. Dans GitHub, ouvrir le dépôt du bot, sauvegarder/noter le commit actuel, puis Add file > Upload files. Déposer les deux JS à la racine, en remplacement des fichiers portant le même nom. Commit changes.
3. Redéployer/redémarrer le bot sur ecloudserv si nécessaire. Vérifier les logs.
4. Sur Discord, exécuter `/tentation annuler` pour fermer l'ancienne saison (si active). Puis `/tentation ouvrir salon:#... femmes:@Femme hommes:@Homme` en sélectionnant les véritables rôles et le salon. Cette commande remplace l'état de la saison par une nouvelle saison vide, conserve les coanimateurs et crée de nouveaux identifiants de boutons. Les anciennes inscriptions, réponses et scores de la Tentation ne sont plus conservés dans l'état actif. Les anciennes annonces restent visibles dans Discord : les supprimer manuellement si souhaité. Les vieux boutons ne permettent plus de s'inscrire.
5. Vérifier `/tentation couples` : aucun binôme inscrit au départ. Tester `/cartes` et `/cartes-admin statut`.

## Nouveau casting

- Un bouton commun « 💘 Choisir mon binôme », ou `/tentation inscrire partenaire:@membre`.
- Chaque membre détenant exactement l'un des deux rôles configurés peut faire un seul choix personnel : Femme vers Homme, Homme vers Femme. Le bot vérifie les rôles côté serveur ; le menu peut afficher des membres non éligibles, mais leur sélection est refusée.
- Un membre peut être choisi plusieurs fois, même avant ou après son propre choix. Aucun plafond individuel. Le plafond global existant de 12 binômes distincts reste en vigueur. Aucune acceptation nécessaire pour créer un binôme.
- Si A choisit B et B choisit A, le couple existe une seule fois ; une annonce spéciale « ALERTE MATCH RÉCIPROQUE » est publiée. Même si les 12 places sont prises, un choix réciproque reste possible pour un couple existant. Un deuxième choix personnel est refusé.
- Chaque binôme reçoit les questions en MP séparément, conserve ses scores propres et ne répond qu'une fois par partenaire à une question. Jeu réservé aux majeurs ; `/tentation retirer` reste disponible, et `/tentation passer` permet de passer une question.
- Le jeu, les 7 épreuves, les 63 questions, les scores et les deux titres restent inchangés. Pour les participants qui ont plusieurs binômes, préciser `femme` et/ou `homme` avec les commandes de secours ; `/tentation noter membre:@femme homme:@homme points:...` distingue les couples au miroir.

## Vérifications

28 tests locaux réussis (dont démarrage simulé Discord/Neon, barèmes, choix dans les deux sens, choix réciproque, choix multiples reçus, retrait, fermeture et remise à zéro). Syntaxe Node vérifiée. Le module cartes.js de référence du 15 décembre et la banque de questions ont été comparés octet par octet : inchangés. Aucun accès au GitHub, au serveur Discord ou à la base de production ; aucun déploiement ni remise à zéro réelle effectués.
