# La Maîtresse du Jeu — correctif V6.7
## Correctif urgent pour les utilisateurs de la V6.6 ou V6.5

Si les cinq fichiers de la V6.6 (ou V6.5) sont déjà installés, **remplacer uniquement tentation.js** et redémarrer le bot. La banque de questions, le module de cartes et les autres fichiers sont identiques. Aucun reset, changement de variables ni migration SQL supplémentaire.

Si le jeu est déjà lancé sous V6.4, V6.5 ou V6.6, ne l'annule pas. Après redémarrage, fais /tentation relancer (si le jeu est en pause, /tentation reprise d'abord). Le bot ajoute les questions manquantes de l'épreuve en conservant toutes les anciennes réponses et leur statut de révélation. Si la V6.5 n'est pas encore installée, suivre les instructions complètes ci-dessous.

## À lire avant installation

Ce correctif part de la V6.3 pour La Tentation des Drôles d’Humains, de la banque V6.1 (63 questions), et du dernier fichier cartes.js (15 décembre) qui conserve la détection des nouvelles cartes PNG. Il se déploie sur le bot existant, pendant les inscriptions et **avant /tentation lancer**.

### Fichiers à remplacer à la racine du dépôt GitHub

- tentation.js
- tentation-core.js
- tentation-questions.json
- cartes.js
- legendes-core.js

Ne pas remplacer bot.js, package.json, les images de cartes, catalogue.json, les fichiers Champions, les variables ecloudserv ou le contenu de la base Neon. Ne pas supprimer le dossier cards/.

1. Décompresser le ZIP dans Fichiers sur l’iPhone.
2. Sur GitHub : ouvrir le dépôt du bot, noter le commit actuel, puis Add file > Upload files. Déposer les cinq fichiers ci-dessus à la racine, en remplacement des fichiers portant le même nom. Commit changes.
3. Vérifier la sauvegarde de la base PostgreSQL/Neon avant redémarrage (migration additive du planning des cartes). Arrêter l’ancienne instance avant de démarrer la nouvelle : ne pas faire tourner V6.3 et V6.7 simultanément.
4. Redéployer/redémarrer le bot sur ecloudserv. Les commandes Discord sont automatiquement réenregistrées au démarrage. Vérifier les logs de démarrage et le message « Les Drôles de Légendes : tables prêtes ».
5. Sur Discord, exécuter /tentation couples : les binômes inscrits doivent toujours être présents. Vérifier /cartes, /classement-cartes et /cartes-admin statut.
6. Reprendre le jeu normalement, avec /tentation lancer quand les inscriptions sont terminées.

**Ne surtout pas exécuter /tentation annuler ou /tentation ouvrir pour faire cette mise à jour.** Les inscriptions, matchs réciproques, choix, rôles, coanimateurs et boutons de la saison existante restent en place. Aucun reset. Si la saison V6.3 a déjà démarré, terminer cette saison sous V6.3 avant d’installer ce correctif, car la banque contient désormais 69 questions.

## Nouveau déroulement par épreuve : plus besoin de 69 lancements

- **Épreuve déjà lancée (par exemple Q1)** : après avoir installé le fichier, exécuter `/tentation relancer`. Les questions restantes sont préparées et envoyées par lots de menus en MP. Les réponses déjà enregistrées ne sont pas renvoyées ou supprimées. Les anciens boutons restent compatibles.
- À chaque épreuve, tous les candidats reçoivent toutes leurs questions dans la même vague de MP. Discord limite le nombre de composants par message ; le bot les regroupe en plusieurs messages courts numérotés.
- Les 12 questions de la première épreuve, puis les 11, 11, 11, 5, 9 et 10 questions des autres épreuves sont traitées en parallèle. Les candidats peuvent répondre dans n'importe quel ordre. Chaque menu indique son numéro de question. Les questions du Miroir ont deux menus et les classements un bouton de formulaire.
- `/tentation auto active:Oui` : révèle toute l'épreuve uniquement lorsque tous les participants actifs ont traité toutes leurs questions, jamais après une seule question.
- `/tentation statut` : suivi complet de l'épreuve, par binôme et par candidat, avec les numéros exacts des questions manquantes, partielles et celles dont le MP est impossible. `/tentation statut question:12` conserve le suivi détaillé par question. Le tableau privé en MP se met à jour comme avant.
- `/tentation relancer` : renvoie uniquement les questions manquantes à chaque candidat, dans son binôme. Les MP déjà reçus mais sans réponse peuvent être renvoyés.
- `/tentation repondre` : ouvre les pages de toutes ses questions manquantes pour le binôme (préciser femme/homme si besoin), ou `question:12` pour modifier une réponse avant révélation. Si les MP sont fermés, les pages sont envoyées de façon éphémère depuis le serveur.
- `/tentation absent membre:… toutes:Oui` : passe toutes les questions encore manquantes pour ce candidat dans le binôme sélectionné. Sinon `question:12` permet de passer une question précise, ou omettre le numéro pour passer la première manquante. Les réponses déjà données ne sont pas effacées.
- `/tentation reveler` : révèle toute l'épreuve si personne n'a de réponse manquante. Les résultats sont groupés par question dans le salon. Si la Q1 a déjà été révélée avant la mise à jour, elle reste conservée et n'est pas révélée automatiquement une seconde fois.
- `/tentation suivant` : lance la totalité de l'épreuve suivante. Après la septième révélation, `/tentation finale`.
- `/tentation apercu question:12` : permet de choisir le numéro de la question dans le binôme configuré avant sa révélation. Sans numéro, la première question non traitée par Esty est proposée.

