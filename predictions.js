'use strict';
// Mini-animation autonome : aucun accès à la base de données des jeux.
const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { randomInt } = require('node:crypto');

const PREDICTIONS = Object.freeze([
  "En 2027, tu trouveras enfin le couvercle de la boîte en plastique que tu conserves depuis 2016.",
  "En 2027, tu diras « je passe vite fait au magasin » et tu ressortiras avec 12 choses dont tu n'avais absolument pas besoin.",
  "Une personne mystérieuse t'apportera beaucoup de bonheur en 2027. Elle s'appellera probablement « livreur de colis ».",
  "En 2027, tu deviendras riche en souvenirs. Pour le compte bancaire, les étoiles préfèrent ne pas se prononcer.",
  "En 2027, tu gagneras une bataille décisive : trouver une place de parking du premier coup.",
  "En 2027, tu vas enfin prendre de bonnes résolutions. Tu les oublieras avec une efficacité remarquable dès le 3 janvier.",
  "En 2027, une grande révélation t'attend : tu découvriras que le « petit morceau » de gâteau était en réalité une deuxième part.",
  "En 2027, tu seras appelé à de grandes responsabilités : choisir ce qu'on mange ce soir, environ 365 fois.",
  "Une grande aventure t'attend en 2027 : tu entreras dans une pièce et tu te souviendras immédiatement de ce que tu venais y chercher.",
  "En 2027, ton talent caché sera enfin reconnu : réussir à ouvrir un paquet de biscuits sans partager.",
  "En février, tu vivras une rencontre qui changera ta vie : tu croiseras le livreur exactement au moment où tu voulais sortir de chez toi.",
  "Tu mettras du linge propre sur une chaise. En décembre, ta chaise sera officiellement classée comme montagne.",
  "En 2027, tu feras un grand voyage : du canapé au frigo, avec retour par le placard à gâteaux.",
  "Tu découvriras l'emplacement exact d'un objet perdu depuis six mois. Malheureusement, ce sera le lendemain de l'achat de son remplaçant.",
  "Une chaussette disparaîtra dans ta machine à laver. Elle reviendra avec un faux passeport et une nouvelle famille.",
  "Tu vas changer les draps de ton lit. Le drap-housse te mettra au tapis au deuxième round.",
  "Les astres prédisent que tu découvriras un billet oublié dans une poche. Tu te remercieras pour ce geste de générosité envers toi-même.",
  "Tu achèteras une boîte pour ranger les trucs qui traînent. Elle deviendra un nouveau truc qui traîne.",
  "Un jour, tu rangeras si bien un objet que même la police judiciaire ne pourra plus le retrouver.",
  "En septembre, tu prendras une décision historique : jeter enfin le carton d'un appareil qui ne fonctionne plus depuis des années.",
  "Tu vas ouvrir ton réfrigérateur sept fois dans la même soirée, dans l'espoir qu'un dessert y soit apparu entre-temps.",
  "En 2027, un proche te dira « je ne veux pas de dessert ». Tu comprendras que ta part est en danger.",
  "Tu découvriras que certaines recettes de « dix minutes » nécessitent quarante-cinq minutes de vaisselle et un appel à ta mère.",
  "Le micro-ondes fera passer un plat de congelé à lave en fusion, tout en gardant mystérieusement le milieu froid.",
  "Tu tenteras d'ouvrir discrètement un paquet de chips. Dans trois communes aux alentours, des gens se retourneront.",
  "Une frite tombera de ton assiette. Tu envisageras sérieusement de faire intervenir les secours.",
  "Tu laisseras infuser un thé trois minutes. Deux heures plus tard, il aura adopté la température ambiante et perdu tout espoir.",
  "Quelqu'un prendra le dernier morceau de fromage que tu convoitais. Une rancune totalement disproportionnée naîtra ce jour-là.",
  "Tu annonceras que tu n'as pas faim. Les étoiles te voient quand même accepter l'ensemble des accompagnements.",
  "Un avion de reconnaissance pourra repérer une tache de sauce sur ton vêtement blanc dans les cinq minutes suivant ton premier repas.",
  "Un grand amour se profilera à l'horizon. Il s'agira d'un oreiller qui reste frais des deux côtés.",
  "Tu attendras un message passionné. Ton cœur s'emballera devant la notification « Votre colis a été expédié ».",
  "Tu vas être pris en flagrant délit de sourire à ton téléphone. C'était un remboursement, pas un amoureux.",
  "Tu recevras une déclaration qui te procurera des papillons dans le ventre : « Ne cuisine pas ce soir, j'apporte des pizzas. »",
  "Une très belle personne te fera de l'œil. Après vérification, tu seras devant une vitrine et ce sera ton reflet.",
  "Un amour du passé reviendra te hanter. Il portera le doux nom de « ma série préférée que je n'avais jamais terminée ».",
  "Tu entendras le compliment le plus romantique de l'année : « Je t'ai laissé ma place sur le canapé. »",
  "Cupidon te réserve une grande surprise. Il a fait une formation à distance, alors les résultats restent à confirmer.",
  "Tu rencontreras quelqu'un avec qui tu auras énormément de points communs, notamment une envie irrépressible d'annuler les plans de dimanche.",
  "Tu vas passer une nuit inoubliable avec ton grand amour. Ta couette te remercie pour ta fidélité.",
  "Une rentrée d'argent spectaculaire t'attend. Elle restera sur ton compte pendant environ onze minutes.",
  "En 2027, tu commenceras à économiser sérieusement. Ton panier de courses n'a malheureusement pas été informé du projet.",
  "Tu auras une promotion exceptionnelle cette année : du statut de client occasionnel à celui de client que la caissière reconnaît.",
  "Tu achèteras une chose à moitié prix et trouveras le moyen de dépenser l'autre moitié dans un deuxième magasin.",
  "Ton compte bancaire et toi aurez de longues conversations. Il fera la gueule, tu feras semblant de ne pas comprendre pourquoi.",
  "Tu gagneras enfin quelque chose à un jeu-concours. Ce sera un bon de réduction sur ton prochain achat.",
  "Les étoiles voient une résidence secondaire dans ton avenir : le service des objets trouvés.",
  "Tu réaliseras un investissement qui rapportera énormément. Du confort, pas de l'argent. Ce sera un plaid.",
  "Tu réussiras à sortir de chez toi sans rien acheter. La journée sera déclarée fériée à titre exceptionnel.",
  "Tu comprendras pourquoi les adultes disaient « on a déjà ça à la maison ». Leur prophétie concernait ton placard à produits ménagers.",
  "Tu répondras « toi aussi » à quelqu'un qui te souhaitera bon appétit. Ton cerveau conservera le dossier pendant trente ans.",
  "Tu feras un grand signe à quelqu'un dans la rue avant de comprendre qu'il saluait la personne derrière toi.",
  "Un jour, tu raconteras une blague et oublieras la chute. Le silence qui suivra sera ta meilleure blague.",
  "Tu croiseras quelqu'un dont tu connais parfaitement le visage et absolument plus le prénom. Les astres prédisent un chaleureux « Salut, ça va ? ».",
  "Tu auras un fou rire dans un endroit où il est formellement déconseillé de rire. Ton entourage essaiera de t'aider en te faisant rire encore plus.",
  "Tu vas dire au revoir à quelqu'un, prendre le même chemin que lui et devoir inventer une deuxième fin de conversation.",
  "Une porte marquée « tirer » va te tenir tête malgré trois poussées déterminées.",
  "Tu te prendras les pieds dans un tapis et feras semblant d'avoir volontairement inventé une nouvelle danse.",
  "Tu feras un compliment à une personne qui ne t'avait pas entendu. Répéter le compliment le rendra trois fois plus bizarre.",
  "Tu vas faire semblant de comprendre une anecdote. Au premier « tu vois ce que je veux dire ? », ton âme quittera discrètement la conversation.",
  "Tu obtiendras le titre prestigieux de personne qui sait faire marcher l'imprimante. Tes collègues te chercheront jusqu'à la retraite.",
  "On t'annoncera une réunion de dix minutes. Tu pourras suivre l'intégralité des quatre saisons par la fenêtre.",
  "Au travail, quelqu'un te demandera un service « toutes petites deux minutes ». Un archéologue retrouvera encore les traces du service en 3027.",
  "Tu feras une chose particulièrement brillante un lundi matin : te souvenir du code de la porte avant le troisième essai.",
  "Tu prendras un café pour avoir de l'énergie. Ton café t'aidera surtout à avoir l'énergie nécessaire pour te faire un deuxième café.",
  "Ton réveil sonnera un matin de semaine et tu découvriras avec bonheur que tu avais posé ta journée. Tu te rendormiras avec un enthousiasme olympique.",
  "Tu deviendras la personne la plus recherchée de ton lieu de travail. Tu auras tout simplement emprunté le seul stylo qui fonctionne.",
  "Tu vas découvrir que ton si beau mug de bureau a plus vu de vacances que toi : plusieurs jours passés dans le bac de vaisselle.",
  "Tu arriveras à l'heure à un rendez-vous. La personne que tu attends annonçait cinq minutes de retard il y a vingt-cinq minutes.",
  "Tu seras félicité pour ton sens de l'initiative : tu auras repéré un vendredi férié avant tout le monde.",
  "Le jour où tu laveras ta voiture, un pigeon décidera de rénover la carrosserie avec sa propre signature.",
  "Une place de parking se libérera juste devant toi. Tu passeras le reste de la journée à raconter ce miracle à des gens qui n'avaient rien demandé.",
  "Tu suivras une déviation si longue que ton GPS demandera lui-même un congé payé.",
  "Tu partageras un trajet avec une personne qui passera le voyage à te dire « Attention ! » alors que tu es à l'arrêt.",
  "Une journée magnifique s'annonce : celle où tu trouveras enfin les clés que tu cherchais, dans ta propre main.",
  "Tu vas chercher ta voiture sur un parking. Elle te regardera passer devant elle deux fois sans rien dire.",
  "Un parapluie retournera sa veste au premier coup de vent. Tu ne pourras même pas lui en vouloir : il fait ça chaque année.",
  "Tu sortiras en te disant que tu n'as pas besoin de veste. La météo fera de ton optimisme une affaire personnelle.",
  "Un bus arrivera dès que tu auras fini de marcher jusqu'à l'arrêt suivant. Il te connaît un peu trop bien.",
  "Tu passeras par la caisse la plus courte. Les deux personnes devant toi déclencheront pourtant un congrès international des cartes de fidélité.",
  "Un jour, tu diras « je m'allonge cinq minutes ». Sur le calendrier, on changera de mois.",
  "Tu vas remettre ton réveil à plus tard avec une précision mathématique exceptionnelle : neuf minutes de négociation toutes les neuf minutes.",
  "Tu oublieras une casserole sur le feu le temps d'aller chercher quelque chose. Tu reviendras juste assez vite pour assister à un spectacle de mousse.",
  "Tu chercheras tes lunettes partout. Elles auront une vue panoramique du drame depuis le sommet de ton crâne.",
  "Tu vas déclarer « cette année, j'arrête de tout remettre à demain ». L'application de cette résolution est prévue pour demain.",
  "Tu feras une liste de choses à faire et tu ajouteras une chose déjà faite, juste pour avoir le plaisir de la barrer.",
  "Tu entreras chez toi avec quinze sacs de courses d'un coup. Un deuxième trajet serait une atteinte à ta dignité.",
  "Tu réaliseras une prouesse sportive : rattraper une télécommande qui glisse du canapé sans avoir à te lever.",
  "Tu te réveilleras avant ton alarme, uniquement pour profiter des quatre minutes de bonheur qui te séparent de la sonnerie.",
  "Tu mettras une tenue magnifique pour sortir de chez toi. Une petite averse viendra y apporter sa touche artistique.",
  "Tu monteras un meuble en suivant scrupuleusement la notice. Il te restera deux vis et une sérieuse remise en question de l'ingénierie moderne.",
  "En juin, une caisse automatique t'accusera d'avoir déposé un article inattendu. Tu ne t'étais jamais senti aussi mystérieux.",
  "Un pigeon te regardera avec insistance. Tu ne sauras jamais ce qu'il sait sur toi, mais il le sait.",
  "Une mouche entrera par la fenêtre ouverte. Malgré trois portes et huit fenêtres, elle choisira de vivre définitivement avec toi.",
  "Le jour où tu penseras avoir nettoyé toute ta maison, une miette fera son apparition dans une pièce où tu n'as jamais mangé.",
  "Tu vas gagner une bataille contre un sac plastique récalcitrant au supermarché. Cela ne t'aura pris que le temps de faire pousser les légumes.",
  "Ton talent pour attraper un objet qui tombe sera révélé au monde le jour où tu en feras tomber trois autres pour le rattraper.",
  "Tu découvriras qu'une lampe cesse mystérieusement de scintiller dès l'arrivée de la personne venue la réparer.",
  "Tu ouvriras une bouteille d'eau gazeuse et elle t'offrira gratuitement une douche de bienvenue.",
  "Les étoiles te promettent une année extraordinaire. Elles précisent que « extraordinaire » n'est pas forcément synonyme de « reposante »."
]);

