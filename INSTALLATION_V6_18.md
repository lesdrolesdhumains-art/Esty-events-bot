# LDH — Correctif V6.18 (à partir de V6.17)

Remplacer uniquement tentation.js dans GitHub, sauvegarder la base par précaution, puis redémarrer le bot sur ecloudserv. La banque de questions et la révision interne 617 ne changent pas : installation possible au milieu de l'épreuve 8, y compris si des SMS et des votes sont déjà enregistrés. Ne pas réinitialiser, ne pas relancer l'épreuve.

## Aperçu

/tentation apercu (ou /tentation apercu question:82)

Uniquement le propriétaire et uniquement son binôme avec Tropi. Affiche le SMS rédigé par Tropi pour ce binôme, lorsqu'il existe. Si la phase des votes est ouverte, affiche aussi le numéro du texte dans le bulletin propre au propriétaire. Ne permet pas de lire les textes des autres binômes ni d'écrire/modifier un vote. Les SMS/numéros peuvent changer pendant l'écriture mais la liste reste verrouillée après la première clôture.

Cette exception retire l'anonymat du SMS vis-à-vis du propriétaire et crée un avantage sur les autres participants : il est recommandé d'en informer le casting et de ne pas utiliser l'aperçu pour influencer un vote comptabilisé. Les résultats restent inchangés et les autres règles de publication s'appliquent.

44 tests locaux réussis (Discord et base simulés), notamment lecture seule, autorisations, absence/lancement du SMS, numéro réel du bulletin et conservation des réponses. Le serveur réel n'a pas été modifié.