## La Tentation : 69 questions, 7 épreuves

| Épreuve | Questions |
| --- | ---: |
| 1 — La vérité qui dérange | 12 |
| 2 — Fidélité ou infidélité ? | 11 |
| 3 — Le choix impossible | 11 |
| 4 — Le classement de la discorde | 11 |
| 5 — Le miroir des défauts | 5 |
| 6 — La jalousie a ses limites | 9 |
| 7 — Le procès du couple | 10 |
| Total | 69 |

Les six questions ajoutées : séduction, obtenir ce que l’on veut avec son charme, rêves érotiques de son ex, complicité émotionnelle ou alchimie physique, classement des ingrédients d’une relation passionnée, et réaction à un membre du serveur jugé sexy.

Le miroir des défauts propose deux menus par question avec les mêmes dix options pour les deux membres : sur soi et sur son partenaire. Les choix sont enregistrés séparément ; les deux sont nécessaires pour terminer la réponse. Les deux comparaisons croisées donnent chacune 0,5 point si elles concordent, sinon 0. Le score est calculé automatiquement. La commande /tentation noter est supprimée.

La notation de toutes les épreuves est automatique : 10 points par épreuve, total sur 70. Les questions passées par l’un ou l’autre ne sont pas notées ; le minimum de la moitié des questions évaluables par épreuve est conservé. Le verdict du public ne change pas les scores. La finale attribue les titres « Le Couple Indestructible » et « Le Couple à Problèmes » (règles d’égalité inchangées).

### Commande propriétaire /tentation apercu

- Réservée strictement au compte OWNER_ID déjà configuré dans ecloudserv (Esty).
- Identifiant numérique de Tropi déjà intégré ; pas de variable supplémentaire.
- Affiche uniquement la réponse complète de Tropi à la question actuelle, dans le binôme Esty + Tropi, avant révélation. Pas de sélecteur d’autre membre, pas d’accès pour les coanimateurs.
- Réponse Discord éphémère, sans message public, sans notification à Tropi, sans modification de données ou score.
- Si Tropi n’a pas encore répondu, le bot le signale. Les droits d’exécution sont vérifiés dans le code ; le nom de la sous-commande peut toutefois rester visible dans le menu général Discord.

## Nouveau contrôle du casting et suivi complet

- **/tentation verifier** : contrôle chaque inscrit auprès de Discord. Affiche les membres introuvables (ID numérique, pseudo global si disponible et binôme), les rôles incorrects et les erreurs techniques distinctement. Aucun retrait effectué par cette commande.
- **/tentation lancer** : contrôle complet avant de démarrer. En cas d'erreur, liste les membres exacts plutôt que « Unknown Member ». Si des membres sont réellement absents, le lancement normal est bloqué et les inscriptions conservées.
- **/tentation lancer ignorer_absents:Oui** : après avoir vérifié l'identité des membres, autorise le retrait des seuls binômes contenant un membre signalé introuvable par Discord (codes 10007/10013). Les erreurs temporaires, problèmes de permissions et rôles incorrects bloquent toujours le lancement : aucun retrait automatique pour ces cas. Il faut au moins deux binômes valides.
- **/tentation couples** : affiche désormais le numéro permanent de chaque binôme. Le numéro ne change pas si un autre binôme se retire.
- **/tentation retirer-binome numero:…** : réservé à Esty, retire uniquement le binôme choisi, avant ou pendant le jeu, sans effacer les autres inscriptions, réponses ou cartes.
- **/tentation statut** : tableau privé détaillé de la question actuelle par candidat ET par binôme. Affiche le nombre de réponses complètes, passées, incomplètes et manquantes, l'heure de la dernière réponse complète/passée, la progression cumulée sur les questions déjà lancées, et l'état d'envoi des MP (sans prétendre vérifier leur lecture). Pour le miroir, précise si le choix manquant est « sur soi » ou « sur partenaire ». Les valeurs des réponses confidentielles ne sont pas publiées dans le suivi.
- **/tentation statut question:12** : consulte l'état d'une question précise, même ancienne.
- **/tentation suivi actif:Oui** : active et envoie un tableau de bord privé en MP à Esty ; il est actualisé sur le même message à chaque réponse/choix partiel, révélation, retrait ou nouvelle question. Le suivi est actif par défaut ; `actif:Non` le désactive. Les MP doivent être ouverts. Après redémarrage, le bot peut créer un nouveau message de suivi.
- Si un MP candidat échoue, l'information est conservée pour cette question ; /tentation repondre est toujours proposé comme solution de secours. La mise à jour des statuts ne remplace jamais les réponses déjà enregistrées.

