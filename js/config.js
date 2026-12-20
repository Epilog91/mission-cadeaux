// ====== Réglages faciles à modifier ======
export const GAME_TITLE = 'Pinouille Cadeaux Run';
export const MESSAGE = 'Joyeux Noël Enelia, Mila, Irina et Aidan ! 🎄<br>Bisous, Tonton Brice';
const FAST = typeof location !== 'undefined' && new URLSearchParams(location.search).has('fast'); // mode test rapide
export const RACE_SECONDS = FAST ? 12 : 30;        // durée d'une manche de course
export const ROUNDS = FAST ? 2 : 3;               // nombre de manches de course
export const QUIZ_QUESTIONS = FAST ? 2 : 3;       // questions entre deux manches
export const QUIZ_SECONDS = FAST ? 5 : 15;        // temps pour répondre
export const COOP_TARGET_PER_PLAYER = 12; // objectif de points par joueur et par manche en coop
export const BOOST_MULT = 1.7;        // vitesse avec une canette BOOST
export const BOOST_SECONDS = 5;
export const CHAMP_MULT = 2.6;        // super boost de la bouteille de champagne (2 par manche)
// Classement du mois : adresse de la base Firebase Realtime Database (vide = désactivé)
export const RESULTS_DB_URL = 'https://pinouille-2ccbd-default-rtdb.europe-west1.firebasedatabase.app';
export const RESULTS_KEEP_DAYS = 30;
// Blind test : remplace le quiz après cette manche (extraits joués sur le téléphone qui crée la partie)
export const BLINDTEST_AFTER_ROUND = FAST ? 1 : 2;
export const BLINDTEST_SONGS = FAST ? 2 : 3;
export const BLINDTEST_SECONDS = FAST ? 6 : 20;
// cadeaux piégés : ils tremblent, et font perdre 1 s à celui qui les ramasse
export const TRAP_CHANCE = 0.13;
export const TRAP_STUN = 1;
export const CHAMP_SECONDS = 6;       // durée du boost
export const COOP_BONUS_SECONDS = 3;   // secondes gagnées par bonne réponse en coop

