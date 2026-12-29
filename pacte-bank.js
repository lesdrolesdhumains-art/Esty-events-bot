'use strict';
const missionText=[
'Réunis trois membres du staff dans le même vocal simultanément. Envoie une capture ou fais valider la présence par Esty.',
'Convaincs un joueur volontaire de rester muet en vocal une minute pour le jeu. Aucun timeout ni sanction réelle.',
'Fais dire « Je te fais confiance » à trois joueurs différents.',
'Réunis six membres volontaires dans un vocal.',
'Obtiens cinq réactions cœur sur un message dans un salon approprié.',
'Convaincs un membre volontaire de chanter quelques secondes en vocal.',
'Fais raconter une blague à un modérateur.',
'Fais inventer un surnom drôle et bienveillant pour toi.',
'Fais dire « Esty est la meilleure » à deux membres.',
'Convaincs trois membres de répondre à un sondage ludique.',
'Fais organiser un mini-jeu à un autre membre.',
'Convaincs un joueur de défendre ton innocence dans le jeu.',
'Obtiens trois compliments sur une contribution au serveur.',
'Fais prononcer « chandelier » à quatre personnes différentes.',
'Propose à un membre volontaire de porter un avatar thématique pendant une heure.',
'Invite un membre qui vient rarement en vocal à rejoindre un vocal, s’il en a envie.',
'Obtiens une déclaration d’amitié amicale et volontaire.',
'Fais rire trois membres en vocal avec une blague.',
'Convaincs deux joueurs de former une alliance de jeu avec toi.',
'Obtiens une photo d’animal partagée volontairement dans le salon prévu.',
'Fais choisir trois membres entre chocolat et vanille.',
'Fais placer le mot « fantôme » dans trois messages différents.',
'Fais créer un emoji textuel inventé à un membre.',
'Fais deviner un objet en trois indices à deux membres.',
'Fais raconter une anecdote amusante et non personnelle à un membre.',
'Convaincs quatre membres de donner un nom à une pièce imaginaire du manoir.',
'Obtiens trois hypothèses fictives sur l’origine du manoir.',
'Fais inventer une devise au camp des invités sans révéler les rôles.',
'Fais proposer trois noms de fantômes.',
'Fais inventer une énigme à un autre joueur.',
'Obtiens deux réponses différentes à une devinette.',
'Collecte trois idées de décoration du manoir.',
'Fais choisir une couleur de masque à cinq joueurs.',
'Fais voter quatre membres pour un animal mascotte imaginaire.',
'Obtiens trois suggestions de titre pour la gazette.',
'Fais inventer une rumeur entièrement fictive sur le manoir.',
'Fais créer une phrase contenant « lanterne », « plume » et « porte ».',
'Fais deviner un film sans citer son titre à un volontaire.',
'Fais choisir trois membres entre montagne et plage.',
'Fais inventer un mot de passe imaginaire à cinq lettres.',
'Propose un défi d’emoji et obtiens trois participations.',
'Fais écrire une phrase de six mots sur le manoir à deux joueurs.',
'Fais trouver trois rimes avec « ombre » ou « nuit ».',
'Réunis trois membres pour un mini-quiz de cinq questions.',
'Convaincs deux personnes de te confier une fausse relique imaginaire.',
'Fais inventer un menu de banquet fictif à trois personnes.',
'Obtiens deux descriptions d’un portrait imaginaire.',
'Fais proposer trois idées de pouvoirs amusants.',
'Fais écrire une mini-histoire collaborative de quatre phrases.',
'Fais créer un rébus à un volontaire.',
"Fais inventer trois noms d'auberge pour les voyageurs du manoir.",
"Demande à trois personnes de choisir leur saison préférée et de justifier leur choix.",
"Fais deviner un objet imaginaire avec uniquement trois emojis.",
"Convaincs un joueur de réaliser un mini-quiz de culture générale avec toi.",
"Fais inventer un titre de livre mystérieux à deux membres.",
"Propose un mot et obtiens cinq synonymes différents dans le salon du jeu.",
"Fais choisir une chanson par trois personnes, sans partager de paroles.",
"Fais imaginer une potion magique et ses ingrédients fictifs à un joueur.",
"Fais trouver un prénom original pour le fantôme du vestibule.",
"Obtiens trois interprétations amusantes d’un même emoji.",
"Fais proposer un slogan pour la prochaine soirée du manoir.",
"Demande à deux membres de choisir leur pièce préférée du manoir.",
"Fais participer trois personnes à une devinette de ton choix.",
"Fais créer à un joueur un blason imaginaire à décrire avec des mots.",
"Convaincs trois volontaires de participer à un mini-tournoi de pierre-papier-ciseaux.",
"Fais choisir trois joueurs entre invisibilité et téléportation.",
"Fais inventer deux traditions imaginaires du manoir.",
"Fais donner deux noms de personnages fictifs commençant par M.",
"Fais écrire une phrase sans employer la lettre E, à un volontaire.",
"Fais proposer trois nouvelles règles amusantes pour un jeu fictif.",
"Fais inventer un mot-valise sur le thème du manoir.",
"Fais choisir le nom d’un chat fantôme à quatre membres.",
"Propose un défi dessin simple et obtiens deux participations volontaires.",
"Fais raconter la fin d’une histoire inventée à un autre joueur.",
"Réunis trois personnes pour choisir une mascotte imaginaire.",
"Fais inventer un mot de passe de quatre emojis à trois joueurs.",
"Demande à trois membres de nommer un objet qu’ils emporteraient dans un manoir.",
"Fais répondre deux joueurs à une énigme de logique courte.",
"Fais inventer trois noms de salons Discord absurdes mais bienveillants.",
"Fais choisir à un joueur une devise en exactement cinq mots.",
"Fais trouver quatre objets fictifs commençant par la même lettre.",
"Demande à trois membres de nommer un super-pouvoir inutile.",
"Fais créer une fausse annonce météo pour le manoir par un volontaire.",
"Fais choisir deux membres entre thé, café et chocolat chaud.",
"Fais inventer une superstition du manoir à un joueur.",
"Obtiens trois réponses dans un sondage sur un animal fantastique.",
"Fais raconter une devinette à deux personnes différentes.",
"Fais choisir un nom de mission secrète à trois volontaires.",
"Fais inventer une recette de gâteau fictif avec trois ingrédients farfelus.",
"Demande à trois personnes d’imaginer le contenu d’un coffre vide.",
"Fais créer un titre de journal imaginaire à un autre joueur.",
"Fais proposer quatre mots commençant par O, sans répéter les réponses.",
"Fais choisir une tenue de bal fictive à deux membres.",
"Propose une histoire en emojis et fais-la décoder à un joueur.",
"Fais inventer trois excuses fictives pour un fantôme arrivé en retard.",
"Fais proposer un code secret de six symboles à un joueur.",
"Demande à deux volontaires de décrire un lieu inventé du manoir.",
"Fais proposer trois noms de statues mystérieuses.",
"Fais créer un petit défi de logique à deux personnes.",
"Fais inventer une formule magique bienveillante par trois joueurs."
];
const missions=missionText.map((text,i)=>({id:i+1,text}));
const rawChallenges=[
 {
  "title": "La serrure du vestibule",
  "questions": [
   [
    "Le premier chiffre vaut 2×3, le suivant vaut le premier moins 4, le dernier est la somme des deux. Quel code ?",
    "628"
   ],
   [
    "Quel nombre suit 3, 6, 12, 24 ?",
    "48"
   ],
   [
    "Le code contient 3 chiffres. Leur somme vaut 12 : le premier est 4, le second 5. Donne le code.",
    "453"
   ],
   [
    "Un verrou doit afficher le double de 37. Quel nombre ?",
    "74"
   ]
  ]
 },
 {
  "title": "Les masques du mensonge",
  "questions": [
   [
    "Un seul énoncé est faux : A. Un triangle a trois côtés ; B. Une heure dure 60 min ; C. Un octogone a six côtés. Lequel ?",
    "c"
   ],
   [
    "A. 7×8 = 56 ; B. 9×6 = 56 ; C. 5×11 = 55. Lequel est faux ?",
    "b"
   ],
   [
    "A. Un kilomètre vaut 1000 mètres ; B. Une minute vaut 100 secondes ; C. Une douzaine vaut 12. Lequel est faux ?",
    "b"
   ],
   [
    "A. Un carré a quatre côtés ; B. Un cube a six faces ; C. Un litre vaut 100 ml. Lequel est faux ?",
    "c"
   ]
  ]
 },
 {
  "title": "Le prix de la confiance",
  "type": "trust",
  "questions": [
   [
    "Un passage étroit : choisissez COLLECTIF ou INDIVIDUEL."
   ],
   [
    "Une porte s'ouvre : choisissez COLLECTIF ou INDIVIDUEL."
   ],
   [
    "Une énigme partagée : choisissez COLLECTIF ou INDIVIDUEL."
   ],
   [
    "Le dernier sceau : choisissez COLLECTIF ou INDIVIDUEL."
   ]
  ]
 },
 {
  "title": "La mémoire du manoir",
  "type": "memory",
  "study": "Dans l’ordre : 1. clé argentée ; 2. lune bleue ; 3. verre vert ; 4. plume noire ; 5. rose rouge ; 6. livre doré ; 7. bougie blanche ; 8. masque violet.",
  "questions": [
   [
    "Quel objet occupe la quatrième position ?",
    "plume",
    [
     "plume noire"
    ]
   ],
   [
    "Quelle est la couleur du verre ?",
    "vert",
    [
     "verte"
    ]
   ],
   [
    "Quel objet arrive juste après la rose ?",
    "livre",
    [
     "livre doré"
    ]
   ],
   [
    "Quelle est la couleur du masque ?",
    "violet",
    [
     "violette"
    ]
   ]
  ]
 },
 {
  "title": "Les portraits anonymes",
  "questions": [
   [
    "Alice porte rouge, Boris vert, Célia bleu. Le portrait bleu représente qui ?",
    "celia"
   ],
   [
    "Dorian occupe la chambre Nord, Emma Sud, Farid Est. Le portrait du Sud appartient à qui ?",
    "emma"
   ],
   [
    "Gaël tient une clef, Hana une montre, Inès un livre. Qui tient la montre ?",
    "hana"
   ],
   [
    "Jules est plus grand que Kim ; Kim plus grand que Léa. Qui est le plus petit ?",
    "lea"
   ]
  ]
 },
 {
  "title": "Le labyrinthe",
  "questions": [
   [
    "A mène à B ou C. B est bloqué ; C mène à E, E à F (sortie). Quel chemin de lettres ?",
    "acef"
   ],
   [
    "G mène à H ou I. H mène à J (impasse) ; I mène à K (sortie). Quel chemin ?",
    "gik"
   ],
   [
    "M mène à N ou O. N mène à P, puis Q (sortie) ; O est bloqué. Quel chemin ?",
    "mnpq"
   ],
   [
    "R mène à S ou T. S est bloqué ; T mène à U, puis V (sortie). Quel chemin ?",
    "rtuv"
   ]
  ]
 },
 {
  "title": "Les reliques disparues",
  "questions": [
   [
    "On me tourne pour ouvrir une serrure. Quel objet suis-je ?",
    "cle",
    [
     "clé",
     "clef"
    ]
   ],
   [
    "J'éclaire grâce à une flamme protégée dans une enveloppe que l'on peut porter. Quel objet ?",
    "lanterne"
   ],
   [
    "Je laisse une trace d'encre lorsque l'on écrit, jadis fabriquée à partir d'une plume d'oiseau. Quel objet ?",
    "plume"
   ],
   [
    "Je montre le temps qui passe grâce à deux récipients et du sable. Quel objet ?",
    "sablier"
   ]
  ]
 },
 {
  "title": "Le dilemme des alliés",
  "type": "ally",
  "rounds": 3
 },
 {
  "title": "Les messages cryptés",
  "questions": [
   [
    "Chaque lettre a été décalée de +1 : PNCSF. Déchiffrez.",
    "ombre"
   ],
   [
    "Chaque lettre a été décalée de +1 : NBOPJS. Déchiffrez.",
    "manoir"
   ],
   [
    "Chaque lettre a été décalée de +1 : DBTUFM. Déchiffrez.",
    "castel"
   ],
   [
    "Chaque lettre a été décalée de +1 : N B T R V F (sans espaces). Déchiffrez.",
    "masque"
   ]
  ]
 },
 {
  "title": "L’épreuve des sacrifices",
  "type": "sacrifice",
  "rounds": 3
 },
 {
  "title": "La dernière serrure",
  "questions": [
   [
    "Complétez : 2, 6, 12, 20, 30, ...",
    "42"
   ],
   [
    "Complétez : 1, 4, 9, 16, 25, ...",
    "36"
   ],
   [
    "Complétez : 100, 91, 82, 73, ...",
    "64"
   ],
   [
    "Complétez : 5, 10, 20, 40, ...",
    "80"
   ]
  ]
 },
 {
  "title": "Le code des miroirs",
  "questions": [
   [
    "Inversez NEIDRAG.",
    "gardien"
   ],
   [
    "Inversez ERBMO.",
    "ombre"
   ],
   [
    "Inversez ERREIP.",
    "pierre"
   ],
   [
    "Inversez RIONAM.",
    "manoir"
   ]
  ]
 },
 {
  "title": "Les trois chandelles",
  "questions": [
   [
    "Trois chandelles brûlent. Vous en éteignez deux. Combien restent allumées ?",
    "1"
   ],
   [
    "Un plateau porte 8 bougies. 3 sont retirées. Combien restent sur le plateau ?",
    "5"
   ],
   [
    "Vous allumez 4 bougies et en ajoutez 3 allumées. 2 s'éteignent. Combien brûlent ?",
    "5"
   ],
   [
    "Une bougie neuve brûle 60 min. Elle brûle 23 min. Combien de minutes restantes ?",
    "37"
   ]
  ]
 },
 {
  "title": "L’horloge interdite",
  "questions": [
   [
    "Il est 21h15. Dans 2 h 50, quelle heure en HH:MM ?",
    "00:05",
    [
     "0:05",
     "00h05",
     "0h05"
    ]
   ],
   [
    "Il est 13h40. Il y a 1 h 15, quelle heure ?",
    "12:25",
    [
     "12h25"
    ]
   ],
   [
    "Il est 23h50. Quinze minutes plus tard ?",
    "00:05",
    [
     "0:05",
     "00h05",
     "0h05"
    ]
   ],
   [
    "Il est 06h30. Dans 7 h 45 ?",
    "14:15",
    [
     "14h15"
    ]
   ]
  ]
 },
 {
  "title": "Le portrait sans visage",
  "questions": [
   [
    "Trois suspects fictifs : Ada a une cape bleue et un gant ; Basile une cape rouge et une clé ; Clara une cape verte et un livre. La cape rouge est à qui ?",
    "basile"
   ],
   [
    "Le coffre est ouvert uniquement par celui qui a la clé. Parmi Ada, Basile, Clara, qui peut ouvrir ?",
    "basile"
   ],
   [
    "La personne au livre doit aller à la bibliothèque. Qui est-ce ?",
    "clara"
   ],
   [
    "La personne au gant porte un masque argenté. Le portrait masqué est celui de qui ?",
    "ada"
   ]
  ]
 }
];