Les anciens binômes sont conservés sans changement de structure obligatoire. Les nouveaux champs de suivi sont stockés dans l'état JSON existant, sans ajout de table.

## Nouvelle commande /parler (Esty uniquement)

- `/parler` : ouvre un formulaire pour écrire ou coller un message multiligne (2 000 caractères maximum). Le bot publie dans le salon actuel.
- `/parler salon:#annonces` : ouvre le formulaire et publie le message dans le salon sélectionné.
- `/parler salon:#annonces message:Bonjour à tous !` : publie directement le message, sans formulaire.
- Les émojis, retours à la ligne et le Markdown Discord sont conservés. Le message public est posté normalement par La Maîtresse du Jeu, sans mention du compte qui a lancé la commande. La confirmation est privée.
- Les mentions ne déclenchent pas de notification par défaut. Si tu veux réellement notifier des membres/rôles (ou @everyone), choisis explicitement `mentions:Oui`, sous réserve des permissions du bot.
- Le compte propriétaire (OWNER_ID déjà configuré dans ecloudserv) est le seul autorisé, même si d’autres membres voient le nom de la commande dans Discord. Aucune nouvelle variable ni table de base de données.
- Le bot doit pouvoir accéder au salon et y envoyer des messages. Les MP ne sont pas pris en charge par cette commande.

## Les Drôles de Légendes : deux apparitions quotidiennes

- Premier créneau : 07 h 00 à 11 h 00, second : 19 h 00 à 23 h 00, heure de Paris. Heure exacte tirée aléatoirement et gardée secrète.
- Écart minimum de 8 heures réelles entre deux publications, y compris d’un jour à l’autre ; deux cartes différentes dans la journée si le catalogue le permet.
- Deux apparitions maximum par jour ; ni le redémarrage ni /cartes-admin drop ne contournent l’écart minimum. Cette commande avance la prochaine carte uniquement dans son créneau.
- Si le bot est arrêté, en pause ou indisponible pendant un créneau, il n’envoie pas les cartes ratées en rafale : possibilité d’une seule apparition ce jour-là. Le jour d’installation est également susceptible de ne comporter qu’une apparition si une ancienne carte a déjà été publiée trop tard ou si le premier créneau est passé.
- La carte précédente non remportée se ferme lors de la prochaine apparition. Le premier membre qui ne possède pas encore la carte et clique sur le bouton la remporte. Pas de doublon dans un même album.
- Conservation du catalogue, des visuels, du salon paramétré, des collections, des gagnants et du classement. Détection des nouvelles images LDH_XXX conservée.
- Migration PostgreSQL automatique et idempotente au démarrage : anciennes apparitions conservées en créneau 1, ajout d’un créneau et d’une date de publication à la table ldh2_drops. Les tables inscriptions/collections ne sont ni effacées ni réinitialisées. Aucun SQL manuel à exécuter. Retour au module cartes.js V6.3 seul non compatible avec la nouvelle clé primaire : conserver la sauvegarde avant migration et ne pas réutiliser l’ancien module sans migration inverse adaptée.

## Vérifications locales

- Syntaxe Node.js des quatre modules vérifiée.
- 20 tests locaux réussis : banque et 6 ajouts, scores sur 70, titres, menus du miroir et brouillons séparés, choix réciproques, périodes été/hiver et changement d’heure, contrôle de l’aperçu propriétaire, et scénario de distribution (deux cartes distinctes, pas de 3e carte, pas de rattrapage), envoi direct et formulaire /parler, contrôle du propriétaire et des salons, limites et mentions, diagnostic des membres absents, absence de retrait implicite, retrait ciblé et suivi privé détaillé et migration de la première question en épreuve complète sans perdre de réponses.
- Les interactions Discord et les requêtes PostgreSQL ont été simulées. La migration SQL et le bot n’ont pas été exécutés contre la vraie base Neon ni le serveur Discord. Aucun déploiement réel effectué.
