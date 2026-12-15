# Si tu souhaites conserver un bot.js plus récent

Ne remplace pas tout le projet si tu as ajouté d'autres fonctionnalités depuis la version archivée du 5 novembre 2026. Sauvegarde d'abord.

1. Copier `cartes.js`, `legendes-core.js`, et le dossier `cards/` complet dans le projet existant.
2. Dans le point d'entrée qui charge déjà `const cartes=require('./cartes');`, remplacer le routage de l'ancien module cartes par :

```js
if (cartes.handles(i)) return await cartes.handle(i);
```

3. Conserver l'appel `await cartes.init(database.pool,client);` avant `client.login(...)`. Il utilise le Pool PostgreSQL existant. Ne pas démarrer un deuxième client.
4. Dans le callback `ClientReady`, appeler `cartes.start();` une seule fois après la connexion. Conserver tous les autres minuteurs.
5. Conserver l'enregistrement de `...cartes.commands` dans la liste des commandes du serveur, et les commandes de Champions et des autres modules à conserver. Ne pas conserver les anciennes commandes de cartes en double.
6. Le nouveau module ne dépend que de discord.js 14, Node 22 et du Pool PostgreSQL existant. Tu peux conserver sharp si d'autres fonctionnalités l'utilisent. Si le script `check` mentionne les anciens fichiers `cartes-render.js` ou `cartes-utils.js`, adapte-le si tu les retires. Les anciens tests spécifiques au système de boosters ne sont plus pertinents.

Le bot.js livré dans l'archive montre cette intégration. Les anciennes tables de collection ne sont pas supprimées. Les nouveaux IDs de carte commencent à 1 et sont indépendants des anciens IDs.

## Retirer Brawlhalla d’une installation existante

Retirer `require('./brawl')`, le routage `/brawl`, et `await brawl.init()` du fichier de démarrage. Retirer également `require('./brawl').command` de la liste des commandes (dans `commands.js` pour ce bot), toute mention de `brawl.js` dans le script `check`, puis supprimer `brawl.js`, `tests/brawl.test.js` et `INSTALLATION_BRAWLHALLA.md` s’ils existent. La synchronisation des commandes du serveur au redémarrage retire `/brawl`. Les données historiques de ce jeu ne sont pas effacées. Conserver intégralement Champions et sa banque de questions.
