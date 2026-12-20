# La Maîtresse du Jeu — correctif définitif V6.17

## Installation, sans reset

**Depuis V6.15 : installer AVANT de lancer l'épreuve 5.** Depuis V6.16 : installer avant de lancer l'épreuve 6. Les réponses et résultats des épreuves déjà compatibles sont conservés. Une épreuve modifiée déjà lancée sous une ancienne banque bloque la migration pour éviter tout changement rétroactif des résultats. Ne jamais annuler ni réinitialiser une saison pour contourner ce blocage.

1. Faire une sauvegarde de la base PostgreSQL/Neon et conserver l'ancien commit GitHub.
2. Sur GitHub, remplacer les **trois fichiers tentation.js, tentation-core.js et tentation-questions.json**, à la racine du dépôt. Les deux fichiers cartes.js et legendes-core.js de l'archive sont inchangés depuis V6.15 : inutile de les remettre si déjà installés. Ne pas toucher à bot.js, package.json, aux images, au catalogue ou aux autres modules.
3. Enregistrer le commit puis redémarrer une seule instance du bot sur ecloudserv. Les commandes Discord sont réenregistrées au démarrage.
4. Vérifier `/tentation statut question:82` : « Les mots du cœur — Question 82/82 », non lancée. Vérifier `/tentation statut` et `/tentation classement` pour retrouver les réponses et le cumul antérieurs.
5. Terminer l'épreuve en cours comme d'habitude, sans la relancer ni la réinitialiser. Après sa révélation, `/tentation suivant` envoie l'épreuve suivante.

La nouvelle révision interne 617 migre automatiquement depuis 614 (V6.14/V6.15, épreuves 1 à 4), 616 (V6.16, épreuves 1 à 5), 613 (V6.13 avant E3), 64 (version antérieure compatible avant E2). Les anciennes réponses, identifiants de question, scores, clôtures, publications, binômes et sanctions antérieures restent intacts dans les phases compatibles. Une migration en écriture est irréversible sans restauration adaptée de la sauvegarde : ne pas revenir à une ancienne banque après une migration réussie. Aucun SQL manuel, aucune nouvelle table ni variable d'environnement.

## Banque validée, classement sur 75

| Épreuve | Questions globales | Nombre | Points max. |
| --- | --- | ---: | ---: |
| 1 — La vérité qui dérange | Q1–Q12 | 12 | 10 |
| 2 — Fidélité ou infidélité ? | Q13–Q25 | 13 | 10 |
| 3 — Le choix impossible | Q26–Q38 | 13 | 10 |
| 4 — Le classement de la discorde | Q39–Q49 | 11 | 10 |
| 5 — Le miroir des défauts | Q50–Q57 | 8 | 10 |
| 6 — La jalousie a ses limites | Q58–Q68 | 11 | 10 |
| 7 — Le procès du couple | Q69–Q81 | 13 | 10 |
| 8 — Les mots du cœur | Q82 | 1 défi, 2 phases | 5 |
| Total | | 82 | 75 |

Les épreuves 1 à 4 restent mot pour mot identiques à V6.15. E5 : conservation des cinq premières et ajout de la plus grande peur en amour, du comportement lors d'une dispute et du tempérament dans l'intimité. E6 : ajout de la photo jugée trop sexy publiée sur les réseaux sociaux et de la sortie en soirée sans son partenaire ; aucune reformulation des neuf situations initiales. E7 : ajout du passé amoureux, du besoin de solitude et du plaisir en solitaire ; **pas** de situation « Le câlin aux intentions cachées ». Les formulations et choix complets figurent dans tentation-questions.json.

Les notes des sept premières épreuves, sur 10 chacune, ne sont pas recalculées sur une autre échelle. La huitième offre 5 points supplémentaires. Les sanctions restent applicables dans la limite de la note maximale de chaque épreuve (5 pour E8). Le classement final est affiché du dernier au premier sur 75, avec deux décimales, puis les titres Couple Indestructible et Couple à Problèmes. Les notes brutes, sanctions et leurs motifs ne sont pas affichés explicitement au public.

### Présentation en MP

