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
  ],
  "explanations": [
   "2 × 3 = 6 ; 6 − 4 = 2 ; 6 + 2 = 8.",
   "La suite double à chaque terme : 24 × 2 = 48.",
   "Le troisième chiffre vaut 12 − 4 − 5 = 3.",
   "37 × 2 = 74."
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
  ],
  "explanations": [
   "Un octogone a huit côtés, pas six.",
   "9 × 6 = 54, pas 56.",
   "Une minute dure 60 secondes.",
   "Un litre contient 1 000 ml."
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
  ],
  "explanations": [
   "La plume noire était quatrième dans la liste.",
   "Le verre était vert, en troisième position.",
   "Le livre doré suivait directement la rose rouge.",
   "Le masque violet était le dernier objet."
  ]
 },
 {
  "title": "Le tribunal des portraits",
  "intro": "Cinq suspects fictifs (Ada, Basile, Céleste, Dorian et Éloïse). Dans chaque dossier, un seul a déplacé le portrait. Les autres informations ne garantissent pas la sincérité des témoins : cherche l’unique suspect compatible avec le nombre exact de déclarations vraies. Les quatre dossiers sont indépendants.",
  "questions": [
   [
    "Dossier 1 : exactement 2 des cinq déclarations sont vraies.\nAda : « Ce n’est pas Dorian. »\nBasile : « Ce n’est pas Éloïse. »\nCéleste : « C’est Céleste ou Dorian. »\nDorian : « C’est Céleste ou Éloïse. »\nÉloïse : « Ce n’est pas Ada. »\nQui a déplacé le portrait ?",
    "ada"
   ],
   [
    "Dossier 2 : exactement 1 des cinq déclarations sont vraies.\nAda : « C’est Basile ou Céleste. »\nBasile : « C’est Ada. »\nCéleste : « C’est Céleste. »\nDorian : « Ce n’est ni Basile ni Éloïse. »\nÉloïse : « Ce n’est ni Dorian ni Éloïse. »\nQui a déplacé le portrait ?",
    "dorian"
   ],
   [
    "Dossier 3 : exactement 3 des cinq déclarations sont vraies.\nAda : « C’est Éloïse. »\nBasile : « C’est Ada ou Éloïse. »\nCéleste : « C’est Dorian ou Éloïse. »\nDorian : « C’est Céleste ou Dorian. »\nÉloïse : « C’est Basile. »\nQui a déplacé le portrait ?",
    "éloïse"
   ],
   [
    "Dossier 4 : exactement 4 des cinq déclarations sont vraies.\nAda : « Ce n’est ni Ada ni Dorian. »\nBasile : « Ce n’est ni Ada ni Basile. »\nCéleste : « C’est Ada ou Basile. »\nDorian : « Ce n’est ni Basile ni Éloïse. »\nÉloïse : « C’est Céleste. »\nQui a déplacé le portrait ?",
    "céleste"
   ]
  ],
  "explanations": [
   "Nombre de déclarations vraies selon le coupable supposé : Ada 2, Basile 3, Céleste 5, Dorian 3, Éloïse 3. Seul Ada en produit 2 ; les vérités viennent de Ada, Basile.",
   "Nombre de déclarations vraies selon le coupable supposé : Ada 3, Basile 2, Céleste 4, Dorian 1, Éloïse 0. Seul Dorian en produit 1 ; les vérités viennent de Dorian.",
   "Nombre de déclarations vraies selon le coupable supposé : Ada 1, Basile 1, Céleste 1, Dorian 2, Éloïse 3. Seul Éloïse en produit 3 ; les vérités viennent de Ada, Basile, Céleste.",
   "Nombre de déclarations vraies selon le coupable supposé : Ada 2, Basile 2, Céleste 4, Dorian 2, Éloïse 2. Seul Céleste en produit 4 ; les vérités viennent de Ada, Basile, Dorian, Éloïse."
  ]
 },
 {
  "title": "Les labyrinthes du sous-sol",
  "intro": "Quatre immenses labyrinthes. Départ S, sortie X, murs #, couloirs . et lettres = runes. Déplacement horizontal ou vertical uniquement. Prends le chemin direct S → X sans revenir sur tes pas : ignore les lettres situées dans les impasses. Note les neuf runes rencontrées dans l’ordre, sans espaces (les majuscules ne comptent pas).",
  "questions": [
   [
    "Labyrinthe 1 (19 × 19) : quel est le code des neuf runes sur le chemin ?\n```\n###################\n#S#M.G............#\n#.#####.#########.#\n#...#...#.W.#...#.#\n###U#.###F#.#.#C#.#\n#.#.#....P#.#.#...#\n#C#.#P#####.#.#####\n#.#.#Z#K....#.#...#\n#.#H#A#.#####.#.#Y#\n#...#.#.#RJ.#.#V#.#\n#.#####.###.#.#.###\n#.#.....#ZQN#.#...#\n#.#.#####.###.###.#\n#E#.#.LF#.....#...#\n#.#.#V#.#.#####.#.#\n#...#.#.#.A.#Y..#.#\n#####.#####.###.#.#\n#.....G.N.V.....#X#\n###################\n```",
    "uhekwfpca"
   ],
   [
    "Labyrinthe 2 (19 × 19) : quel est le code des neuf runes sur le chemin ?\n```\n###################\n#S..#.#C....#.....#\n###.#F#.#.#.#.###.#\n#F#.#.#.#.#...#...#\n#P#.#.#.#.#######.#\n#.KH#..R#.......#.#\n#.###M#########.#.#\n#...#.#MC...#...#.#\n###.#.#####W#.###.#\n#...#.#.M.AK#.#.#.#\n#.###.#.#####T#.#.#\n#...#...#.Z...#...#\n###.###.#.#####.###\n#G#..F#N#....P#...#\n#R###.###.###.###.#\n#.VQ#R..#..Z#...#.#\n#Z#####.#######.#.#\n#.V.....D....W..#X#\n###################\n```",
    "hkfrdwpzt"
   ],
   [
    "Labyrinthe 3 (21 × 21) : quel est le code des neuf runes sur le chemin ?\n```\n#####################\n#S#...#P.B..JQ..AZ..#\n#.#.#.#############.#\n#...#....P#....J..#D#\n#########.#.#####.#.#\n#T#..D....#.#..R#...#\n#.#.#######.#P#####.#\n#...#.......#FM.....#\n#.###.###########.###\n#.#HQ.#..Z......#.#.#\n#.###.#.#######.#.#.#\n#...#.#.....#...#...#\n###.#Q###.###.#####.#\n#Y#.#...F.#..M#.....#\n#.#.#.#####.#####.###\n#.#.#.#..E#.....#.#.#\n#P#.###.#.#####.#.#E#\n#...#...#.#...V.#...#\n#.###.###.#.#######.#\n#.....#.....#.GNL..X#\n#####################\n```",
    "pdevmzfqj"
   ],
   [
    "Labyrinthe 4 (21 × 21) : quel est le code des neuf runes sur le chemin ?\n```\n#####################\n#S#J....VRC.U......H#\n#.###########.#####.#\n#.#.....#.....#RLP#.#\n#.#.###.#.#####.###.#\n#.#.#.#M..#.#.....#.#\n#.#.#.#####.#.###.#.#\n#K#Q#H...B#...#.#...#\n#.#.#.###R#.###K#####\n#...#.#...#.....#.F.#\n#####.#########.#.#.#\n#YRK#.......#...#.#.#\n#.###W###.###.#####P#\n#...#.T.#..J.L#...G.#\n###.###.#########.#.#\n#...#.#.#.......#.#.#\n#.#.#.#.###.###.#.#.#\n#.#.W.#.....#.#...#.#\n#M###########.#####.#\n#...............G..X#\n#####################\n```",
    "kqmhljwtg"
   ]
  ],
  "explanations": [
   "Le chemin unique traverse 108 déplacements. Runes dans l’ordre : U → H → E → K → W → F → P → C → A. Trajet depuis S (N nord, E est, S sud, O ouest) : S2 E2 S6 O2 S6 E2 N4 E4 N4 E4 N4 O2 S2 O4 N2 E2 N2 E10 S4 O2 N2 O2 S10 O4 S2 E2 S2 E4 N4 E2 S4.",
   "Le chemin unique traverse 104 déplacements. Runes dans l’ordre : H → K → F → R → D → W → P → Z → T. Trajet depuis S (N nord, E est, S sud, O ouest) : E2 S4 O2 S2 E2 S2 O2 S2 E2 S2 E2 S2 E2 S2 E8 N2 O2 N2 O4 N2 E4 N4 E2 N2 O6 N4 E2 S2 E2 N2 E4 S10 O2 S2 E2 S4.",
   "Le chemin unique traverse 148 déplacements. Runes dans l’ordre : P → D → E → V → M → Z → F → Q → J. Trajet depuis S (N nord, E est, S sud, O ouest) : S2 E2 N2 E2 S2 E4 S2 O6 S2 O2 S4 E2 S6 O2 S2 E4 N2 E2 N2 E2 S4 E2 N2 E4 N2 O4 N2 E2 N2 E2 N2 O8 S2 E2 S2 O4 N6 E6 N4 E6 S2 E2 S2 O2 S4 E2 S2 O2 S4 E2 S2.",
   "Le chemin unique traverse 112 déplacements. Runes dans l’ordre : K → Q → M → H → L → J → W → T → G. Trajet depuis S (N nord, E est, S sud, O ouest) : S8 E2 N6 E4 S2 E2 N2 E4 N2 E6 S6 O2 N2 O4 S2 O2 S2 E4 S2 O2 S2 O4 N2 O4 S2 E2 S4 E4 N2 E4 S2 E2 N4 E2 S6."
  ]
 },
 {
  "title": "Les reliques disparues",
  "intro": "Les reliques ne se trouvent plus à leur place. Chaque dossier est indépendant ; déduis les informations exactes au lieu de choisir au hasard.",
  "questions": [
   [
    "Six coffrets A à F, exactement trois contiennent une relique. A et F : l’un est plein, l’autre vide. B et C ont le même état. D et F ont le même état. D ne peut être plein que si B l’est. E et A ont des états opposés. Quels trois coffrets sont pleins ? Réponds avec les lettres dans l’ordre alphabétique.",
    "abc"
   ],
   [
    "Aligne de gauche à droite les cinq reliques : Masque (M), Plume (P), Clé (C), Rose (R), Sablier (S). Le masque est juste à droite du sablier ; la plume est exactement deux places à droite de la rose ; la clé n’est à aucune extrémité ; le sablier se trouve avant la rose. Donne les cinq initiales dans l’ordre.",
    "smrcp"
   ],
   [
    "Quatre reliques A, B, C, D pèsent des nombres entiers tous différents, de 1 à 12 unités. A+B=13 ; B+C=15 ; C+D=14 ; A+D=12 ; A+C=10. Donne les quatre poids dans l’ordre A-B-C-D (ex. 2-4-5-7).",
    "4-9-6-8",
    [
     "4,9,6,8",
     "4 9 6 8"
    ]
   ],
   [
    "Sélectionne exactement trois reliques : A (poids 9, âge 1, lune), B (5, 3, soleil), C (7, 4, lune), D (8, 2, étoile), E (3, 5, soleil), F (6, 6, étoile). Il faut une de chaque marque, un poids total de 20 et un âge total de 10. Donne les trois lettres dans l’ordre alphabétique.",
    "abf"
   ]
  ],
  "explanations": [
   "Si F est plein, D et E le sont aussi, A est vide ; le plein de D impose B puis C, donc cinq coffrets pleins. F doit être vide : D et E sont vides, A est plein et B/C doivent être pleins pour atteindre trois. Solution : ABC.",
   "Le couple S-M doit être collé et R-?-P doit occuper trois cases. En imposant que S précède R et que C soit intérieur, la seule disposition est SABLIER – MASQUE – ROSE – CLE – PLUME.",
   "A+C=10 et (B+C)−(A+B)=2, donc C=A+2 ; A=4, C=6. Les sommes donnent B=9 et D=8.",
   "En testant une lune, un soleil et une étoile (8 trios possibles), un seul satisfait les deux totaux : ABF."
  ]
 },
 {
  "title": "Le dilemme des alliés",
  "type": "ally",
  "rounds": 3
 },
 {
  "title": "Les messages cryptés",
  "intro": "Quatre messages, quatre procédés de chiffrement différents. Aucun procédé ne sera annoncé. À toi de reconnaître la méthode puis de déchiffrer chaque mot français lié au manoir. Réponds uniquement par le mot déchiffré.",
  "questions": [
   [
    "`ZHYJVWOHNL`",
    "sarcophage"
   ],
   [
    "`XSZKVOOV`",
    "chapelle"
   ],
   [
    "`.--. / . / -. / -.. / ..- / .-.. / .`",
    "pendule"
   ],
   [
    "`51 15 43 44 24 12 45 31 15`",
    "vestibule"
   ]
  ],
  "explanations": [
   "Chiffre de César : chaque lettre a été avancée de 7 places. Il faut reculer de 7 : SARCOPHAGE.",
   "Alphabet inversé (A↔Z, B↔Y, C↔X…) : CHAPELLE.",
   "Alphabet Morse : chaque groupe entre les / représente une lettre : PENDULE.",
   "Carré de Polybe 5 × 5 : chiffres ligne-colonne, alphabet A à Z avec I/J dans la même case. Décodage : VESTIBULE."
  ]
 },
 {
  "title": "L’épreuve des sacrifices",
  "type": "sacrifice",
  "rounds": 3
 },
 {
  "title": "Le bal des trois masques",
  "type": "minority",
  "questions": [
   [
    "Au vestibule, choisis le masque A (Lune), B (Corbeau) ou C (Rose)."
   ],
   [
    "Dans la galerie, choisis le masque A (Lune), B (Corbeau) ou C (Rose)."
   ],
   [
    "Dans la bibliothèque, choisis le masque A (Lune), B (Corbeau) ou C (Rose)."
   ],
   [
    "Pour le dernier bal, choisis le masque A (Lune), B (Corbeau) ou C (Rose)."
   ]
  ]
 },
 {
  "title": "Le grimoire des codes impossibles",
  "intro": "Quatre serrures de type Mastermind. Chaque code possède quatre chiffres tous différents (0 peut être en première position). « Bien placé » = bon chiffre à la bonne place. « Mal placé » = bon chiffre à une autre place. Les nombres sont exacts : les autres chiffres de l’essai sont absents. Déduis le seul code compatible avec tous les indices.",
  "questions": [
   [
    "Serrure 1 :\n```\n3210 : 0 bien placé(s), 1 mal placé(s)\n0182 : 0 bien placé(s), 1 mal placé(s)\n8072 : 0 bien placé(s), 1 mal placé(s)\n6845 : 0 bien placé(s), 2 mal placé(s)\n8321 : 1 bien placé(s), 0 mal placé(s)\n2517 : 0 bien placé(s), 2 mal placé(s)\n5018 : 0 bien placé(s), 1 mal placé(s)\n4859 : 1 bien placé(s), 0 mal placé(s)\n```\nQuel est le code ?",
    "4761"
   ],
   [
    "Serrure 2 :\n```\n0423 : 0 bien placé(s), 1 mal placé(s)\n3540 : 0 bien placé(s), 1 mal placé(s)\n9287 : 0 bien placé(s), 2 mal placé(s)\n2750 : 0 bien placé(s), 1 mal placé(s)\n8534 : 1 bien placé(s), 0 mal placé(s)\n7982 : 0 bien placé(s), 2 mal placé(s)\n7492 : 1 bien placé(s), 0 mal placé(s)\n3190 : 1 bien placé(s), 1 mal placé(s)\n```\nQuel est le code ?",
    "8096"
   ],
   [
    "Serrure 3 :\n```\n7016 : 0 bien placé(s), 1 mal placé(s)\n6708 : 0 bien placé(s), 1 mal placé(s)\n6072 : 0 bien placé(s), 1 mal placé(s)\n0164 : 0 bien placé(s), 1 mal placé(s)\n6580 : 0 bien placé(s), 1 mal placé(s)\n7801 : 1 bien placé(s), 1 mal placé(s)\n6403 : 0 bien placé(s), 1 mal placé(s)\n8631 : 3 bien placé(s), 0 mal placé(s)\n```\nQuel est le code ?",
    "8231"
   ],
   [
    "Serrure 4 :\n```\n9561 : 0 bien placé(s), 1 mal placé(s)\n2615 : 0 bien placé(s), 1 mal placé(s)\n4280 : 0 bien placé(s), 2 mal placé(s)\n5716 : 0 bien placé(s), 1 mal placé(s)\n7642 : 0 bien placé(s), 1 mal placé(s)\n0458 : 0 bien placé(s), 2 mal placé(s)\n5190 : 0 bien placé(s), 1 mal placé(s)\n1024 : 0 bien placé(s), 1 mal placé(s)\n```\nQuel est le code ?",
    "6803"
   ]
  ],
  "explanations": [
   "En éliminant les codes incompatibles avec les 8 essais, seul 4761 reste possible. Vérification : 3210 → 0 exact(s) et 1 mal placé(s), 0182 → 0 exact(s) et 1 mal placé(s), 8072 → 0 exact(s) et 1 mal placé(s), 6845 → 0 exact(s) et 2 mal placé(s), 8321 → 1 exact(s) et 0 mal placé(s), 2517 → 0 exact(s) et 2 mal placé(s), 5018 → 0 exact(s) et 1 mal placé(s), 4859 → 1 exact(s) et 0 mal placé(s).",
   "En éliminant les codes incompatibles avec les 8 essais, seul 8096 reste possible. Vérification : 0423 → 0 exact(s) et 1 mal placé(s), 3540 → 0 exact(s) et 1 mal placé(s), 9287 → 0 exact(s) et 2 mal placé(s), 2750 → 0 exact(s) et 1 mal placé(s), 8534 → 1 exact(s) et 0 mal placé(s), 7982 → 0 exact(s) et 2 mal placé(s), 7492 → 1 exact(s) et 0 mal placé(s), 3190 → 1 exact(s) et 1 mal placé(s).",
   "En éliminant les codes incompatibles avec les 8 essais, seul 8231 reste possible. Vérification : 7016 → 0 exact(s) et 1 mal placé(s), 6708 → 0 exact(s) et 1 mal placé(s), 6072 → 0 exact(s) et 1 mal placé(s), 0164 → 0 exact(s) et 1 mal placé(s), 6580 → 0 exact(s) et 1 mal placé(s), 7801 → 1 exact(s) et 1 mal placé(s), 6403 → 0 exact(s) et 1 mal placé(s), 8631 → 3 exact(s) et 0 mal placé(s).",
   "En éliminant les codes incompatibles avec les 8 essais, seul 6803 reste possible. Vérification : 9561 → 0 exact(s) et 1 mal placé(s), 2615 → 0 exact(s) et 1 mal placé(s), 4280 → 0 exact(s) et 2 mal placé(s), 5716 → 0 exact(s) et 1 mal placé(s), 7642 → 0 exact(s) et 1 mal placé(s), 0458 → 0 exact(s) et 2 mal placé(s), 5190 → 0 exact(s) et 1 mal placé(s), 1024 → 0 exact(s) et 1 mal placé(s)."
  ]
 },
 {
  "title": "La galerie des miroirs",
  "intro": "Sur ces quatre plans, un rayon lumineux entre depuis l’ouest. Il avance en ligne droite sur les points . et change de direction sur les miroirs. Le miroir / relie est↔nord et ouest↔sud ; le miroir \\ relie est↔sud et ouest↔nord (direction de déplacement). Quand le rayon quitte la grille, indique le côté N/S/E/O, le numéro de colonne (N/S) ou de ligne (E/O), puis le nombre de réflexions, avec un tiret. Exemple N4-7 = sortie nord colonne 4, sept réflexions. Ne t’arrête pas avant la sortie.",
  "questions": [
   [
    "Miroir 1 : rayon entrant depuis l’OUEST à la ligne 4.\n```\n    1 2 3 4 5 6 7 8 9\n 1  / . . . / . \\ . \\\n 2  . . \\ . / \\ . . \\\n 3  \\ . / . . . / . \\\n 4  . . . . / . . . .\n 5  \\ \\ \\ . \\ . . . .\n 6  . . . . . . . . .\n 7  . \\ . \\ . \\ \\ . .\n 8  . . . / . \\ . \\ .\n 9  . . / . . / \\ / .\n```\nDonne la sortie et le nombre de réflexions.",
    "n4-11",
    [
     "n4/11",
     "n4,11",
     "n4 11"
    ]
   ],
   [
    "Miroir 2 : rayon entrant depuis l’OUEST à la ligne 3.\n```\n    1 2 3 4 5 6 7 8 9\n 1  \\ / . . . \\ / . .\n 2  . \\ \\ . . . . . .\n 3  . . / \\ . . . . .\n 4  / / . . / / . . .\n 5  . . . . . . \\ . .\n 6  . \\ . / . \\ . . .\n 7  . . . . \\ . / . .\n 8  / \\ . \\ . . . . .\n 9  . . . . \\ . . . .\n```\nDonne la sortie et le nombre de réflexions.",
    "o5-10",
    [
     "o5/10",
     "o5,10",
     "o5 10"
    ]
   ],
   [
    "Miroir 3 : rayon entrant depuis l’OUEST à la ligne 8.\n```\n    1 2 3 4 5 6 7 8 9\n 1  . / . \\ \\ . . / \\\n 2  . . . . . . . . \\\n 3  . . . . . / . \\ .\n 4  / . . . . / . . \\\n 5  . . . . . \\ \\ . .\n 6  \\ . . . . / . / .\n 7  . . . . . / . . .\n 8  . . \\ / . \\ \\ \\ /\n 9  . . \\ . . . . / .\n```\nDonne la sortie et le nombre de réflexions.",
    "e6-12",
    [
     "e6/12",
     "e6,12",
     "e6 12"
    ]
   ],
   [
    "Miroir 4 : rayon entrant depuis l’OUEST à la ligne 8.\n```\n    1 2 3 4 5 6 7 8 9\n 1  . \\ . . \\ . / . .\n 2  / . . / \\ \\ . . .\n 3  / . . . . \\ / \\ .\n 4  . / . . \\ / . / .\n 5  / . . \\ \\ . / . \\\n 6  . \\ . . \\ / . . .\n 7  \\ / \\ . . . . \\ .\n 8  . / \\ . / . / \\ .\n 9  . / . \\ . . . / .\n```\nDonne la sortie et le nombre de réflexions.",
    "o5-26",
    [
     "o5/26",
     "o5,26",
     "o5 26"
    ]
   ]
  ],
  "explanations": [
   "Le rayon sort en N4 après 11 réflexions. Il touche les miroirs (ligne,colonne) : (4,5) → (2,5) → (2,6) → (7,6) → (7,7) → (9,7) → (9,8) → (8,8) → (8,6) → (7,6) → (7,4).",
   "Le rayon sort en O5 après 10 réflexions. Il touche les miroirs (ligne,colonne) : (3,3) → (2,3) → (2,2) → (1,2) → (1,6) → (4,6) → (4,5) → (7,5) → (7,7) → (5,7).",
   "Le rayon sort en E6 après 12 réflexions. Il touche les miroirs (ligne,colonne) : (8,3) → (9,3) → (9,8) → (8,8) → (8,7) → (5,7) → (5,6) → (4,6) → (4,9) → (8,9) → (8,8) → (6,8).",
   "Le rayon sort en O5 après 26 réflexions. Il touche les miroirs (ligne,colonne) : (8,2) → (7,2) → (7,3) → (8,3) → (8,5) → (6,5) → (6,2) → (4,2) → (4,5) → (5,5) → (5,7) → (3,7) → (3,8) → (4,8) → (4,6) → (6,6) → (6,5) → (5,5) → (5,4) → (2,4) → (2,5) → (4,5) → (4,6) → (3,6) → (3,1) → (5,1)."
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
  ],
  "explanations": [
   "21h15 + 2 h 50 = 00h05 le lendemain.",
   "13h40 − 1 h 15 = 12h25.",
   "23h50 + 15 min = 00h05 le lendemain.",
   "06h30 + 7 h 45 = 14h15."
  ]
 },
 {
  "title": "L’affaire du portrait sans visage",
  "intro": "Le portrait a disparu. Cinq invités (Ada, Basile, Céleste, Dorian, Éloïse) sont entrés chacun à une heure différente : 20h00, 20h10, 20h20, 20h30, 20h40. Chacun a visité une pièce différente (salon, bibliothèque, serre, galerie, cave) et emporté un objet différent (clé, masque, plume, montre, médaillon). Une même heure, pièce ou objet ne peut être attribué deux fois.\n\n**Témoignages vérifiés**\n• Dorian est entré exactement 10 minutes après Ada, et après Éloïse.\n• Basile est entré 10 minutes avant Éloïse.\n• Céleste est entrée avant Ada et avant Éloïse.\n• La serre a été visitée exactement 20 minutes après le salon.\n• Dorian a visité la galerie.\n• La cave a été visitée avant la bibliothèque, mais pas à 20h00.\n• Ada n’a pas visité la serre.\n• Le salon a été visité avant la cave.\n• La montre a été emportée dans la cave.\n• La plume a été emportée exactement 10 minutes après la clé.\n• Le masque a été emporté avant le médaillon.\n• Basile n’a pas emporté la clé.\n• Le médaillon a été emporté dans la serre.\n• La clé a été emportée après le masque.",
  "questions": [
   [
    "Qui a visité la serre ?",
    "éloïse"
   ],
   [
    "Quel objet Ada a-t-elle emporté ?",
    "clé",
    [
     "clef"
    ]
   ],
   [
    "À quelle heure la montre a-t-elle été emportée ? (HH:MM)",
    "20:10",
    [
     "20h10"
    ]
   ],
   [
    "Un indice matériel confirme que le voleur est la personne qui a emporté la plume. Qui a volé le portrait ?",
    "dorian"
   ]
  ],
  "explanations": [
   "Les indices de temps permettent une seule chronologie : 20:00 Céleste, 20:10 Basile, 20:20 Éloïse, 20:30 Ada, 20:40 Dorian. Les indices de pièces fixent ensuite la serre à 20:20.",
   "Les objets ne se répètent pas ; l’unique attribution place la clé dans les mains d’Ada.",
   "La montre se trouve dans la cave, dont l’heure unique est 20:10.",
   "La plume vient juste après la clé et appartient à Dorian : c’est donc le voleur. La seule solution complète est : 20:00 : Céleste, salon, masque ; 20:10 : Basile, cave, montre ; 20:20 : Éloïse, serre, médaillon ; 20:30 : Ada, bibliothèque, clé ; 20:40 : Dorian, galerie, plume."
  ]
 }
];

