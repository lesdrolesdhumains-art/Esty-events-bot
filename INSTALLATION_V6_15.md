# La Maîtresse du Jeu — correctif V6.15

## Installation depuis V6.14 — même si l'épreuve 3 est déjà lancée

Remplacer uniquement **tentation.js** sur GitHub puis redémarrer le bot sur ecloudserv. La banque de 73 questions et sa révision interne restent identiques. Les réponses déjà enregistrées sont intégralement conservées.

V6.15 affiche directement les propositions A et B sous chaque question de l'épreuve « Le choix impossible », dans les MP et la commande /tentation repondre. Le texte "Que préfères-tu ?" ne sera donc plus affiché seul. Les menus précédents restent utilisables. Après installation, utiliser **/tentation relancer** pour renvoyer en MP uniquement les dilemmes auxquels chaque personne n’a pas encore répondu, avec le nouvel affichage. Les personnes ayant tout terminé ne recevront pas de nouveau MP. Aucun reset, aucun nouveau lancement. Les autres épreuves, les notes et les sanctions ne changent pas.

## Installation depuis la V6.13 — AVANT de lancer la troisième épreuve

1. Vérifier que la troisième épreuve « Le choix impossible » n’a pas encore été lancée.
2. Sur GitHub, remplacer **tentation.js ET tentation-questions.json**, à la racine du dépôt. Les trois autres modules sont inchangés depuis V6.13.
3. Redémarrer le bot sur ecloudserv. Les commandes Discord acceptent désormais les questions globales 1 à 73.
4. Vérifier `/tentation statut question:38` : « Le choix impossible — Question 38/73 », choix A : Une sexualité vanille, douce et romantique ; choix B : Une sexualité intense, sauvage et audacieuse. La question doit être non lancée. Vérifier également `/tentation statut` et `/tentation classement` (cumul des deux épreuves clôturées sur 20).
5. Après la révélation de l’épreuve 2, `/tentation suivant` envoie les 13 dilemmes en MP.

La question 8 de l’épreuve 3 est remplacée par « Faire l'amour souvent, mais sans grande passion » OU « Faire l'amour rarement, mais de manière très passionnée ». Deux nouvelles questions 12 et 13 sont ajoutées : « Être le plus grand amour de son partenaire » OU « Être sa meilleure expérience sexuelle » ; « Une sexualité vanille, douce et romantique » OU « Une sexualité intense, sauvage et audacieuse ». La troisième épreuve correspond aux questions globales 26 à 38. Total : 73 questions, 7 épreuves sur 10 points chacune, total final sur 70. Les questions des six autres épreuves sont inchangées.

La migration de V6.13 vers V6.14 préserve toutes les réponses, les inscriptions, les sanctions, les scores et les statuts de clôture et de publication des épreuves 1 et 2. Si l’épreuve 3 a déjà été lancée sous V6.13, le bot bloque la migration sans modifier les données ; conserver/restaurer V6.13 dans ce cas. Ne pas revenir à V6.13 après migration réussie vers V6.14. Aucun reset. Sauvegarder la base avant toute installation.

## Installation depuis la V6.12 — AVANT de lancer la deuxième épreuve

1. Vérifier que la deuxième épreuve n'a pas encore été lancée. La V6.13 remplace cinq questions de « Fidélité ou infidélité ? » et en ajoute deux ; elle doit être installée avant l'envoi de l'épreuve 2.
2. Sur GitHub, remplacer **tentation.js ET tentation-questions.json**, à la racine. Les trois autres modules sont inchangés depuis V6.12.
3. Redémarrer une seule instance du bot sur ecloudserv. Les commandes Discord acceptent désormais les questions globales 1 à 71.
4. Vérifier `/tentation statut` et, si la première épreuve est déjà clôturée, `/tentation classement`. Les binômes, réponses, sanctions, clôture, révélation et points de la première épreuve sont conservés sans reset.
5. Une fois la première épreuve révélée, `/tentation suivant` envoie automatiquement les 13 questions validées en MP. S'il manque des réponses en première épreuve, finir la clôture et la révélation comme d'habitude.