- Épreuves 1, 2, 3 et 4 : fonctionnement précédent, questions en lots, toutes envoyées après le lancement.
- Épreuve 5 : 8 MP par personne et par binôme, chacun avec une question sur soi et sur l'autre et ses deux menus « Sur moi » et « Sur mon partenaire ».
- Épreuve 6 : 11 MP par personne et par binôme, chacun avec une situation, l'échelle de jalousie de 0 à 10 et son menu.
- Épreuve 7 : 13 MP par personne et par binôme, chacun avec une situation et son menu (A a tort, B a tort, les deux ont tort, aucun des deux n'a tort).
- Tous les MP de l'épreuve sont envoyés successivement automatiquement dès le lancement, sans attendre la réponse à une question. Discord peut limiter le débit d'envoi.
- `/tentation repondre` donne les mêmes interfaces en privé depuis le serveur si les MP sont fermés. `/tentation relancer` réexpédie uniquement les questions manquantes.

## Déroulement normal d'une épreuve (1 à 7)

1. `/tentation statut` : suivi privé détaillé par binôme. `/tentation statut question:…` : détail d'une question. `/tentation relancer` : réponses manquantes.
2. `/tentation cloturer` : verrouille toutes les réponses sans annonce ; refuse si des réponses manquent. `passer_manquantes:Oui` permet de clôturer volontairement en passant les réponses manquantes.
3. `/tentation classement` : classement et notes de l'épreuve et cumul, strictement privés pour Esty.
4. `/tentation sanction numero:… points:… motif:…` si nécessaire, après vérification des faits. Les sanctions sont privées ; `epreuve:…` permet de viser une ancienne épreuve clôturée.
5. `/tentation reveler` : seules les jauges qualitatives de compatibilité sont publiées, sans notes ni classement. La commande refuse de continuer si la publication n'a pas abouti. `republier:Oui` autorise une republication volontaire.
6. `/tentation suivant` : épreuve suivante. Après l'épreuve 7, cette commande lance Les mots du cœur, pas le classement final.

Le suivi automatique en MP est désactivé par défaut et peut être réglé avec `/tentation suivi actif:Non` ou `actif:Oui`. Les épreuves et jauges ne sont jamais révélées automatiquement. Un échec MP n'efface aucune réponse.

## Épreuve 8 — Les mots du cœur : opération en deux phases

1. Après l'épreuve 7 clôturée ET révélée : `/tentation suivant`. L'annonce lance **l'écriture**. Chaque membre de chaque binôme reçoit un bouton « Écrire mon SMS », ouvrant un formulaire de 300 caractères maximum. Il peut modifier son texte jusqu'à la clôture de l'écriture. La consigne est :
   > Ton partenaire a passé une très mauvaise journée. En deux phrases maximum, écris-lui un SMS qui pourrait lui faire du bien, le rassurer et lui redonner le sourire.
2. `/tentation statut` : indique séparément l'état du SMS et du vote de chaque membre, sans dévoiler leur contenu. `/tentation relancer` renvoie les formulaires manquants. En cas de MP fermés, /tentation repondre question:82 (préciser le binôme en cas de doublon).
3. **Premier `/tentation cloturer`** : verrouille définitivement les SMS, constitue les bulletins de vote anonymes et ouvre l'étape **vote**. Refuse si des textes manquent, sauf passer_manquantes:Oui. Cette première clôture ne calcule pas les notes et ne révèle aucun résultat.
4. Chaque membre reçoit la liste des textes complets des binômes actifs, sauf **tous ses propres textes**, et un menu final numéroté. Les textes sont présentés intégralement, sur plusieurs MP si nécessaire, avec le menu à la fin. L'ordre est tiré indépendamment pour chaque bulletin et conservé en base ; une relance ou un redémarrage ne change ni les numéros ni les choix. Un vote concerne précisément un binôme ; le texte écrit pour ce binôme doit être choisi. Les bulletins ne comportent pas d'identité d'auteur ; l'utilisateur peut changer son vote jusqu'à la seconde clôture. Les menus ne dépassent pas la limite Discord de 25 options (casting de 12 binômes maximum).
5. `/tentation statut` : vérifie que tous les votes sont traités. `/tentation relancer` : renvoie les bulletins manquants. Les personnes ayant fermé leurs MP utilisent `/tentation repondre question:82` dans le serveur.
6. **Deuxième `/tentation cloturer`** : verrouille les votes, calcule les points, sans publier quoi que ce soit. Comme précédemment, passer_manquantes:Oui permet de passer les votes non reçus.
7. `/tentation classement` : note de la finale créative sur 5 et cumul sur 75, en privé. Appliquer si nécessaire une sanction privée. `/tentation reveler` : jauges qualitatives seulement. Les textes et résultats individuels ne sont pas publiés automatiquement.
8. Optionnel : `/tentation resultats numero:…` affiche les deux textes et les résultats des votes en privé lorsque les votes sont clôturés. Uniquement avec l'accord explicite des deux auteurs concernés, `/tentation resultats numero:… public:Oui` les publie. Pour tous les binômes si TOUS les auteurs concernés ont accepté, `/tentation resultats tous:Oui public:Oui`. Ni les textes choisis appartenant à des tiers ni leurs auteurs ne sont révélés. Les questions passées/incomplètes ne sont pas publiées nominativement.
9. **`/tentation finale`** publie le classement sur 75 du dernier au premier, puis les deux titres. Si une annonce échoue, relancer cette commande pour publier seulement la partie manquante. `republier:Oui` est une republication volontaire.

### Notation, anonymat et cas limites du défi

- Deux votes corrects (chacun choisit précisément le texte écrit pour son binôme) : 5 points. Un seul : 2,5 points. Aucun : 0.
- Un vote passé, manquant ou indisponible vaut 0. Si l'auteur n'a pas fourni un SMS, si son partenaire n'a pas écrit de texte, ou si moins de deux options sont disponibles, le vote est automatiquement passé : pas de victoire garantie par défaut. Un vote passé ne rend pas à lui seul un binôme inéligible au classement ; les règles de participation des sept premières épreuves sont inchangées.
- Les SMS doivent être en une ligne, avec deux phrases maximum, sans prénom, pseudo, surnom, indice personnel, lien ou mention. Le code contrôle la longueur, les groupes de ponctuation, mentions/liens usuels, caractères cachés et doublons textuels. Le contrôle des phrases est heuristique : éviter les abréviations avec des points. Il ne peut pas garantir la détection des prénoms ordinaires ni empêcher une reconnaissance du style d'écriture. La règle d'anonymat et de non-concertation reste donc essentielle.
- Les textes sont diffusés anonymement aux candidats qui votent. La consigne précise cet usage ; une publication nominative nécessite l'accord des personnes concernées. L'ordre et la liste sont figés pour garantir un vote cohérent. Un retrait de binôme le sort du classement et de la publication nominative ; des messages anonymes déjà distribués ne peuvent pas être rappelés.
- L'aperçu historique réservé à Esty sur Tropi n'est pas disponible pour E8 ; le vote reste secret jusqu'à la clôture. Les personnes ayant un accès direct à la base de données du bot restent techniquement en mesure de lire les données. Le bot n'espionne pas les MP entre joueurs ni les conversations vocales.
- Aucune note exacte n'est publiée avec les jauges. Étant donné les trois scores possibles d'E8, les joueurs peuvent en déduire une estimation ; les réponses nominatives sur consentement permettent aussi d'inférer le résultat. Les notes officielles demeurent privées jusqu'au classement final.

## Autres commandes conservées

- `/tentation couples` : numéros permanents des binômes.
- `/tentation verifier` : membres réellement absents ou erreurs techniques, sans retrait automatique.
- `/tentation retirer-binome numero:…` : retrait d'un binôme sans effacer les autres.
- `/tentation absent membre:… toutes:Oui` : passer les réponses restantes du candidat dans le binôme (préciser femme/homme si nécessaire).
- `/tentation passer` : passer sans justification.
- `/tentation resultats numero:… question:…` : consultation privée d'une question clôturée ; sans question : toutes les réponses de l'épreuve actuelle du binôme. Les publications publiques requièrent la révélation préalable, et l'accord des auteurs. Si l'épreuve est trop longue, le bot publie plusieurs messages dans l'ordre, dont éventuellement deux pour l'épreuve 7. Ne pas republier aveuglément après un envoi partiellement échoué.
- `/tentation sanction` : journal privé des sanctions ; `annuler:…` annule un retrait. Cumul limité à la note maximale de l'épreuve.
- `/parler` : Esty fait parler le bot via un formulaire ou message direct ; option salon pour changer de destination et mentions:Oui si besoin. Mentions désactivées par défaut.
- Cartes légendaires : deux créneaux par jour, 7–11 h et 19–23 h, heure de Paris ; écart minimum de 8 heures réelles. Modules, collections, données, images et autres animations inchangés.

## Vérification

44 tests locaux réussis : contenu validé, migration de V6.15/V6.16, préservation des notes et réponses, menus individuels, contrôles d'accès, sanctions, cartes et commandes existantes, écriture/validation des SMS, anonymat des bulletins, votes par binôme, reprise après MP impossible et redémarrage, blocage des modifications après clôture, scores 0/2,5/5 et finale sur 75 (y compris les titres). Les tests simulent Discord et PostgreSQL : le vrai serveur, Neon et ecloudserv n'ont pas été modifiés ni testés en production. La syntaxe Node.js des modules a été vérifiée.