const challenges=rawChallenges.map(x=>{
 const c={type:'quiz',...x};
 if(c.type==='ally')return {...c,prompt:'Trois choix secrets : l’Alliance, la Confiance et le Serment. Pour chaque sceau, choisis un autre joueur actif. Deux choix mutuels sur trois t’accordent un avantage secret. Tu peux modifier tes trois choix jusqu’aux résultats.'};
 if(c.type==='sacrifice')return {...c,prompt:'Trois sceaux de protection à confier à d’autres joueurs : Courage, Loyauté, Espoir. Choisis un bénéficiaire pour chaque sceau. Tout joueur recevant au moins deux sceaux gagne un avantage secret. Les nominations sont privées.'};
 let instruction=c.type==='minority'?'À chacun des quatre tours, choisis secrètement A, B ou C. Parmi les masques effectivement choisis par les joueurs actifs ayant répondu aux quatre tours, le masque strictement le moins choisi gagne le tour. S’il n’y a qu’un seul masque choisi ou une égalité pour la dernière place, personne ne marque. Trois tours gagnés = un avantage secret. Tu peux te coordonner, mentir ou changer d’avis jusqu’aux résultats.':c.type==='trust'?'Pour chaque choix, réponds COLLECTIF ou INDIVIDUEL. Si au moins la moitié des joueurs actifs choisit COLLECTIF, les choix collectifs gagnent ce tour ; sinon les choix individuels gagnent. Trois tours gagnés = un avantage secret tiré au sort.':c.type==='memory'?'Clique une fois sur « Observer » pour mémoriser les objets. Tu peux répondre après 25 secondes. Trois bonnes réponses sur quatre = un avantage secret tiré au sort.':'Trois bonnes réponses sur quatre = un avantage secret tiré au sort. Réponds dans le formulaire privé avant les résultats.';
 return {...c,required:3,prompt:instruction+(c.intro?'\n\n'+c.intro:'')+'\n\n'+c.questions.map((q,i)=>(i+1)+'. '+q[0]).join('\n')};
});
const normalize=x=>String(x??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'').trim();
function parseAnswers(c,input){
 const vals=Array.isArray(input)?input.map(String):String(input??'').split(/[;\n]+/).map(x=>x.replace(/^\s*\d{1,2}[).:\-]\s+/,'').trim());
 if(vals.length!==c.questions.length||vals.some(v=>!v.trim()))throw Error('Réponds aux '+c.questions.length+' questions, séparées par un point-virgule ou sur '+c.questions.length+' lignes.');
 if(c.type==='trust'&&vals.some(v=>!['collectif','individuel'].includes(normalize(v))))throw Error('Les choix doivent être COLLECTIF ou INDIVIDUEL.');
 if(c.type==='minority'&&vals.some(v=>!['a','b','c'].includes(normalize(v))))throw Error('Choisis uniquement A, B ou C à chaque tour.');
 return vals;
}
function choiceOutcomes(c,answers,active){
 const choices=c.type==='trust'?['collectif','individuel']:['a','b','c'];
 const voters=active.filter(id=>Array.isArray(answers[id])&&answers[id].length===c.questions.length&&answers[id].every(x=>choices.includes(normalize(x))));
 return c.questions.map((_,n)=>{
  const counts=Object.fromEntries(choices.map(k=>[k,voters.filter(id=>normalize(answers[id][n])===k).length]));
  if(c.type==='trust')return {counts,target:counts.collectif>=Math.ceil(active.length/2)?'collectif':'individuel'};
  const nonempty=choices.filter(k=>counts[k]>0),min=Math.min(...nonempty.map(k=>counts[k]));
  const least=nonempty.filter(k=>counts[k]===min);
  return {counts,target:nonempty.length>=2&&least.length===1?least[0]:null};
 });
}
function evaluate(c,answers,active){
 const scores=Object.fromEntries(active.map(id=>[id,{score:0,total:c.rounds||c.questions?.length||1,success:false}]));
 const valid=Object.keys(answers).filter(id=>active.includes(id));
 const complete=id=>Array.isArray(answers[id])&&answers[id].length===(c.rounds||c.questions?.length)&&answers[id].every(x=>x!==null&&x!==undefined&&String(x).trim());
 if(['trust','minority'].includes(c.type)){
  const outcomes=choiceOutcomes(c,answers,active);
  const choices=c.type==='trust'?['collectif','individuel']:['a','b','c'];
  for(const id of valid)if(complete(id)&&answers[id].every(x=>choices.includes(normalize(x))))for(let n=0;n<outcomes.length;n++){
   if(outcomes[n].target&&normalize(answers[id][n])===outcomes[n].target)scores[id].score++;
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
// Public correction contains no participant identities, individual submissions or power draws.
function publicCorrection(c,answers,active){
 if(['trust','minority'].includes(c.type)&&c.questions){
  const outcomes=choiceOutcomes(c,answers,active);
  const header=c.type==='trust'?'Il fallait atteindre au moins '+Math.ceil(active.length/2)+' choix COLLECTIF par tour, sinon INDIVIDUEL gagnait.':'Le masque ayant le moins de choix non nuls gagne seulement s’il est seul à être minoritaire et si au moins deux masques sont choisis.';
  return header+'\n'+outcomes.map((o,n)=>'**Tour '+(n+1)+' : '+(o.target?o.target.toUpperCase():'aucun gagnant')+'** — '+Object.entries(o.counts).map(([k,v])=>k.toUpperCase()+' : '+v).join(' · ')).join('\n')+'\nTrois tours gagnés donnent un avantage.';
 }
 if(c.type==='ally')return 'Il fallait au moins deux choix mutuels sur les trois sceaux (vous choisir l’un l’autre sur le même sceau). Les choix et les alliances de chaque joueur restent confidentiels.';
 if(c.type==='sacrifice')return 'Il fallait recevoir au moins deux sceaux. Seuls les choix complets des joueurs actifs étaient comptés. Les bénéficiaires et les nominations restent confidentiels.';
 if(c.questions?.every(q=>q[1]!==undefined)){
  // An older in-progress round is graded from its persisted question snapshot, never the updated bank.
  const source=c.explanations?c:challenges.find(x=>x.title===c.title&&JSON.stringify(x.questions)===JSON.stringify(c.questions));
  return c.questions.map((q,n)=>'**'+(n+1)+'. '+String(q[1]).toUpperCase()+'**'+(source?.explanations?.[n]?' — '+source.explanations[n]: '')).join('\n\n');
 }
 if(c.answer!=null)return 'Réponse attendue : **'+String(c.answer)+'**.';
 return 'Cette ancienne épreuve ne possède pas de correction détaillée enregistrée.';
}
module.exports={missions,challenges,winners,evaluate,parseAnswers,publicCorrection};