La banque utilise une nouvelle révision interne, migrée automatiquement pour une saison encore à la première épreuve. Si une ancienne deuxième épreuve est déjà lancée, le bot bloque le changement sans écraser les données et indique de réinstaller V6.12. Ne pas revenir à V6.12 après une migration réussie vers V6.13 : ses anciennes questions ne sont plus compatibles. Sauvegarder la base avant toute installation.

### Questions exactes de l'épreuve 2

1. Flirter avec quelqu'un d'autre uniquement pour rigoler.
2. Supprimer une conversation pour éviter une dispute avec son partenaire.
3. Donner un surnom mignon à une autre personne.
4. Envoyer ne serait-ce qu'un seul message à son ex.
5. Avoir un crush sur quelqu'un d'autre sans jamais passer à l'acte.
6. Ne pas dire à une nouvelle rencontre que l'on est en couple.
7. Envoyer des photos de soi-même à une autre personne.
8. Entretenir une relation ambiguë avec quelqu'un parce qu'on aime recevoir son attention.
9. Embrasser quelqu'un d'autre lors d'une soirée, sous l'effet de l'alcool.
10. Confier ses problèmes de couple à une personne du sexe opposé.
11. Faire des rêves érotiques sur son ex.
12. Dormir dans le même lit qu'un ami du sexe opposé, sans qu'il ne se passe absolument rien.
13. Danser collé-serré avec une autre personne en soirée, sans aucune intention d'aller plus loin.

