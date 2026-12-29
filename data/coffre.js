// Le Coffre : famille|énigme|chiffre de la réponse|explication. Un coffre prend quatre familles différentes, avec au plus une énigme de suite ou de calcul, une fois sur deux.
export default `
suite|? – 10 – 20 – 40 – 80|5|Chaque nombre est le double de celui d’avant.
suite|1 – 1 – 2 – 3 – 5 – ?|8|On additionne les deux nombres d’avant.
suite|27 – 24 – 21 – 18 – 15 – 12 – ?|9|On enlève 3 à chaque fois.
suite|81 – 27 – 9 – ? – 1|3|On divise par 3 à chaque fois.
suite|64 – 32 – 16 – ? – 4 – 2|8|On prend la moitié à chaque fois.
suite|30 – 24 – 18 – 12 – ?|6|On enlève 6 à chaque fois.
suite|1 – 4 – ? – 16 – 25 – 36|9|1 × 1, 2 × 2, 3 × 3, 4 × 4…
suite|35 – 28 – 21 – 14 – ?|7|C’est la table de 7, à l’envers.
suite|10 – 9 – 7 – 4 – ?|0|On enlève 1, puis 2, puis 3, puis 4.
suite|1 – 2 – ? – 7 – 11 – 16|4|On ajoute 1, puis 2, puis 3, puis 4…
suite|100 – 50 – 10 – 5 – ?|1|C, L, X, V et I : les chiffres romains.
suite|2 – 3 – 5 – ? – 11 – 13|7|Ce sont les nombres premiers.
suite|50 – 41 – 32 – 23 – 14 – ?|5|On enlève 9 à chaque fois.
suite|2 – 4 – 3 – 6 – 5 – 10 – ?|9|On double, on enlève 1, on double, on enlève 1…
suite|120 – 60 – 20 – ?|5|On divise par 2, puis par 3, puis par 4.
suite|1000 – 200 – 40 – ?|8|On divise par 5 à chaque fois.
suite|Lundi = 1, mercredi = 3, vendredi = 5, dimanche = ?|7|C’est la place du jour dans la semaine.
suite|? – 11 – 16 – 21 – 26|6|On ajoute 5 à chaque fois.
suite|44 – 33 – 22 – 11 – ?|0|On enlève 11 à chaque fois.
suite|96 – 48 – 24 – 12 – ?|6|On prend la moitié à chaque fois.
suite|? – 3 – 7 – 15 – 31|1|On double et on ajoute 1.
suite|9 – 1 – 8 – 2 – 7 – 3 – 6 – ?|4|Deux par deux, ils font toujours 10.
suite|12 → 3, 23 → 5, 34 → 7, 45 → ?|9|On additionne les deux chiffres : 4 + 5.
suite|71 → 6, 52 → 3, 83 → 5, 96 → ?|3|Le premier chiffre moins le deuxième : 9 − 6.
suite|un → 2, deux → 4, trois → 5, quatre → ?|6|C’est le nombre de lettres du mot.
suite|0 → 1, 6 → 1, 8 → 2, 88 → ?|4|On compte les ronds fermés dans les chiffres.
suite|? – 6 – 18 – 54 – 162|2|On multiplie par 3 à chaque fois.
suite|100 – 81 – 64 – 49 – 36 – 25 – 16 – 9 – ?|4|10 × 10, 9 × 9, 8 × 8… jusqu’à 2 × 2.
suite|? – 4 – 6 – 9 – 13 – 18|3|On ajoute 1, puis 2, puis 3, puis 4…
suite|18 – 15 – 12 – 9 – 6 – ?|3|On enlève 3 à chaque fois.
calcul|🍎 + 🍎 + 🍎 = 12 et 🍎 + 🍌 = 9. Combien vaut 🍌 ?|5|La pomme vaut 4.
calcul|🐱 + 🐱 = 14 et 🐱 − 🐭 = 5. Combien vaut 🐭 ?|2|Le chat vaut 7.
calcul|⚽ × ⚽ = 36 et ⚽ + 🏀 = 14. Combien vaut 🏀 ?|8|Le ballon de foot vaut 6.
calcul|🍕 + 🍕 = 🍔 et 🍔 + 🍕 = 9. Combien vaut 🍔 ?|6|La pizza vaut 3.
calcul|🌞 + 🌙 = 10 et 🌞 − 🌙 = 4. Combien vaut 🌙 ?|3|Le soleil vaut 7.
calcul|🐱 = 5 et 🐶 × 🐱 = 0. Combien vaut 🐶 ?|0|Un seul nombre donne zéro quand on le multiplie par 5.
calcul|🎁 = 🎈 + 🎈 et 🎈 + 🎁 = 27. Combien vaut 🎈 ?|9|Trois ballons font 27.
calcul|🍓 × 🍓 × 🍓 = 8 et 🍓 + 🍇 = 11. Combien vaut 🍇 ?|9|La fraise vaut 2.
calcul|🎲 × 🎲 = 49 et 🎲 − 🃏 = 7. Combien vaut 🃏 ?|0|Le dé vaut 7.
calcul|🚗 + 🚲 = 12 et 🚗 = 🚲 × 3. Combien vaut 🚲 ?|3|La voiture vaut 9.
calcul|Une raquette et une balle coûtent 11 € en tout. La raquette coûte 9 € de plus que la balle. Combien coûte la balle ?|1|La raquette coûte 10 € et la balle 1 €.
calcul|Une brique pèse 4 kg plus la moitié d’une brique. Combien de kilos pèse la brique ?|8|La moitié de la brique pèse 4 kg.
calcul|Un escargot est au fond d’un puits de 6 mètres. Il monte de 3 mètres le jour et redescend de 2 mètres la nuit. En combien de jours sort-il ?|4|Le quatrième jour, il part de 3 mètres et arrive en haut.
calcul|5 machines fabriquent 5 jouets en 5 minutes. Combien de minutes faut-il à 100 machines pour fabriquer 100 jouets ?|5|Chaque machine met 5 minutes par jouet.
calcul|Un fermier a 17 moutons. Tous s’échappent, sauf 9. Combien en reste-t-il ?|9|Tous sauf 9 : il en reste 9.
calcul|Un nénuphar double de taille chaque jour. Il couvre tout l’étang le 9e jour. Quel jour en couvrait-il la moitié ?|8|La veille, puisqu’il double chaque jour.
calcul|Un ruban de 10 mètres. On le coupe en morceaux de 2 mètres. Combien de coups de ciseaux ?|4|Cinq morceaux, donc quatre coups de ciseaux.
calcul|Quatre frères ont une seule sœur. Combien d’enfants y a-t-il dans la famille ?|5|Quatre garçons et une fille.
calcul|Je pense à un nombre. Je le multiplie par 3, j’enlève 6 et je trouve 15. Quel est ce nombre ?|7|15 + 6 = 21, et 21 ÷ 3 = 7.
calcul|Quel est le tiers de la moitié de 36 ?|6|La moitié fait 18, et le tiers de 18 fait 6.
calcul|Léa et Tom ont 12 ans à eux deux. Léa a deux fois l’âge de Tom. Quel âge a Tom ?|4|Tom a 4 ans et Léa 8.
calcul|Quatre amis se serrent tous la main, une seule fois chacun. Combien de poignées de main ?|6|3 + 2 + 1.
calcul|Un bus roule avec 12 passagers. 5 descendent, 3 montent, puis la moitié du bus descend. Combien en reste-t-il ?|5|12 − 5 + 3 = 10, et la moitié fait 5.
calcul|Une pizza a 8 parts. Vous en mangez un quart, un ami en mange la moitié. Combien de parts reste-t-il ?|2|8 − 2 − 4.
calcul|Dans une course, vous doublez la personne qui est deuxième. À quelle place êtes-vous ?|2|Vous prenez sa place.
calcul|Combien font 3 + 3 × 2 ?|9|La multiplication passe d’abord : 3 + 6.
calcul|Combien font 12 − 4 × 3 ?|0|La multiplication passe d’abord : 12 − 12.
calcul|Je pense à un nombre. Je l’ajoute à lui-même et j’enlève 1. Je trouve 13. Quel est ce nombre ?|7|7 + 7 − 1 = 13.
calcul|Une mamie a 3 fils. Chaque fils a 2 enfants. Combien de petits-enfants a-t-elle ?|6|3 × 2.
calcul|Il est 10 heures. Le train part dans une demi-heure et arrive à 14 h 30. Combien d’heures dure le voyage ?|4|De 10 h 30 à 14 h 30.
mots|Combien de voyelles dans « OISEAU » ?|5|O, I, E, A et U.
mots|Combien de lettres différentes dans « BANANE » ?|4|B, A, N et E.
mots|Combien de fois la lettre S dans « ASSAISONNEMENT » ?|3|Deux au début, une au milieu.
mots|Combien de fois la lettre A dans « ABRACADABRA » ?|5|Une lettre sur deux, ou presque.
mots|Combien de fois la lettre I dans « INDIVISIBILITÉ » ?|6|INDIVISIBILITÉ : il y en a six.
mots|Combien de mots contient cette question ?|6|Combien, de, mots, contient, cette, question.
mots|Quel chiffre se cache dans le mot « HUITRE » ?|8|HUIT, puis RE.
mots|Quel chiffre se cache dans le mot « LUNDI » ?|1|L, UN, DI.
mots|Quel chiffre se cache dans le mot « SEPTEMBRE » ?|7|SEPT, puis EMBRE.
mots|Remettez ces lettres dans l’ordre pour lire un chiffre : X I S|6|SIX.
mots|Remettez ces lettres dans l’ordre pour lire un chiffre : T H I U|8|HUIT.
mots|Remettez ces lettres dans l’ordre pour lire un chiffre : R E T A U Q|4|QUATRE.
mots|Remettez ces lettres dans l’ordre pour lire un chiffre : U X E D|2|DEUX.
mots|Remettez ces lettres dans l’ordre pour lire un chiffre : R O Z E|0|ZÉRO.
mots|C’est le contraire de « vieux », et c’est aussi un chiffre.|9|Neuf, comme un objet neuf.
mots|Combien de lettres de l’alphabet y a-t-il entre le D et le K, sans les compter ?|6|E, F, G, H, I et J.
mots|A vaut 1, B vaut 2, C vaut 3… Combien vaut H ?|8|H est la huitième lettre.
mots|A vaut 1, B vaut 2, C vaut 3… Combien vaut B + E ?|7|2 + 5.
mots|En chiffres romains, combien font VII − III ?|4|7 − 3.
mots|En chiffres romains, combien font XV ÷ V ?|3|15 ÷ 5.
mots|Combien de traits droits faut-il pour écrire un E majuscule ?|4|Un debout et trois couchés.
mots|Un réveil affiche les heures avec des petites barres lumineuses. Combien de barres pour un 8 ?|7|Toutes les barres sont allumées.
mots|Un réveil affiche les heures avec des petites barres lumineuses. Combien de barres pour un 1 ?|2|Les deux barres de droite.
mots|Mettez un 6 la tête en bas. Quel chiffre voyez-vous ?|9|Le 6 devient un 9.
mots|Combien de lettres dans le mot « chiffre » ?|7|C, H, I, F, F, R, E.
mots|Quel chiffre s’écrit avec deux lettres seulement ?|1|Un.
mots|On range les chiffres de zéro à neuf dans l’ordre alphabétique. Lequel vient en premier ?|5|Cinq, juste avant deux.
mots|On range les chiffres de zéro à neuf dans l’ordre alphabétique. Lequel vient en dernier ?|0|Zéro, à cause du Z.
mots|Sur le clavier d’un téléphone, quel chiffre partage sa touche avec J, K et L ?|5|A, B, C sont sur le 2, D, E, F sur le 3…
mots|On écrit tous les nombres de 1 à 20. Combien de fois écrit-on le chiffre 2 ?|3|Dans 2, 12 et 20.
savoir|Combien de pattes a une araignée ?|8|Les insectes, eux, en ont six.
savoir|Combien de cœurs a une pieuvre ?|3|Deux pour les branchies, un pour le reste du corps.
savoir|Combien de cordes a un violon ?|4|Sol, ré, la et mi.
savoir|Combien de lunes tournent autour de Vénus ?|0|Vénus et Mercure n’en ont aucune.
savoir|Combien de lunes tournent autour de Mars ?|2|Phobos et Déimos.
savoir|Combien de planètes y a-t-il dans le Système solaire ?|8|Pluton n’en fait plus partie depuis 2006.
savoir|Combien d’anneaux sur le drapeau olympique ?|5|Bleu, noir, rouge, jaune et vert.
savoir|Combien de côtés a un panneau stop ?|8|C’est un octogone.
savoir|Combien de personnes d’une équipe de handball jouent en même temps sur le terrain ?|7|Six joueurs et le gardien.
savoir|Combien de joueurs d’une équipe de basket sont sur le terrain en même temps ?|5|En 3 contre 3, c’est une autre discipline.
savoir|Combien de boules de cristal faut-il réunir dans Dragon Ball ?|7|Elles font apparaître le dragon Shenron.
savoir|Combien d’étoiles sur le drapeau de la Chine ?|5|Une grande et quatre petites.
savoir|Combien de cases a une grille de morpion ?|9|Trois lignes de trois.
savoir|Combien de touches noires y a-t-il entre un do et le do suivant, sur un piano ?|5|Deux, puis trois.
savoir|Combien de films dans la saga Harry Potter, avec Daniel Radcliffe ?|8|Le dernier livre a été coupé en deux films.
savoir|Combien de doigts a Mickey à chaque main ?|4|C’était plus facile à dessiner.
savoir|Combien de bosses a un dromadaire ?|1|Le chameau en a deux.
savoir|Combien de pattes a une fourmi ?|6|Comme tous les insectes.
savoir|Combien de vertèbres une girafe a-t-elle dans le cou ?|7|Comme nous, mais beaucoup plus longues.
savoir|Combien de fantômes poursuivent Pac-Man dans le jeu d’origine ?|4|Blinky, Pinky, Inky et Clyde.
savoir|Combien de points vaut un essai au rugby à XV ?|5|Et deux de plus s’il est transformé.
savoir|Combien de zéros dans un milliard ?|9|1 000 000 000.
savoir|Combien de zéros dans un million ?|6|1 000 000.
savoir|Combien de couleurs sur un Rubik’s Cube ?|6|Une par face.
savoir|Combien de trous a une boule de bowling, d’habitude ?|3|Pour le pouce, le majeur et l’annulaire.
savoir|Combien de nains vivent avec Blanche-Neige ?|7|Prof, Grincheux, Joyeux, Timide, Atchoum, Dormeur et Simplet.
savoir|Combien de dames y a-t-il dans un jeu de 52 cartes ?|4|Judith, Rachel, Argine et Pallas.
savoir|Combien de rennes tirent le traîneau du père Noël, avec Rodolphe ?|9|Huit rennes, et Rodolphe devant avec son nez rouge.
savoir|Combien de personnes dans un quatuor ?|4|Trois pour un trio, cinq pour un quintette.
savoir|À la naissance, combien de dents a un bébé, presque toujours ?|0|La première sort vers six mois.
savoir|Combien de personnes ont marché sur Mars ?|0|Seuls des robots y sont allés.
suite|45 – 36 – 27 – 18 – ?|9|La table de 9, à l'envers.
suite|1 – 3 – ? – 7 – 9|5|Les nombres impairs.
suite|20 – 17 – 14 – 11 – 8 – ?|5|On enlève 3 à chaque fois.
suite|64 – 49 – 36 – 25 – 16 – ?|9|8 × 8, 7 × 7, 6 × 6… et 3 × 3.
suite|0 – 1 – 3 – ? – 10 – 15|6|On ajoute 1, puis 2, puis 3, puis 4…
suite|625 – 125 – 25 – ? – 1|5|On divise par 5 à chaque fois.
calcul|🍓 + 🍓 + 🍓 = 15 et 🍓 + 🍋 = 7. Combien vaut 🍋 ?|2|La fraise vaut 5.
calcul|🚗 + 🚗 = 16 et 🚗 − 🚲 = 5. Combien vaut 🚲 ?|3|La voiture vaut 8.
calcul|🐶 × 🐶 = 49 et 🐶 + 🐰 = 13. Combien vaut 🐰 ?|6|Le chien vaut 7.
calcul|🎈 + 🎈 + 🎈 + 🎈 = 12 et 🎁 = 🎈 × 3. Combien vaut 🎁 ?|9|Le ballon vaut 3.
calcul|🌵 − 🌸 = 4 et 🌸 + 🌸 = 6. Combien vaut 🌵 ?|7|La fleur vaut 3.
calcul|🍩 × 🍪 = 12 et 🍩 = 3. Combien vaut 🍪 ?|4|3 × 4.
calcul|J'ai 10 bonbons. J'en mange 3, j'en donne 2, et on m'en rend 1. Combien m'en reste-t-il ?|6|10 − 3 − 2 + 1.
mots|Combien de voyelles dans « ORDINATEUR » ?|5|O, I, A, E et U.
mots|Combien de fois la lettre E dans « EXTRÊMEMENT », accents compris ?|4|Un au début, un ê, et deux vers la fin.
mots|Quel chiffre se cache dans le mot « TROISIÈME » ?|3|TROIS, puis IÈME.
mots|Combien de lettres dans le mot « ordinateur », sans compter les voyelles ?|5|R, D, N, T et R.
mots|A vaut 1, B vaut 2, C vaut 3… Combien vaut C + D ?|7|3 + 4.
mots|En chiffres romains, combien font IX − II ?|7|9 − 2.
mots|Combien de jours de la semaine contiennent la lettre R ?|3|Mardi, mercredi et vendredi.
mots|Combien de mois de l'année commencent par la lettre J ?|3|Janvier, juin et juillet.
mots|Combien de couleurs du drapeau français contiennent la lettre L ?|2|Bleu et blanc.
savoir|Combien de pattes a un scorpion, sans compter ses pinces ?|8|C'est un cousin des araignées.
savoir|Combien d'étages, visités par le public, compte la tour Eiffel ?|3|Le dernier est tout en haut, à 276 mètres.
savoir|Combien de couleurs a l'arc-en-ciel, d'après la tradition ?|7|Newton en voulait sept, comme les notes de musique.
savoir|Combien de cordes a une basse électrique classique ?|4|Deux de moins qu'une guitare.
savoir|Combien de cavaliers a chaque joueur au début d'une partie d'échecs ?|2|Un de chaque côté, juste après les tours.
savoir|Combien de joueurs dans une équipe de volley sur le terrain ?|6|Trois devant, trois derrière.
savoir|Combien de lunes a la Terre ?|1|Et c'est déjà beaucoup de poèmes.
savoir|Combien de bras a une pieuvre ?|8|Et trois cœurs, mais ce n'était pas la question.
savoir|Combien d'as y a-t-il dans un jeu de cartes ?|4|Trèfle, carreau, cœur et pique.
savoir|Combien de membres comptait le groupe ABBA ?|4|Deux couples, puis deux divorces.
savoir|Combien de sabots a un cheval ?|4|Un par patte. Il marche sur l'ongle d'un seul doigt.
savoir|Combien d'actes compte « Le Bourgeois gentilhomme » de Molière ?|5|Et des danses entre chaque.
savoir|Combien d'yeux a un cyclope ?|1|Au milieu du front. Pas de deuxième chance.
trou|Complétez : « Le … Élément », le film de Luc Besson.|5|Le Cinquième Élément, avec Bruce Willis et Milla Jovovich.
trou|Complétez : « Les … Fantastiques », les super-héros.|4|La Chose, la Torche, Mr Fantastique et la Femme invisible.
trou|Complétez : « Les … Samouraïs », le film de Kurosawa.|7|Hollywood en a fait un western : Les Sept Mercenaires.
trou|Complétez : « … Hommes et un couffin ».|3|Trois célibataires et un bébé devant la porte.
trou|Complétez : « … Mariages et un enterrement ».|4|Avec Hugh Grant, toujours en retard.
trou|Complétez : « … Mile », le film avec Eminem.|8|8 Mile est une route de Détroit.
trou|Complétez : « Le … Sens », avec Bruce Willis et l’enfant qui voit des morts.|6|Sixième Sens. Chut, on ne raconte pas la fin.
trou|Complétez : « Les … Salopards », le western de Tarantino.|8|Huit personnes coincées dans un chalet, et pas très gentilles.
trou|Complétez : « Alien, le …e passager ».|8|Ils étaient sept à bord.
trou|Complétez : « Le Club des … », les livres d’Enid Blyton.|5|Quatre enfants et le chien Dagobert.
trou|Complétez : « Jamais … sans trois ».|2|Ce qui arrive deux fois arrivera une troisième.
trou|Complétez : « Couper les cheveux en … ».|4|Se compliquer la vie pour un détail.
trou|Complétez : « Tourner … fois sa langue dans sa bouche ».|7|Avant de parler, paraît-il.
trou|Complétez : « Faire d’une pierre … coups ».|2|Un seul geste, deux résultats.
trou|Complétez : « Haut comme … pommes ».|3|Tout petit, donc.
trou|Complétez : « Être assis entre … chaises ».|2|Ne pas savoir où se mettre.
trou|Complétez : « Dire à quelqu’un ses … vérités ».|4|Lui dire tout ce qu’on pense de lui.
trou|Complétez : « Un tiens vaut mieux que … tu l’auras ».|2|C’est la morale d’une fable de La Fontaine, Le Petit Poisson et le Pêcheur.
trou|Complétez : « Se mettre sur son trente-et-… ».|1|Sortir ses plus beaux habits.
trou|Complétez : « Les … Cents Coups », le film de François Truffaut.|4|Faire les quatre cents coups, c’est enchaîner les bêtises.
trou|Complétez : « Les bottes de … lieues ».|7|Celles que le Petit Poucet vole à l’ogre.
trou|Complétez : « Être au …e ciel ».|7|Au septième ciel, tout va bien.
trou|Complétez : « Nous partîmes … cents, mais par un prompt renfort… »|5|C’est dans Le Cid : ils arrivent à trois mille.
trou|Complétez : « Se ressembler comme … gouttes d’eau ».|2|Impossible de les distinguer.
trou|Complétez : « Les … Mercenaires », le western de 1960.|7|C’est la version américaine des Sept Samouraïs.
ecran|Combien d’amis forment la bande de la série Friends ?|6|Rachel, Monica, Phoebe, Ross, Chandler et Joey.
ecran|Combien de Tortues Ninja ?|4|Leonardo, Michelangelo, Donatello et Raphael.
ecran|Combien de Teletubbies ?|4|Tinky Winky, Dipsy, Laa-Laa et Po.
ecran|Combien de Totally Spies ?|3|Sam, Clover et Alex.
ecran|Combien de Dalton poursuivent Lucky Luke ?|4|Joe, William, Jack et Averell.
ecran|Combien de neveux vivent chez Donald ?|3|Riri, Fifi et Loulou.
ecran|Combien de maisons à l’école de Poudlard ?|4|Gryffondor, Serpentard, Serdaigle et Poufsouffle.
ecran|Combien de joueurs dans une équipe de Quidditch ?|7|Trois poursuiveurs, deux batteurs, un gardien et un attrapeur.
ecran|Combien de frères a Ron Weasley ?|5|Bill, Charlie, Percy, Fred et George. Et une sœur, Ginny.
ecran|Combien d’enfants ont Homer et Marge Simpson ?|3|Bart, Lisa et Maggie.
ecran|Combien d’yeux a Bob, le monstre vert de Monstres et Cie ?|1|Un seul, mais très grand.
ecran|Combien de pierres faut-il à Thanos pour compléter son gant ?|6|Espace, Esprit, Réalité, Pouvoir, Temps et Âme.
ecran|Combien de vœux accorde le génie d’Aladdin ?|3|Et interdiction d’en demander d’autres avec.
ecran|Combien de saisons compte la série Game of Thrones ?|8|La dernière date de 2019.
ecran|Combien de saisons compte la série Breaking Bad ?|5|De 2008 à 2013.
ecran|Combien de films dans la saga Retour vers le futur ?|3|1985, 1989 et 1990.
ecran|Combien de sœurs sont sorcières au début de la série Charmed ?|3|Prue, Piper et Phoebe.
ecran|Combien de Drôles de dames travaillent pour Charlie, dans la série ?|3|On entend Charlie, mais on ne voit jamais son visage.
ecran|Combien de Power Rangers au tout début de la première série ?|5|Rouge, bleu, jaune, rose et noir. Le vert arrive après.
ecran|Combien de volumes pour le film Kill Bill ?|2|Sortis en 2003 et 2004.
ecran|Dans Le Seigneur des Anneaux, combien d’anneaux reçoivent les rois des Elfes ?|3|Sept vont aux Nains et neuf aux Hommes.
ecran|Combien de Pokémon au maximum dans l’équipe d’un dresseur ?|6|Les autres attendent dans le PC.
ecran|Combien de héros forment les Avengers dans le tout premier film ?|6|Iron Man, Captain America, Thor, Hulk, Black Widow et Œil-de-faucon.
conte|Combien de petits cochons construisent leur maison ?|3|En paille, en bois et en briques.
conte|Combien d’ours vivent dans la maison où entre Boucle d’or ?|3|Et le bol du petit ours est juste à la bonne température.
conte|Combien de demi-sœurs a Cendrillon ?|2|Chez Disney, elles s’appellent Anastasie et Javotte.
conte|Combien de bonnes fées élèvent la Belle au bois dormant, chez Disney ?|3|Flora, Pâquerette et Pimprenelle.
conte|Avec d’Artagnan, combien sont les Trois Mousquetaires ?|4|Athos, Porthos, Aramis, et lui.
conte|Combien d’enfants dans la famille du Petit Poucet, en le comptant ?|7|Sept garçons, tous abandonnés dans la forêt.
conte|Combien de chèvres monsieur Seguin a-t-il perdues avant Blanquette ?|6|Toutes mangées par le loup. Blanquette est la septième.
conte|Combien de chevreaux le loup veut-il manger, dans le conte des frères Grimm ?|7|« Le Loup et les Sept Chevreaux ».
conte|Combien de pantoufles de verre Cendrillon perd-elle dans l’escalier ?|1|Elle garde l’autre, et ça lui sera bien utile.
conte|Dans la comptine « 1, 2, 3, nous irons au bois », à quel chiffre commence-t-on à cueillir des cerises ?|4|« 4, 5, 6, cueillir des cerises ».
musique|Combien de Beatles ?|4|John, Paul, George et Ringo.
musique|Combien de Spice Girls, au complet ?|5|Victoria, Mel B, Mel C, Emma et Geri.
musique|Combien de musiciens derrière les casques de Daft Punk ?|2|Thomas Bangalter et Guy-Manuel de Homem-Christo.
musique|Combien de membres dans le groupe de K-pop BTS ?|7|Ils ont tous fait leur service militaire.
musique|Combien de chanteuses dans Blackpink ?|4|Jennie, Rosé, Lisa et Jisoo.
musique|Combien de musiciens dans le groupe Queen, avec Freddie Mercury ?|4|Avec Brian May, Roger Taylor et John Deacon.
musique|Combien de cordes a une guitare classique ?|6|Mi, la, ré, sol, si, mi.
musique|Combien de cordes a un ukulélé ?|4|Une petite guitare avec deux cordes de moins.
musique|Combien de notes de musique, de do à si ?|7|Do, ré, mi, fa, sol, la, si.
musique|Combien de lignes sur une portée de musique ?|5|Et quatre espaces entre elles.
musique|Une ronde dure aussi longtemps que combien de noires ?|4|Deux blanches, ou quatre noires.
musique|Combien de pistons a une trompette ?|3|Avec trois doigts, on joue toutes les notes.
musique|Combien de temps dans une mesure de valse ?|3|Un, deux, trois, un, deux, trois…
musique|Complétez : « The Jackson … », le groupe des frères de Michael.|5|Michael avait 11 ans quand « I Want You Back » est numéro un.
musique|Complétez : « Maroon … », le groupe de « Moves Like Jagger ».|5|Le groupe n’a jamais voulu dire d’où vient son nom.
musique|Complétez : « U… », le groupe de Bono.|2|C’est aussi le nom d’un avion espion.
musique|Combien de saisons Vivaldi a-t-il mises en musique ?|4|Quatre concertos pour violon.
musique|Combien de filles dans L5, le groupe sorti d’une émission de télé ?|5|Le nom du groupe aidait un peu.
musique|Combien de garçons dans le groupe 2 Be 3 ?|3|Filip, Adel et Frank.
musique|Combien de pédales a un piano à queue, le plus souvent ?|3|La plus utilisée est celle de droite.
sport|Combien de points vaut un panier marqué de très loin, au basket ?|3|Il faut tirer derrière la grande ligne.
sport|Combien de points vaut un lancer franc réussi, au basket ?|1|Personne n’a le droit de gêner le tireur.
sport|Combien de points rapporte la transformation d’un essai, au rugby ?|2|L’essai en rapporte déjà cinq.
sport|Combien de tournois forment le Grand Chelem, au tennis ?|4|Melbourne, Roland-Garros, Wimbledon et New York.
sport|Combien de cartons jaunes faut-il pour être expulsé d’un match de foot ?|2|Le deuxième devient rouge.
sport|Combien de sports dans un triathlon ?|3|Natation, vélo et course à pied.
sport|Combien d’épreuves dans un heptathlon ?|7|Hepta veut dire sept en grec.
sport|Combien de joueurs d’une équipe de hockey sur glace jouent en même temps, avec le gardien ?|6|Ils se remplacent sans arrêt, sans stopper le jeu.
sport|Combien de joueurs d’une équipe de water-polo sont dans l’eau, avec le gardien ?|7|Et personne n’a le droit de toucher le fond, sauf le gardien.
sport|Combien de marches sur un podium classique ?|3|Or, argent, bronze.
sport|Au tennis, combien de sets un homme doit-il gagner pour remporter un match à Roland-Garros ?|3|Les femmes doivent en gagner deux.
sport|À la pétanque, en un contre un, combien de boules a chaque joueur ?|3|En équipe de trois, c’est deux chacun.
sport|Combien de nageurs se relaient dans un 4 × 100 mètres ?|4|Quatre fois un, ça fait quatre.
sport|Au baseball, combien de balles manquées faut-il pour être éliminé ?|3|« Three strikes, you’re out! »
sport|Combien de périodes dans un match de hockey sur glace ?|3|Trois fois vingt minutes.
sport|Quel numéro porte le plus souvent un gardien de but titulaire, au foot ?|1|Le 10 est pour le meneur de jeu.
sport|Au rugby, combien de points vaut une pénalité réussie ?|3|Comme un drop.
jeu|Combien de faces a un dé classique ?|6|C’est un cube.
jeu|Sur un dé, combien font deux faces opposées additionnées ?|7|6 et 1, 5 et 2, 4 et 3.
jeu|Combien de gares au Monopoly ?|4|Montparnasse, de Lyon, du Nord et Saint-Lazare, dans la version française.
jeu|Combien de cartes reçoit chaque joueur au début d’une partie de Uno ?|7|Et quand il en reste une, il faut le crier.
jeu|Combien de couleurs dans un jeu de Uno ?|4|Rouge, jaune, vert et bleu.
jeu|Combien de couleurs de camemberts au Trivial Pursuit ?|6|Bleu, rose, jaune, marron, vert et orange, dans l’édition d’origine.
jeu|Complétez le nom du jeu : « Puissance … ».|4|Quatre jetons alignés, et c’est gagné.
jeu|Combien de personnes dans chaque famille, au jeu des 7 familles ?|6|Grand-père, grand-mère, père, mère, fils et fille.
jeu|Combien de lettres a-t-on sur son chevalet, au Scrabble ?|7|Les poser toutes d’un coup rapporte 50 points de plus.
jeu|Combien de pions a chaque joueur au début d’une partie d’échecs ?|8|Toute une rangée.
jeu|Combien de dés lance-t-on au Yahtzee ?|5|Cinq dés pareils, c’est le Yahtzee.
jeu|Combien de cartes a chaque joueur, à la belote ?|8|32 cartes pour quatre joueurs.
jeu|Combien de suspects au Cluedo d’origine ?|6|Moutarde, Rose, Violet, Olive, Leblanc et Pervenche.
jeu|Combien de petits carrés forment chaque pièce de Tetris ?|4|Tetra veut dire quatre en grec.
jeu|Combien de cases occupe le porte-avions, à la bataille navale ?|5|C’est le plus gros bateau du jeu.
jeu|Combien de cartes a chaque joueur en main, au poker Texas Hold’em ?|2|Les cinq autres sont sur la table, pour tout le monde.
jeu|Combien de lignes a une grille de sudoku ?|9|Neuf lignes, neuf colonnes et neuf carrés.
jeu|Au début du tout premier jeu Pokémon, combien de Pokémon vous propose-t-on pour en choisir un ?|3|Bulbizarre, Salamèche et Carapuce.
animal|Combien d’ailes a une abeille ?|4|Deux grandes et deux petites, accrochées ensemble.
animal|Combien d’ailes a une mouche ?|2|C’est même à ça qu’on la reconnaît.
animal|Combien d’ailes a un papillon ?|4|Deux devant, deux derrière.
animal|Combien de bosses a un chameau ?|2|Une de plus que le dromadaire.
animal|Combien de bras a une étoile de mer, le plus souvent ?|5|Et si elle en perd un, il repousse.
animal|Combien de cornes a un tricératops ?|3|Tri, comme trois.
animal|Combien de cornes a une licorne ?|1|Et elle brille, évidemment.
animal|Combien de poches a l’estomac d’une vache ?|4|La panse, le bonnet, le feuillet et la caillette.
animal|Combien de doigts a une autruche à chaque pied ?|2|La plupart des oiseaux en ont trois ou quatre.
animal|Combien de feuilles a un trèfle porte-bonheur ?|4|Il y en a un sur plusieurs milliers.
animal|Combien de pattes a un serpent ?|0|Mais le python garde deux petites griffes, souvenir de ses ancêtres.
animal|Combien de points a la coccinelle la plus courante de nos jardins ?|7|Le nombre de points ne donne pas son âge.
animal|Combien de cornes a un rhinocéros d’Afrique ?|2|Celui d’Inde n’en a qu’une.
animal|Combien d’antennes a un escargot, grandes et petites ?|4|Ses yeux sont au bout des deux grandes.
animal|Combien de doigts a un tyrannosaure à chaque main ?|2|Au bout de deux bras ridicules.
animal|Combien de griffes a un chat à chaque patte avant ?|5|Quatre seulement à l’arrière.
corps|Combien de sens avons-nous, d’après la liste classique ?|5|La vue, l’ouïe, l’odorat, le goût et le toucher.
corps|Combien de doigts à chaque main ?|5|Vérifiez, on attend.
corps|Combien de canines a un adulte ?|4|Deux en haut, deux en bas.
corps|Combien d’incisives a un adulte ?|8|Quatre en haut, quatre en bas.
corps|Combien de cavités dans un cœur humain ?|4|Deux oreillettes et deux ventricules.
corps|Combien de dents de sagesse, quand elles poussent toutes ?|4|Certaines personnes n’en ont jamais.
corps|Combien de reins a presque tout le monde ?|2|On peut très bien vivre avec un seul.
corps|Combien de mois dure une grossesse, à peu près ?|9|Pour une éléphante, c’est presque deux ans.
corps|Combien d’osselets dans chaque oreille ?|3|Le marteau, l’enclume et l’étrier.
corps|Combien de groupes sanguins, sans compter les plus et les moins ?|4|A, B, AB et O.
corps|Combien de phalanges a le pouce ?|2|Les autres doigts en ont trois.
monde|Combien de pays touchent le Portugal ?|1|L’Espagne, et c’est tout.
monde|Combien de côtés a un hexagone, le surnom de la France ?|6|Trois côtés donnent sur la mer.
monde|Combien de pointes sur la couronne de la statue de la Liberté ?|7|On dit souvent que c’est pour les sept continents.
monde|Combien de départements en Bretagne ?|4|Finistère, Morbihan, Côtes-d’Armor et Ille-et-Vilaine.
monde|Combien de départements en Corse ?|2|2A et 2B.
monde|Combien de grandes pyramides à Gizeh ?|3|Khéops, Khéphren et Mykérinos.
monde|Combien de côtés a le Pentagone, à Washington ?|5|Penta veut dire cinq en grec.
monde|Combien de nations forment le Royaume-Uni ?|4|Angleterre, Écosse, pays de Galles et Irlande du Nord.
monde|Sur combien de collines Rome a-t-elle été bâtie ?|7|C’est ce que dit la légende.
monde|Combien de pays dans le Benelux ?|3|Belgique, Pays-Bas (Nederland) et Luxembourg.
monde|Combien de présidents sculptés sur le mont Rushmore ?|4|Washington, Jefferson, Roosevelt et Lincoln.
monde|Combien de lettres dans le panneau HOLLYWOOD ?|9|Avant 1949, il y en avait treize : HOLLYWOODLAND.
monde|Combien de Grands Lacs en Amérique du Nord ?|5|Supérieur, Michigan, Huron, Érié et Ontario.
monde|Combien de feuilles sur le drapeau du Canada ?|1|Une feuille d’érable.
monde|Combien de points cardinaux ?|4|Nord, sud, est, ouest.
monde|Combien de grands quartiers, les « boroughs », à New York ?|5|Manhattan, Brooklyn, Queens, le Bronx et Staten Island.
monde|Combien de couleurs sur le drapeau italien ?|3|Vert, blanc, rouge.
monde|Combien de fuseaux horaires officiels en Chine ?|1|Tout le pays vit à l’heure de Pékin.
histoire|Combien de femmes a épousées Henri VIII d’Angleterre ?|6|Il en a fait exécuter deux.
histoire|Sous quelle République vit la France aujourd’hui ?|5|La Cinquième, depuis 1958.
histoire|Combien de Rois mages ?|3|Melchior, Gaspard et Balthazar.
histoire|Combien de péchés capitaux ?|7|Et la gourmandise en fait partie.
histoire|Combien de Merveilles du monde antique ?|7|Une seule est encore debout : la pyramide de Khéops.
histoire|Combien d’hommes ont marché sur la Lune pendant la mission Apollo 11 ?|2|Armstrong et Aldrin. Collins, lui, est resté en orbite.
histoire|Combien d’évangiles dans le Nouveau Testament ?|4|Matthieu, Marc, Luc et Jean.
histoire|Combien de piliers dans l’islam ?|5|Le ramadan est l’un d’eux.
histoire|Combien de bougies sur une couronne de l’Avent ?|4|Une par dimanche avant Noël.
histoire|Combien de branches a le chandelier de Hanouka ?|9|Une par soir de fête, et une pour allumer les autres.
histoire|Combien de guerres mondiales au XXe siècle ?|2|1914-1918 et 1939-1945.
date|Le mur de Berlin est tombé en 198…|9|Le 9 novembre 1989.
date|On a marché sur la Lune en 196…|9|Le 21 juillet 1969, à l’heure française.
date|La Révolution française commence en 178…|9|Avec la prise de la Bastille, le 14 juillet.
date|L’armistice de la Première Guerre mondiale est signé le 11 novembre 191…|8|À 5 heures et quart du matin, dans un wagon.
date|Le Débarquement en Normandie a eu lieu en 194…|4|Le 6 juin 1944.
date|On paie en euros, en pièces et en billets, depuis janvier 200…|2|Un euro valait 6,55957 francs.
date|Le Titanic a coulé en 191…|2|Dans la nuit du 14 au 15 avril.
date|Les Bleus de Zidane gagnent la Coupe du monde en 199…|8|3-0 contre le Brésil.
date|La tour Eiffel est inaugurée en 188…|9|Elle devait être démontée au bout de vingt ans.
date|Johnny Hallyday nous a quittés en 201…|7|Le 5 décembre 2017.
date|Le premier iPhone est sorti en 200…|7|En France, il arrive en novembre.
date|Notre-Dame de Paris a brûlé en 201…|9|Elle a rouvert en décembre 2024.
date|Le premier confinement a commencé en mars 202…|0|Avec une attestation pour aller acheter son pain.
date|Lady Diana est morte en 199…|7|Le 31 août, à Paris.
date|François Mitterrand est élu président pour la première fois en 198…|1|Le 10 mai.
date|Christophe Colomb arrive en Amérique en 149…|2|Il se croyait près des Indes.
date|La bataille de Marignan, c’est en 151…|5|La date que tout le monde retient.
date|Michael Jackson est mort en 200…|9|Le 25 juin 2009.
date|La catastrophe de Tchernobyl a eu lieu en 198…|6|Le 26 avril.
date|La grande canicule qui a marqué la France, c’est l’été 200…|3|En août 2003.
date|Facebook est né en 200…|4|Dans une chambre d’étudiant, à Harvard.
date|Les Jeux olympiques d’été sont revenus à Paris en 202…|4|Cent ans après ceux de 1924.
vie|Quel chiffre commence tous les numéros de téléphone français à dix chiffres ?|0|Remplacé par +33 depuis l’étranger.
vie|Le numéro d’urgence européen, c’est le 11…|2|Il marche dans toute l’Union européenne.
vie|Pour appeler les pompiers, on fait le 1…|8|Et le 15 pour le SAMU.
vie|Pour appeler la police, on fait le 1…|7|En cas d’urgence seulement.
vie|Pour appeler le SAMU, on fait le 1…|5|Le numéro existe depuis la fin des années 70.
vie|Combien de roues a un tricycle ?|3|C’est écrit dedans.
vie|Combien de couleurs a un feu de circulation ?|3|Rouge, orange, vert.
vie|Combien de pièces différentes en euros ?|8|De 1 centime à 2 euros.
vie|Combien de chiffres dans un code postal français ?|5|Les deux premiers sont ceux du département, presque toujours.
vie|Combien de chiffres dans le code d’une carte bancaire ?|4|Ne le dites pas à voix haute.
vie|Combien de points sur un permis de conduire tout neuf ?|6|Un permis complet en a douze.
vie|Combien d’étoiles au maximum au guide Michelin ?|3|À l’origine, c’était un guide pour vendre des pneus.
vie|Combien d’ingrédients principaux dans un quatre-quarts ?|4|Farine, sucre, beurre et œufs, à poids égal.
vie|Combien de mois dans un trimestre ?|3|Il y a quatre trimestres dans l’année.
vie|Combien de jours dans une semaine ?|7|Dont cinq bien trop longs.
vie|Combien de quarts d’heure dans une heure ?|4|Le quart d’heure de retard ne compte pas.
vie|Combien de saisons dans une année ?|4|Parfois toutes le même jour, en Bretagne.
marque|Combien d’anneaux dans le logo d’Audi ?|4|Un par marque réunie en 1932.
marque|Combien de bandes dans le logo d’Adidas ?|3|La marque aux trois bandes.
marque|Combien de branches a l’étoile de Mercedes ?|3|Pour la terre, l’eau et l’air.
marque|Combien de chevrons dans le logo de Citroën ?|2|Ils rappellent les dents d’un engrenage.
marque|Combien de barres dans un paquet de Twix classique ?|2|Une pour partager. Ou pas.
marque|Combien de barres dans un Kit Kat classique ?|4|On les casse une par une.
marque|Quel est le numéro du parfum le plus célèbre de Chanel ?|5|Marilyn Monroe disait dormir avec.
marque|Complétez le nom de la limonade : « … Up ».|7|Elle date de 1929.
marque|D’après leur nom anglais, à partir de quelle heure mange-t-on les After Eight ?|8|After eight : après huit heures.
marque|Combien de carrés de couleur dans l’ancien logo de Windows ?|4|Rouge, vert, bleu et jaune.
marque|Combien de losanges dans le logo de Mitsubishi ?|3|Mitsu veut dire trois en japonais.
marque|Combien d’étoiles dans le logo de Subaru ?|6|C’est la constellation des Pléiades.
marque|Combien de lettres dans le logo Google ?|6|De quatre couleurs différentes.
`;
