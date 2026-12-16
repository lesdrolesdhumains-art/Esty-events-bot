# La Tentation des Drôles d'Humains — mise à jour ciblée V6.1

Base : V5 Champions + Drôles de Légendes du 15 décembre, avec le correctif cartes(1).js. Aucun fichier de cartes n'est inclus dans cette mise à jour. Le projet en ligne doit déjà contenir les fichiers V5 et le correctif du 15 décembre. Si le bot.js ou le package.json en ligne a changé depuis, comparer avant remplacement.

## Installation GitHub / ecloudserv

1. Sauvegarder le dépôt actuel (ou noter le commit précédent). Ne pas déployer pendant une partie de Champions.
2. Décompresser l'archive dans Fichiers sur iPhone.
3. GitHub > dépôt privé de La Maîtresse du Jeu > Add file > Upload files.
4. À la racine du dépôt, remplacer bot.js et package.json et ajouter tentation.js, tentation-core.js, tentation-questions.json. Ne pas effacer d'autres fichiers. Ce guide n'est pas nécessaire au fonctionnement.
5. Conserver cartes.js, legendes-core.js, cards/ (ou PNG à la racine selon le correctif), commands.js, index.js, champion-db.js, champion-core.js et banque.js. Conserver les variables ecloudserv, notamment DATABASE_URL, DISCORD_TOKEN, GUILD_ID, OWNER_ID et MAIN_FILE=bot.js. Ne jamais publier les secrets.
6. Commit changes, puis redéployer/redémarrer le service ecloudserv si nécessaire. Vérifier les logs et tester /cartes, /cartes-admin statut et /tentation ouvrir. Une table PostgreSQL distincte ldh_tentation_state est créée au démarrage sans effacer les cartes.

## Inscriptions

- /tentation ouvrir salon:#animation femmes:@Femme hommes:@Homme (choisir les vrais rôles dans les menus Discord). Pas d'identifiants à copier.
- Le bot publie une annonce avec le bouton « Femmes : choisir mon binôme ». Une femme choisit un homme du serveur. Aucun casting masculin préalable ni acceptation du binôme. Le bot vérifie les rôles : une femme choisit un seul homme ; un même homme peut être choisi par plusieurs femmes. Le bot refuse les bots et les personnes ayant quitté la saison. Maximum proposé : 12 couples.
- Alternative : /tentation inscrire partenaire:@membre. Le partenaire reçoit un MP d'information si possible. Le jeu est réservé aux majeurs ; les réponses données sont destinées à être publiées dans le salon. /tentation retirer permet à chacun de ne pas participer ou de quitter définitivement la saison.
- /tentation couples : liste des binômes actifs.
- /tentation admin membre:@membre autorise:Oui : ajouter un coanimateur.

## Animation

- /tentation lancer : ferme le casting et envoie la première question. Deux couples minimum.
- Le bot envoie les 63 questions une par une en MP, une réponse distincte par binôme (le nom du binôme est indiqué dans chaque message). Réponses privées via boutons, menus et formulaires ; si les MP sont fermés, /tentation repondre donne une interface privée dans le serveur. Si plusieurs binômes, préciser femme:@membre ou répondre au premier binôme en attente. /tentation passer femme:@membre permet de passer pour un binôme particulier.
- /tentation statut : réponses manquantes ; /tentation relancer : renvoyer les questions ; /tentation absent membre:@membre femme:@membre : passer pour une personne absente, préciser la femme du binôme si nécessaire.
- /tentation reveler : verrouiller les réponses et publier les résultats ; /tentation auto active:Oui : révéler automatiquement dès que toutes les réponses sont enregistrées. /tentation suivant : envoyer la question suivante.
- Pour l'épreuve 5, /tentation noter membre:@femme_du_binome points:0, 0,5 ou 1 après révélation : évaluer la concordance des deux réponses croisées. Une question passée n'est pas publiée et ne compte pas au barème.
- /tentation pause et /tentation reprise : gérer les interruptions. Les données sont sauvegardées dans PostgreSQL. /tentation classement : classement privé de la production.
- /tentation finale : annonce le classement et les deux titres (plus haut et plus bas scores). Les ex æquo partagent le titre ; en égalité générale, pas de titre à problèmes. Pas de création automatique de rôles Discord de récompense dans cette version.
- /tentation annuler : annule la saison sans toucher aux cartes ni aux Champions.

## Barème proposé

7 épreuves sur 10, total sur 70. Questions passées exclues de la moyenne ; au moins la moitié des questions de chaque épreuve doivent être évaluables pour figurer au classement. Les votes du public au procès sont consultatifs. L'animateur lance les questions et peut choisir les révélations automatiques ; pas de minuteur d'avancement automatique. Les titres sont ludiques et ne mesurent pas la santé d'un couple.

## Vérification

Syntaxe Node et 24 tests locaux réussis sur une copie de la V5 avec le correctif cartes du 15 décembre ; démarrage vérifié avec Discord et PostgreSQL simulés. Installer avant de lancer une saison ; si V6 est déjà installée, remplacer uniquement tentation.js et tentation-core.js. Les anciens scores (avant V6.1) restent lisibles. Le dépôt GitHub et le service ecloudserv en production n'ont pas été modifiés ni testés à distance. Les permissions du bot, les MP et le déploiement réel restent à vérifier.