// q = question, a = réponses (la PREMIÈRE est la bonne, elles sont mélangées en jeu), f = le petit commentaire après
export const QUESTIONS = [
  { q: "Quel animal peut dormir debout ?", a: ["Le cheval", "Le hamster", "Le poisson rouge", "Le chat"], f: "Ses pattes se « verrouillent » pour qu'il ne tombe pas !" },
  { q: "Combien de rennes tirent le traîneau du Père Noël, Rudolph compris ?", a: ["9", "4", "12", "1 seul, mais très musclé"], f: "8 rennes + Rudolph et son nez rouge." },
  { q: "Pourquoi les flamants roses sont-ils roses ?", a: ["À cause de ce qu'ils mangent", "Ils sont timides et rougissent", "Ils prennent des coups de soleil", "Ils se maquillent"], f: "Les petites crevettes et algues qu'ils mangent les colorent." },
  { q: "Combien de cœurs a une pieuvre ?", a: ["3", "1", "2", "8, un par bras"], f: "Et en plus, son sang est bleu !" },
  { q: "Quel aliment peut se conserver des milliers d'années sans pourrir ?", a: ["Le miel", "Le jambon", "Le camembert", "Les frites"], f: "On en a retrouvé de mangeable dans des tombes égyptiennes." },
  { q: "Sur la planète Vénus, qu'est-ce qui dure le plus longtemps ?", a: ["Une journée", "Une année", "C'est pareil", "Une récré"], f: "Vénus tourne si lentement sur elle-même qu'une journée y est plus longue qu'une année !" },
  { q: "Pourquoi les loutres de mer se tiennent-elles par la patte en dormant ?", a: ["Pour ne pas dériver", "Pour danser", "Parce qu'elles ont peur du noir", "Pour se réchauffer les ongles"], f: "Trop mignon, et très pratique." },
  { q: "Lequel de ces aliments flotte dans l'eau ?", a: ["Une pomme", "Une pomme de terre", "Un œuf frais", "Un caillou en chocolat"], f: "Une pomme contient environ un quart d'air." },
  { q: "Quelle forme ont les crottes de wombat ?", a: ["Des cubes", "Des étoiles", "Des cœurs", "Des spaghettis"], f: "Un animal australien qui fait des petits dés. Si si." },
  { q: "Quel est l'animal national de l'Écosse ?", a: ["La licorne", "Le mouton", "Le monstre du Loch Ness", "Le hamster"], f: "Oui, un animal qui n'existe pas !" },
  { q: "Que fait la tour Eiffel quand il fait très chaud ?", a: ["Elle grandit de quelques centimètres", "Elle rapetisse", "Elle penche", "Elle transpire"], f: "Le métal se dilate à la chaleur." },
  { q: "Qu'est-ce qu'un cheval ne peut PAS faire ?", a: ["Vomir", "Nager", "Dormir debout", "Galoper"], f: "Son estomac ne fonctionne que dans un sens." },
  { q: "Combien d'heures par jour dort un koala ?", a: ["Environ 20 heures", "4 heures", "10 heures", "Il ne dort jamais"], f: "Le rêve, non ?" },
  { q: "Combien de branches a un flocon de neige ?", a: ["6", "4", "5", "Ça dépend de la météo"], f: "Toujours 6, mais jamais deux flocons pareils." },
  { q: "Quel est le plus grand organe du corps humain ?", a: ["La peau", "Le foie", "Les poumons", "Le gros orteil"], f: "Environ 2 m² chez un adulte !" },
  { q: "Avec quoi les papillons goûtent-ils leur nourriture ?", a: ["Leurs pattes", "Leurs ailes", "Leurs antennes", "Une petite cuillère"], f: "Imagine goûter le gâteau en marchant dessus." },
  { q: "Où se trouve le cœur d'une crevette ?", a: ["Dans sa tête", "Dans sa queue", "Dans ses pattes", "Elle n'a pas de cœur"], f: "C'est pour ça qu'elle réfléchit avec son cœur." },
  { q: "Quel fruit est (très très légèrement) radioactif ?", a: ["La banane", "La fraise", "Le kiwi", "La clémentine"], f: "À cause du potassium. Aucun danger, rassure-toi !" },
  { q: "Quel animal ne peut pas sauter ?", a: ["L'éléphant", "Le kangourou", "La grenouille", "Le chat"], f: "Trop lourd pour décoller ses 4 pattes en même temps." },
  { q: "En Islande, que s'offre-t-on traditionnellement le soir du 24 décembre ?", a: ["Des livres", "Des chaussettes", "Du poisson séché", "Des glaçons"], f: "Puis on lit au lit avec du chocolat chaud." },
  { q: "Au Japon, quel repas est une tradition de Noël pour beaucoup de familles ?", a: ["Du poulet frit de fast-food", "Des sushis au chocolat", "Une dinde géante", "Des nouilles à la bûche"], f: "Il faut même réserver des semaines à l'avance !" },
  { q: "De quelle couleur est la peau d'un zèbre sous ses poils ?", a: ["Noire", "Blanche", "Rayée", "Rose"], f: "Les rayures, c'est seulement le pelage." },
  { q: "Quel goût un chat ne peut-il pas sentir ?", a: ["Le sucré", "Le salé", "L'amer", "Le goût de souris"], f: "Inutile de lui offrir des bonbons." },
  { q: "Que fait un hippopotame dans l'eau profonde ?", a: ["Il marche au fond", "Il nage le crawl", "Il fait la planche", "Il appelle un bateau"], f: "Il ne sait pas vraiment nager !" },
  { q: "Qui a le plus d'os ?", a: ["Un bébé", "Un adulte", "Un grand-père", "C'est pareil"], f: "Environ 300 chez le bébé, 206 chez l'adulte : certains se soudent en grandissant." },
  { q: "Chez les rennes, qui porte des bois ?", a: ["Les mâles et les femelles", "Seulement les mâles", "Seulement les femelles", "Seulement Rudolph"], f: "Ce sont les seuls cervidés dans ce cas." },
  { q: "De quelle couleur est le sang d'une pieuvre ?", a: ["Bleu", "Rouge", "Vert", "Paillettes dorées"], f: "À cause du cuivre qu'il contient." },
  { q: "Un poney, c'est un équidé qui mesure moins de…", a: ["1,48 m", "50 cm", "2 m", "1 baguette de pain"], f: "Au-dessus, c'est un cheval !" },
  { q: "Que dit-on pour « Joyeux Noël » en espagnol ?", a: ["Feliz Navidad", "Buon Natale", "Frohe Weihnachten", "Hasta la vista"], f: "Buon Natale c'est l'italien, Frohe Weihnachten l'allemand." },
  { q: "Laquelle de ces allures n'existe PAS chez le cheval ?", a: ["Le sprint", "Le pas", "Le trot", "Le galop"], f: "Pas, trot, galop… et sprint uniquement pour aller au goûter." },
  { q: "Qui pose les fers sous les sabots des chevaux ?", a: ["Le maréchal-ferrant", "Le forgeron des neiges", "Le vétérinaire", "Le cordonnier"], f: "Ça ne fait pas mal au cheval, comme quand on coupe les ongles." },
  { q: "Les vaches stressent moins quand elles sont avec…", a: ["Leur meilleure amie", "Un chien", "De la musique techno", "Un parapluie"], f: "Des chercheurs l'ont vraiment mesuré !" },
  { q: "Quelle est la capitale de l'Australie ?", a: ["Canberra", "Sydney", "Melbourne", "Kangourouville"], f: "Piège classique : ce n'est pas Sydney !" },
  { q: "Combien de temps met la lumière du Soleil pour arriver jusqu'à nous ?", a: ["Environ 8 minutes", "1 seconde", "1 journée", "1 an"], f: "Le Soleil que tu vois, c'est celui d'il y a 8 minutes !" },
  { q: "Quel animal a des empreintes digitales presque identiques aux nôtres ?", a: ["Le koala", "Le chat", "Le pingouin", "Le poisson rouge"], f: "Même un expert peut s'y tromper !" },
  { q: "Quel est l'os le plus long du corps humain ?", a: ["Le fémur", "Le petit orteil", "La clavicule", "Le nez"], f: "C'est l'os de la cuisse." },
  { q: "Quelle planète est surnommée la planète rouge ?", a: ["Mars", "Vénus", "Jupiter", "Saturne"], f: "À cause de la rouille dans son sol !" },
  { q: "Quel est l'animal terrestre le plus rapide ?", a: ["Le guépard", "Le lion", "Le cheval", "Akino"], f: "Plus de 100 km/h en pointe !" },
  { q: "Combien de vertèbres une girafe a-t-elle dans le cou ?", a: ["7, comme nous", "50", "100", "1 seule, très longue"], f: "Les siennes sont juste énormes." },
  { q: "Quel pays a la forme d'une botte ?", a: ["L'Italie", "L'Espagne", "La Suisse", "Le Portugal"], f: "Regarde une carte, c'est flagrant !" },
  { q: "Comment dorment les dauphins ?", a: ["Avec la moitié du cerveau éveillée", "Sur le sable", "La tête en bas", "Ils ne dorment jamais"], f: "Un œil ouvert, pour respirer et surveiller." },
  { q: "Quel est le plus grand animal du monde ?", a: ["La baleine bleue", "L'éléphant", "La girafe", "Le dinosaure de ton salon"], f: "Jusqu'à 30 mètres de long !" },
  { q: "Quelle langue parle-t-on principalement au Brésil ?", a: ["Le portugais", "L'espagnol", "Le brésilien", "L'anglais"], f: "Héritage de la colonisation portugaise." },
  { q: "Qui a peint la Joconde ?", a: ["Léonard de Vinci", "Picasso", "Van Gogh", "Le Père Noël"], f: "Elle est au musée du Louvre à Paris." },
  { q: "Combien y a-t-il de minutes dans une journée ?", a: ["1 440", "600", "2 400", "24"], f: "24 heures × 60 minutes." },
  { q: "Par où un chien transpire-t-il surtout ?", a: ["Ses coussinets", "Ses oreilles", "Sa queue", "Il ne transpire pas du tout"], f: "Et il halète pour se rafraîchir." },
  { q: "Comment les abeilles s'indiquent-elles où sont les fleurs ?", a: ["En dansant", "En chantant", "Par SMS", "En dessinant"], f: "La « danse frétillante » indique la direction !" },
  { q: "Combien d'yeux a une abeille ?", a: ["5", "2", "8", "100"], f: "2 gros yeux et 3 petits sur le dessus de la tête." },
  { q: "En Italie, qui apporte des cadeaux aux enfants le 6 janvier ?", a: ["La Befana, une gentille sorcière", "Un dragon", "Le pape", "Une licorne"], f: "Elle vole sur un balai !" },
  { q: "Aux Pays-Bas, comment arrive Saint-Nicolas ?", a: ["En bateau", "En hélicoptère", "En trottinette", "Par la cheminée"], f: "Il arrive d'Espagne, selon la tradition." },
  { q: "Quel aliment est dangereux pour un chien comme Akino ?", a: ["Le chocolat", "Les carottes", "Le riz", "Les haricots verts"], f: "Pas de bûche au chocolat pour Akino !" },
  { q: "Combien de dents a un chien adulte ?", a: ["42", "12", "32", "100"], f: "Plus que nous (32) !" },
  { q: "Combien de poches a l'estomac d'une vache ?", a: ["4", "1", "2", "10"], f: "Pour bien digérer toute cette herbe." },
  { q: "Quel instrument a 88 touches ?", a: ["Le piano", "La guitare", "La flûte", "Le triangle"], f: "52 blanches et 36 noires." },
  { q: "Combien de couleurs compte-t-on dans un arc-en-ciel ?", a: ["7", "3", "5", "12"], f: "Rouge, orange, jaune, vert, bleu, indigo, violet." },
  { q: "Quel est le plus long fleuve de France ?", a: ["La Loire", "La Seine", "Le Rhône", "La rivière en chocolat"], f: "Plus de 1 000 km !" },
  { q: "Comment s'appelle le cri du cheval ?", a: ["Le hennissement", "Le barrissement", "Le meuglement", "Le bêlement"], f: "Le barrissement, c'est l'éléphant." },
  { q: "Comment s'appelle le petit de la chèvre ?", a: ["Le chevreau", "Le poulain", "Le veau", "Le chevalet"], f: "Le poulain, c'est le bébé du cheval." },
  { q: "Quel animal dort la tête en bas ?", a: ["La chauve-souris", "Le hibou", "Le singe", "Le paresseux de ta classe"], f: "C'est aussi le seul mammifère qui vole vraiment." },
  { q: "Pourquoi les ours polaires ne mangent-ils jamais de manchots ?", a: ["Ils ne vivent pas au même pôle", "Ils sont amis", "Les manchots sont trop rapides", "Ils sont végétariens"], f: "Ours au pôle Nord, manchots au pôle Sud !" },
  { q: "Combien de temps dure la grossesse d'un éléphant ?", a: ["Presque 2 ans", "9 mois", "2 semaines", "5 ans"], f: "Environ 22 mois, le record chez les mammifères." },
  { q: "Un poisson rouge a-t-il vraiment une mémoire de 3 secondes ?", a: ["Non, il se souvient pendant des mois", "Oui", "Il n'a pas de mémoire", "Il se souvient de tout pour toujours"], f: "On peut même le dresser !" },
  { q: "Combien de jours compte une année bissextile ?", a: ["366", "365", "360", "400"], f: "Un 29 février tous les 4 ans." },
  { q: "Quel est le symbole chimique de l'or ?", a: ["Au", "Or", "Go", "Ag"], f: "Du latin « aurum ». Ag, c'est l'argent." },
  { q: "Quelle est la plus grande planète du système solaire ?", a: ["Jupiter", "La Terre", "Mars", "Pluton"], f: "On pourrait y mettre plus de 1 000 Terres !" },
  { q: "Chaque année, la Lune s'éloigne de la Terre d'environ…", a: ["4 centimètres", "4 kilomètres", "Elle ne bouge pas", "40 mètres"], f: "À peu près la vitesse de pousse des ongles !" },
  { q: "Qu'est-ce qu'un kangourou ne sait pas faire ?", a: ["Marcher à reculons", "Sauter", "Nager", "Porter son bébé"], f: "C'est pour ça qu'il est sur le blason de l'Australie : il avance toujours !" },
  { q: "Qu'est-ce qu'un crocodile ne peut pas faire ?", a: ["Tirer la langue", "Nager", "Courir", "Ouvrir la bouche"], f: "Sa langue est attachée au fond de sa bouche." },
  { q: "Quelle part de sa vie un chat passe-t-il à dormir ?", a: ["Environ les deux tiers", "Un dixième", "La moitié d'une heure", "Rien, il fait la fête"], f: "Entre 12 et 16 heures par jour !" },
  { q: "Que fait un lama quand il est énervé ?", a: ["Il crache", "Il aboie", "Il danse", "Il boude dans sa chambre"], f: "Mieux vaut rester poli avec un lama." },
  { q: "Combien de piquants a un hérisson ?", a: ["Environ 6 000", "12", "100", "1 million"], f: "Et il se roule en boule pour se protéger." },
  { q: "Quel fruit porte ses graines à l'extérieur ?", a: ["La fraise", "La pomme", "La banane", "La cerise"], f: "Environ 200 petites graines sur chaque fraise." },
  { q: "Dans quoi poussent les fèves de cacao ?", a: ["Des cabosses", "Des pommes de pin", "Des tablettes", "Des noix de coco"], f: "Des gros fruits qui poussent sur le tronc du cacaoyer." },
  { q: "En Australie, en quelle saison tombe Noël ?", a: ["En été", "En hiver", "Au printemps", "Il n'y a pas Noël"], f: "Le Père Noël fait du surf là-bas !" },
  { q: "Comment appelle-t-on le renne en Amérique du Nord ?", a: ["Le caribou", "L'élan", "Le chevreuil", "Le bambi"], f: "C'est le même animal !" },
  { q: "Combien de bougies y a-t-il sur une couronne de l'Avent ?", a: ["4", "7", "12", "24"], f: "Une pour chaque dimanche avant Noël." },
  { q: "Que cache-t-on dans la galette des rois ?", a: ["Une fève", "Une pièce d'or", "Un bonbon", "Une chaussette"], f: "Celui qui la trouve porte la couronne !" },
  { q: "De quelle région viennent les « 13 desserts » de Noël ?", a: ["La Provence", "La Bretagne", "L'Alsace", "La Normandie"], f: "Nougat, fruits secs, pompe à l'huile…" },
  { q: "Combien de bras a une pieuvre ?", a: ["8", "6", "10", "12"], f: "Et chacun peut goûter ce qu'il touche !" },
  { q: "Combien de joueurs a une équipe de foot sur le terrain ?", a: ["11", "7", "9", "15"], f: "Gardien compris." },
  { q: "Quel est le pays le plus peuplé du monde aujourd'hui ?", a: ["L'Inde", "La Chine", "Les États-Unis", "La France"], f: "L'Inde a dépassé la Chine en 2023." },
  { q: "Quelle est la plus haute montagne du monde ?", a: ["L'Everest", "Le Mont-Blanc", "Le Kilimandjaro", "La pile de cadeaux de Noël"], f: "8 849 mètres !" },
  { q: "Quel est le plus grand océan du monde ?", a: ["Le Pacifique", "L'Atlantique", "L'océan Indien", "La piscine municipale"], f: "Il est plus grand que tous les continents réunis !" },
  { q: "Combien de pattes a une araignée ?", a: ["8", "6", "10", "4"], f: "Les insectes en ont 6 : l'araignée n'est pas un insecte !" },
  { q: "Comment s'appelle la fête du 31 décembre au soir ?", a: ["La Saint-Sylvestre", "La Saint-Nicolas", "La Chandeleur", "Halloween"], f: "Le réveillon du Nouvel An !" },
];