const challenges=rawChallenges.map(x=>{
 const c={type:'quiz',...x};
 if(c.type==='ally')return {...c,prompt:'Trois choix secrets : l’Alliance, la Confiance et le Serment. Pour chaque sceau, choisis un autre joueur actif. Deux choix mutuels sur trois t’accordent un avantage secret. Tu peux modifier tes trois choix jusqu’aux résultats.'};
 if(c.type==='sacrifice')return {...c,prompt:'Trois sceaux de protection à confier à d’autres joueurs : Courage, Loyauté, Espoir. Choisis un bénéficiaire pour chaque sceau. Tout joueur recevant au moins deux sceaux gagne un avantage secret. Les nominations sont privées.'};
 let instruction=c.type==='trust'?'Pour chaque choix, réponds COLLECTIF ou INDIVIDUEL. Si au moins la moitié des joueurs actifs choisit COLLECTIF, les choix collectifs gagnent ce tour ; sinon les choix individuels gagnent. Trois tours gagnés = un avantage secret tiré au sort.':c.type==='memory'?'Clique une fois sur « Observer » pour mémoriser les objets. Tu peux répondre après 25 secondes. Trois bonnes réponses sur quatre = un avantage secret tiré au sort.':'Trois bonnes réponses sur quatre = un avantage secret tiré au sort. Réponds dans le formulaire privé avant les résultats.';
 return {...c,required:3,prompt:instruction+'\n\n'+c.questions.map((q,i)=>(i+1)+'. '+q[0]).join('\n')};
});
const normalize=x=>String(x??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'').trim();
function parseAnswers(c,input){
 const vals=Array.isArray(input)?input.map(String):String(input??'').split(/[;\n]+/).map(x=>x.replace(/^\s*\d{1,2}[).:\-]\s+/,'').trim());
 if(vals.length!==c.questions.length||vals.some(v=>!v.trim()))throw Error('Réponds aux '+c.questions.length+' questions, séparées par un point-virgule ou sur '+c.questions.length+' lignes.');
 if(c.type==='trust'&&vals.some(v=>!['collectif','individuel'].includes(normalize(v))))throw Error('Les choix doivent être COLLECTIF ou INDIVIDUEL.');
 return vals;
}
function evaluate(c,answers,active){
 const scores=Object.fromEntries(active.map(id=>[id,{score:0,total:c.rounds||c.questions?.length||1,success:false}]));
 const valid=Object.keys(answers).filter(id=>active.includes(id));
 const complete=id=>Array.isArray(answers[id])&&answers[id].length===(c.rounds||c.questions?.length)&&answers[id].every(x=>x!==null&&x!==undefined&&String(x).trim());
 if(c.type==='trust'){
  for(let n=0;n<c.questions.length;n++){
   const collect=valid.filter(id=>complete(id)&&normalize(answers[id][n])==='collectif');
   const target=collect.length>=Math.ceil(active.length/2)?'collectif':'individuel';
   for(const id of valid)if(complete(id)&&normalize(answers[id][n])===target)scores[id].score++;
  }
 }else if(c.type==='ally'){
  for(const id of valid)if(complete(id))for(let n=0;n<c.rounds;n++){const v=answers[id][n];if(v!==id&&active.includes(v)&&complete(v)&&answers[v][n]===id)scores[id].score++;}
 }else if(c.type==='sacrifice'){
  for(const id of valid)if(complete(id))for(let n=0;n<c.rounds;n++){const v=answers[id][n];if(v!==id&&active.includes(v))scores[v].score++;}
  for(const id of active)scores[id].total=null;
 }else{
  for(const id of valid){let vals;try{vals=parseAnswers(c,answers[id]);}catch{continue;}for(let n=0;n<c.questions.length;n++){const q=c.questions[n];if([q[1],...(q[2]||[])].map(normalize).includes(normalize(vals[n])))scores[id].score++;}}
 }
 for(const id of active)scores[id].success=scores[id].score>=(c.type==='ally'||c.type==='sacrifice'?2:c.required||3);
 return scores;
}
const winners=(c,answers,active)=>Object.entries(evaluate(c,answers,active)).filter(([,v])=>v.success).map(([id])=>id);
module.exports={missions,challenges,winners,evaluate,parseAnswers};