Choix inchangés : Fidélité (ce n'est pas tromper) / Infidélité. La deuxième épreuve correspond désormais aux Q13 à Q25 globales. Au moins 7 questions évaluables sont requises pour être classé. La normalisation reste sur 10 points par épreuve, total sur 70. Les numéros des questions des épreuves ultérieures sont décalés de deux, mais leurs identifiants internes restent identiques. Aucune autre épreuve n'est modifiée.

## Installation depuis la V6.11

Remplacer uniquement tentation.js à la racine du dépôt puis redémarrer le bot. La V6.12 conserve la finale, les réponses, les inscriptions, les sanctions et les cartes.

Nouvelle commande : `/tentation resultats tous:Oui public:Oui`. Après avoir clôturé et révélé les jauges de l’épreuve actuelle, elle publie les réponses complètes de chaque binôme actif dans l’ordre des inscriptions, un message par binôme (pagination de secours si nécessaire). L’option `tous:Oui` confirme que les deux membres de chaque binôme ont autorisé la publication : le bot ne vérifie pas lui-même les réactions à l’annonce. Si certains binômes ont refusé ou n’ont pas répondu, utiliser la publication individuelle uniquement pour ceux qui ont accepté. Les questions passées ou incomplètes sont signalées sans dévoiler leur contenu ; un binôme sans aucune réponse complète est omis et signalé à Esty. Les notes, sanctions et classements ne sont jamais publiés par resultats. Les binômes retirés ne sont pas publiés. 

Ne pas renseigner numero ou question avec tous:Oui ; aucune publication globale sans les deux options explicites. En cas d’échec Discord partiel, le bot liste en privé les numéros publiés et ceux restant à vérifier ; reprendre individuellement les binômes manquants plutôt que de republier tout.

## Installation depuis la V6.10

Remplacer uniquement tentation.js à la racine du dépôt puis redémarrer le bot. La V6.11 conserve les réponses, inscriptions, sanctions, cartes et toutes les commandes de V6.10. Aucun reset. Les autres fichiers n’ont pas changé.

### La grande finale

Après clôture et révélation des sept épreuves, `/tentation finale` poste dans le salon deux annonces, dans cet ordre :

1. Le classement général du dernier au premier : chaque binôme classé, son rang et sa note officielle cumulée sur 70 (arrondie à deux décimales).
2. Les deux titres « Le Couple Indestructible » et « Le Couple à Problèmes », avec les binômes récompensés.

Les notes exactes restent réservées à Esty jusqu'à la finale. Le classement public ne montre ni les notes brutes, ni les retraits, ni le motif des sanctions. Les scores finaux incluent les éventuels retraits ; ils peuvent permettre aux joueurs d'estimer leur résultat, donc une sanction ne peut pas être garantie indétectable. Les rangs sont calculés selon les notes exactes avant arrondi ; les égalités réelles sont signalées ex æquo, les titres peuvent être partagés. Les binômes incomplets sont affichés à part, avec leur note incomplète, sans titre. Les binômes retirés ne sont pas classés.

Seules les deux récompenses déjà validées sont attribuées ; aucun titre intermédiaire n'a été inventé. Si Discord échoue à publier la deuxième annonce après la première, relancer `/tentation finale` pour terminer. Si les deux annonces sont publiées, le bot ne les duplique pas ; `/tentation finale republier:Oui` republie volontairement les deux. Le classement est figé au passage en finale.

## Installation depuis la V6.9

Remplacer uniquement tentation.js à la racine du dépôt GitHub puis redémarrer le bot sur ecloudserv. Les autres fichiers n’ont pas changé par rapport à V6.9. Aucune réinitialisation de l’épreuve, des inscriptions, des réponses ni des sanctions.

La nouvelle option publique de /tentation resultats permet de publier toutes les réponses du binôme à l’épreuve actuelle d’un seul coup, après la révélation de ses jauges. Le numéro de question reste facultatif.

## Installation depuis la V6.8 (épreuve déjà en cours)

1. Décompresser ce ZIP sur l’iPhone.
2. Sur GitHub, à la racine du dépôt du bot, remplacer **tentation.js ET tentation-core.js** par les deux fichiers de cette archive. Les trois autres modules sont inchangés depuis la V6.8 ; inutile de les remettre si déjà installés.
3. Enregistrer le commit, redéployer/redémarrer une seule instance du bot sur ecloudserv. Les commandes Discord sont réenregistrées au démarrage.
4. Sur Discord, vérifier `/tentation statut` et `/tentation couples`. Les inscriptions, l’épreuve, les réponses enregistrées, les collections, les légendes et les autres animations restent dans leur base existante. Les anciens boutons sont compatibles.
5. Ne pas exécuter `/tentation ouvrir`, `/tentation annuler` ou `/tentation lancer` pour reprendre une épreuve déjà lancée. Aucun reset. Aucune nouvelle variable ni table SQL. Sauvegarder la base PostgreSQL/Neon et conserver l'ancien commit avant la mise à jour.

Ne pas remplacer bot.js, package.json, les images de cartes, catalogue.json, ni le dossier cards/. Pour une installation depuis V6.4–V6.6, remplacer les cinq modules de l’archive, puis /tentation relancer si l’épreuve n’est pas clôturée afin de renvoyer uniquement les questions manquantes. Une saison commencée sous V6.3 avant la banque de 69 questions n’est pas compatible en cours de jeu. Ne pas utiliser une ancienne version simultanément, ni revenir à V6.8 après avoir clôturé avec V6.9 : elle ne connaît pas le nouveau verrou de clôture.

## Nouveau déroulement exact d'une épreuve

1. **/tentation statut** : contrôle des réponses, par personne et par binôme. /tentation relancer renvoie uniquement les questions manquantes. /tentation absent membre:… toutes:Oui permet de passer les questions manquantes d’une personne (préciser le binôme en cas de doublon).
2. **/tentation cloturer** : verrouille toutes les réponses de l'épreuve, même depuis les anciens menus MP ; ne révèle rien et ne publie aucun message au salon. Elle refuse s'il manque des réponses. Si tu veux clôturer malgré les absences, choisis explicitement `passer_manquantes:Oui` : les réponses manquantes sont marquées passées, les réponses existantes ne changent pas.
3. **/tentation classement** (Esty uniquement) : notes de l'épreuve sur 10, note brute, retrait de points demandé, nombre de questions évaluables, classement de l’épreuve et cumul officiel. Les notes deviennent consultables dès la clôture, avant toute publication.
4. **/tentation sanction** si nécessaire (voir plus bas).
5. **/tentation reveler** : publication des seules jauges qualitatives de compatibilité des binômes dans le salon, sans réponses brutes, sans points, sans pourcentage, sans classement public. La publication ne débloque pas les réponses. Une publication Discord en échec ne permet pas de lancer l'épreuve suivante : réessayer la commande. Si les jauges sont déjà publiées, la commande ne les duplique pas ; `republier:Oui` permet de les republier volontairement.
6. **/tentation suivant** : lance toutes les questions de l'épreuve suivante. Après la septième révélation, /tentation finale publie le classement général du dernier au premier avec les notes sur 70, puis les deux titres.
   
Les révélations sont obligatoirement manuelles, y compris si une ancienne saison avait auto activé. La commande /tentation auto est supprimée. Les 25 sous-commandes /tentation utilisent la limite Discord ; aucun besoin d'ajouter un second bot.
La clôture reste enregistrée après redémarrage. /tentation reprise ne la défait pas. Les candidats peuvent toujours retirer leur participation ; les notes d'un binôme retiré ne comptent plus.

### Consulter ou afficher une réponse précise (Esty uniquement)

- `/tentation resultats tous:Oui public:Oui` : publie toutes les réponses de tous les binômes actifs de l’épreuve actuelle, après leur accord et la publication des jauges.
- `/tentation resultats numero:3` : toutes les réponses de l'épreuve en cours du binôme 3, privées, après clôture.
- `/tentation resultats numero:3 question:5` : seulement les deux réponses à la question globale 5, en privé. Une question d’une ancienne épreuve clôturée est également accessible.
- `/tentation resultats numero:3 public:Oui` : publie toutes les réponses du binôme 3 pour l’épreuve actuelle après la révélation des jauges. Une seule publication Discord avec les 7 épreuves actuelles ; pagination de secours si la banque est agrandie. Les questions passées ou incomplètes sont signalées sans dévoiler leur contenu ; si aucune question n’est complète, rien n’est publié. Aucun point officiel ni sanction affiché.
- `/tentation resultats numero:3 question:5 public:Oui` : publie uniquement les deux réponses du binôme 3 à la Q5 dans le salon public, **après révélation** de son épreuve. Aucun point ou accord/désaccord publié. Une question passée ou incomplète ne peut pas être publiée. Sans public:Oui, rien n'est envoyé au salon.
- Les numéros permanents proviennent de /tentation couples. Pour retrouver les questions globales, /tentation statut question:… ou /tentation resultats numero:… après clôture.
- L’aperçu privé de Tropi reste inchangé.

### Sanctions privées (Esty uniquement)

- `/tentation sanction numero:3 points:2 motif:Triche vérifiée` : retire 2 points de la note officielle de l'épreuve actuelle du binôme 3, après clôture. Aucun MP, aucun message public. Le motif, la date, le binôme, l'épreuve, le montant et un identifiant sont enregistrés dans le journal privé.
- Option `epreuve:1` à `epreuve:7` : sanctionner une autre épreuve déjà clôturée, même révélée, avant la finale.
- `/tentation sanction` : historique de toutes les sanctions (avec ID, motif, date et état actif/annulé).
- `/tentation sanction annuler:IDENTIFIANT` : révoque le retrait sans effacer le journal, recalcule le classement. Pas de modification une fois la finale annoncée.
- Retrait de 0,1 à 10 points au maximum par épreuve et par binôme, cumul limité à 10 ; la note officielle ne descend jamais sous 0 (le surplus n'est pas reporté à l'épreuve suivante).
- Les jauges publiques représentent uniquement la compatibilité des réponses non sanctionnées, en cinq catégories, et sont présentées dans l’ordre des inscriptions, pas dans l’ordre du classement. Les sanctions baissent la note officielle et peuvent changer l'attribution des titres ; elles ne faussent pas la jauge de compatibilité. Les réponses et le barème ne sont pas publiés automatiquement.
- Les commandes classement, resultats et sanction vérifient strictement OWNER_ID. Les sous-commandes peuvent être visibles dans le menu Discord des autres membres, mais leur exécution est refusée. Les réponses sont éphémères. Les personnes ayant accès direct aux fichiers ou la base de données du bot restent techniquement en mesure de consulter ces données. Rien ne garantit que des joueurs ne puissent jamais estimer une note à partir de réponses dévoilées manuellement, ni déduire une sanction d’un résultat inattendu.
- Appliquer les sanctions seulement après avoir vérifié les faits, selon le règlement commun. Le bot ne peut pas lire les MP entre joueurs ni les conversations vocales.

## La Tentation : 73 questions, 7 épreuves

| Épreuve | Questions |
| --- | ---: |
| 1 — La vérité qui dérange | 12 |
| 2 — Fidélité ou infidélité ? | 13 |
| 3 — Le choix impossible | 13 |
| 4 — Le classement de la discorde | 11 |
| 5 — Le miroir des défauts | 5 |
| 6 — La jalousie a ses limites | 9 |
| 7 — Le procès du couple | 10 |
| Total | 73 |

Les six questions ajoutées : séduction, obtenir ce que l’on veut avec son charme, rêves érotiques de son ex, complicité émotionnelle ou alchimie physique, classement des ingrédients d’une relation passionnée, et réaction à un membre du serveur jugé sexy.

Le miroir des défauts propose deux menus par question avec les mêmes dix options pour les deux membres : sur soi et sur son partenaire. Les choix sont enregistrés séparément ; les deux sont nécessaires pour terminer la réponse. Les deux comparaisons croisées donnent chacune 0,5 point si elles concordent, sinon 0. Le score est calculé automatiquement. La commande /tentation noter est supprimée.

La notation de toutes les épreuves est automatique : 10 points par épreuve, total sur 70. Les questions passées par l’un ou l’autre ne sont pas notées ; le minimum de la moitié des questions évaluables par épreuve est conservé. Les anciens verdicts du public ne changent pas les scores ; la V6.9 ne publie plus automatiquement de vote. La finale attribue les titres « Le Couple Indestructible » et « Le Couple à Problèmes » (règles d’égalité inchangées).

### Commande propriétaire /tentation apercu

- Réservée strictement au compte OWNER_ID déjà configuré dans ecloudserv (Esty).
- Identifiant numérique de Tropi déjà intégré ; pas de variable supplémentaire.
- Affiche les réponses disponibles de Tropi pour l’épreuve en cours, dans le binôme Esty + Tropi, avant révélation, y compris après clôture. Le paramètre question permet de ne consulter qu’une question. Pas de sélecteur d’autre membre, pas d’accès pour les coanimateurs.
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
- **/tentation suivi actif:Oui** : active et envoie un tableau de bord privé en MP à Esty ; il est actualisé sur le même message à chaque réponse/choix partiel, révélation, retrait ou nouvelle question. Le suivi est désactivé par défaut pour les nouvelles saisons ; `actif:Non` le désactive si déjà activé. Les MP doivent être ouverts. Après redémarrage, le bot peut créer un nouveau message de suivi.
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

- 35 tests locaux réussis : banque et scoring, cartes et créneaux, anciens boutons, contrôle du casting et des accès, MP et /parler, migration des réponses V6.8, clôture, lecture privée, sanctions et annulation, révélation jauge seule, publication ciblée, reprise après erreur de publication et publication complète d’un binôme pour chacune des sept épreuves, finale publique, égalités, exclusion des binômes incomplets et reprise après erreur de publication des titres, publication groupée des binômes actifs, contrôle d’erreur partielle, migration V6.12 après révélation de la première épreuve, conformité exacte des 13 questions et blocage d’une ancienne deuxième épreuve déjà lancée, migration après E2, conformité des trois nouveaux dilemmes, validation du suivi avant lancement et protection contre une E3 déjà lancée et relance d’une E3 sous V6.14 avec affichage A/B, ancienne réponse préservée et anciens menus fonctionnels.
- Vérification syntaxique Node.js des modules.
- Les tests simulent Discord et PostgreSQL. Ni le vrai serveur Discord ni Neon ni ecloudserv n'ont été modifiés ou testés en production. Les cartes et la banque de questions sont identiques à V6.8.
