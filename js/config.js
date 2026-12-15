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
];
