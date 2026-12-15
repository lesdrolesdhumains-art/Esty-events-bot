# LDH — Les Drôles de Légendes, version 5.0

**Le salon #partage est préconfiguré : `1513137267772751993`.** Les 22 PNG sont déjà présents dans `cards/` avec un catalogue numéroté. Il n'y a pas d'import à faire.

## Installation sur ecloudserv (ou GitHub + ecloudserv)

1. Arrêter le bot. Sauvegarder les fichiers actuels et, si possible, la base PostgreSQL avant de faire une mise à jour.
2. Décompresser le ZIP. Envoyer les fichiers et dossiers à la racine du projet existant (notamment `cards/` en entier, avec `catalogue.json`, `cartes.js`, `legendes-core.js`, `bot.js`, `package.json`). Ne pas envoyer le ZIP non décompressé. Le dossier `tests/` sert aux vérifications locales.
3. Conserver les variables privées existantes dans le panneau d'hébergement : `DISCORD_TOKEN`, `GUILD_ID`, `OWNER_ID`, `DATABASE_URL`, ainsi que les variables de Champions. Ne pas remplacer le vrai `.env` par `.env.example`. Aucun nouveau token ou ID de serveur requis si le bot fonctionnait déjà.
4. Node.js 22 ou supérieur. Installer les dépendances (`npm install`) si le panneau ne le fait pas automatiquement. Le fichier de démarrage reste `bot.js` (ou `npm start`).
5. Redémarrer. Les commandes Discord du serveur seront synchronisées automatiquement. Les tables `ldh2_*` seront créées automatiquement dans la base existante. Les anciennes tables LDH restent intactes mais ne sont plus utilisées : chacun commence avec une collection vide. Ne pas effacer toute la base.
6. Dans Discord, vérifier que le bot peut voir #partage, envoyer des messages, intégrer des liens, joindre des fichiers et lire l'historique. Vérifier `/cartes-admin statut`, puis `/cartes-admin test` (aperçu privé, sans distribution). Le bot publie automatiquement : aucun lancement manuel obligatoire.

Si ton panneau demande un fichier principal, utiliser **bot.js**. Si GitHub est utilisé : garder les secrets hors du dépôt. Les images font moins de 8 Mo chacune ; le dossier complet fait environ 48,5 Mo. Garder les noms des fichiers exactement identiques à ceux du catalogue.

### Important si ton bot a été modifié après le 5 novembre 2026

Le ZIP est fondé sur la version 4.0 : Champions et les 22 cartes sont conservés sans changement de fonctionnement. Brawlhalla est retiré du démarrage, des commandes et des fichiers livrés. Ses anciennes données PostgreSQL restent intactes. Si tu installes par écrasement, supprime aussi les anciens fichiers `brawl.js`, `tests/brawl.test.js` et `INSTALLATION_BRAWLHALLA.md` s’ils existent encore. Si le bot actuellement en production contient d'autres modifications plus récentes, ne pas écraser aveuglément son `bot.js` ou ses autres modules : appliquer les changements ciblés décrits dans `MISE_A_JOUR_CIBLEE.md`. La synchronisation Discord remplace les commandes de cette application dans le serveur ; elle ne concerne pas les autres applications Discord.

## Règles intégrées

- Une apparition par jour civil (Europe/Paris), à une heure aléatoire sur toute la journée, y compris la nuit. Le premier jour d'installation, l'heure est choisie parmi le temps restant avant minuit. Les horaires sont persistés en base et secrets.
- Tirage aléatoire parmi les 22 cartes, avec remise : elles peuvent réapparaître, même deux jours de suite. Un seul gagnant par apparition. Un membre ne peut pas obtenir deux fois le même numéro ; un membre qui possède déjà la carte ne bloque pas la distribution.
- Une carte non gagnée est disponible jusqu'à la prochaine apparition. Une fois gagnée, le message annonce le gagnant et le bouton est désactivé. Aucune mention @everyone.
- Si le bot redémarre dans la même journée, il reprend son programme et peut rattraper une heure manquée. Il ne distribue pas en masse les jours où il était hors ligne. Une réservation unique par jour, un verrou PostgreSQL, un nonce Discord et la vérification d'historique sur nouvelle tentative évitent les doubles distributions dans les conditions normales. Si Discord, la base ou les permissions sont indisponibles, la publication peut être retardée ou manquer ; le bot ne peut pas publier quand il est éteint.
- Pas de booster, ni échanges, ni anciennes raretés. Les anciennes commandes du module ne sont plus enregistrées.

## Commandes membres

| Commande | Fonction |
|---|---|
| `/cartes` | Ma collection personnelle |
| `/collection` | Catalogue complet et cartes possédées/manquantes |
| `/carte numero:1` | Afficher un visuel du catalogue (sans attribution) |
| `/classement-cartes` | Classement des 20 meilleurs collectionneurs |
| `/profil` | Progression personnelle |
| `/regles` | Règles du jeu |

## Commandes propriétaire (OWNER_ID)

| Commande | Fonction |
|---|---|
| `/cartes-admin statut` | Vérifie la configuration et l'état du jour, sans révéler l'heure |
| `/cartes-admin test` | Aperçu d'une carte en privé, sans effet sur la collection |
| `/cartes-admin configurer-salon` | Changer le salon de publication |
| `/cartes-admin pause` | Suspendre les futures apparitions |
| `/cartes-admin reprise` | Relancer les apparitions |
| `/cartes-admin drop` | Publier la carte du jour immédiatement si elle n'a pas déjà été publiée ; ce n'est pas une carte bonus |

Pour ajouter une carte ultérieurement : ajouter un PNG dans `cards/`, ajouter une entrée avec un nouvel ID numérique unique à `cards/catalogue.json`, puis redémarrer. Ne jamais renuméroter les anciens IDs. Ne pas supprimer une carte déjà possédée sans migration adaptée.

## Vérifications

`npm run check` et `npm test` ont été exécutés localement sous Node 22. Les tests contrôlent notamment le démarrage simulé, la liste des commandes, les 22 PNG, le tirage avec remise, les limites de journée et le passage heure d'été/hiver, ainsi que Champions et l’absence de la commande /brawl. Les appels réels à Discord et PostgreSQL n'ont pas été testés sur le serveur de production : vérifier le statut et les logs après installation.