const command = new SlashCommandBuilder()
  .setName('prédictions')
  .setDescription('Découvre une prédiction 2027 totalement improbable de La Maîtresse du Jeu')
  .setDMPermission(false);
const COOLDOWN_MS = 15_000;
const pools = new Map();
const cooldowns = new Map();

function handles(i) {
  return Boolean(i.isChatInputCommand?.() && i.commandName === 'prédictions');
}

// Un cycle complet de 100 messages différents par serveur avant de remélanger.
function draw(guildId) {
  let pool = pools.get(guildId);
  if (!pool || pool.length === 0) {
    pool = [...PREDICTIONS];
    pools.set(guildId, pool);
  }
  const index = randomInt(pool.length);
  const item = pool[index];
  pool[index] = pool[pool.length - 1];
  pool.pop();
  return item;
}

async function handle(i) {
  if (!handles(i) || !i.guildId || i.guildId !== process.env.GUILD_ID) return;
  const now = Date.now();
  const key = i.guildId + ':' + i.user.id;
  for (const [k, until] of cooldowns) {
    if (until <= now) cooldowns.delete(k);
  }
  const remaining = (cooldowns.get(key) || 0) - now;
  const allowedMentions = { parse: [], repliedUser: false };
  if (remaining > 0) {
    return i.reply({
      content: '🔮 La boule de cristal surchauffe ! Reviens dans ' + Math.ceil(remaining / 1000) + ' s.',
      flags: MessageFlags.Ephemeral,
      allowedMentions
    });
  }
  cooldowns.set(key, now + COOLDOWN_MS);
  try {
    await i.reply({
      content: '🔮 Prédiction pour <@' + i.user.id + '>',
      embeds: [{
        title: '✨ Ton destin en 2027',
        description: draw(i.guildId),
        color: 0x9b59b6,
        footer: { text: 'La Maîtresse du Jeu • Fiabilité : 0 % • Second degré : 100 %' }
      }],
      allowedMentions
    });
  } catch (error) {
    cooldowns.delete(key);
    throw error;
  }
}

module.exports = { command, handles, handle, draw, PREDICTIONS };
