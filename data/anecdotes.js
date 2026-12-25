// Le petit mot du maître du jeu pour les banques qui n'ont pas de place pour lui : réponse|ce qu'on peut raconter
const L = t => Object.fromEntries(t.trim().split('\n').map(l => l.split('|')).filter(l => l[1]));
export default {
  indices: L(`
Cléopâtre|Une légende dit qu'elle s'est fait livrer à César cachée dans un tapis, ou un grand sac.
Léonard de Vinci|Il était végétarien, gaucher, et il finissait rarement ce qu'il commençait.
Marie Curie|Première femme prix Nobel, et la seule à l'avoir eu dans deux sciences différentes. Ses carnets se consultent encore avec des gants.
Louis XVI|Le 14 juillet 1789, il a écrit « Rien » dans son carnet. C'était son carnet de chasse : il n'avait rien attrapé.
Jeanne d'Arc|Elle avait environ 17 ans quand elle a pris la tête d'une armée, et n'a sans doute jamais tué personne.
Nelson Mandela|En prison, il n'a eu droit, au début, qu'à une visite tous les six mois.
Charles de Gaulle|Le 22 août 1962, 14 balles ont touché sa DS. Elle a roulé quand même, pneus crevés.
Freddie Mercury|En tournée, il téléphonait à ses chats.
Édith Piaf|Le boxeur, c'était Marcel Cerdan, mort en avion en venant la rejoindre. Elle a écrit pour lui « L'Hymne à l'amour ».
Beyoncé|C'est l'artiste qui a gagné le plus de Grammy Awards de l'histoire.
Daft Punk|Leur nom vient d'une mauvaise critique : un journal anglais avait traité leur musique de « punk idiot ».
Céline Dion|Elle a battu le Royaume-Uni d'un seul point à l'Eurovision, en 1988.
Marilyn Monroe|Elle a aussi monté sa propre société de production, ce que personne n'osait à l'époque.
Louis de Funès|Il est devenu une star à presque 50 ans. Dans son jardin, il y a maintenant une rose à son nom.
Leonardo DiCaprio|Sa mère a senti le premier coup de pied devant un tableau de Léonard de Vinci. D'où le prénom.
Dark Vador|Sa respiration, c'est un appareil de plongée. Il fallait trois acteurs : un pour le corps, un pour la voix, un pour le visage.
James Bond|L'auteur voulait un nom « le plus ennuyeux possible ». Il l'a trouvé sur un livre d'oiseaux.
Joker|Heath Ledger et Joaquin Phoenix. Jack Nicholson, lui, était parti avec un très gros chèque.
Victor Hugo|Deux millions de personnes ont suivi son cercueil : presque autant que d'habitants à Paris.
Sherlock Holmes|Dans les livres, il porte rarement sa fameuse casquette. Ce sont les dessins et le cinéma qui l'ont imposée.
Astérix|Il est né sur un balcon de Bobigny, en un après-midi, avec quelques verres.
Le Père Noël|Au Canada, la poste répond vraiment à toutes les lettres, dans plus de 30 langues.
Le chat|Isaac Newton aurait inventé la chatière, dit la légende. Vrai ou pas, il l'aurait bien méritée.
La pieuvre|Elle a même un petit bout de cerveau dans chaque bras.
Le moustique|Des centaines de milliers de morts chaque année, surtout à cause du paludisme.
L'éléphant|Et oui, il a vraiment peur des abeilles : des paysans africains s'en servent comme clôture.
L'Islande|Il y a si peu d'habitants qu'une application évite de sortir avec un cousin.
Le Japon|Les trains y ont en moyenne moins d'une minute de retard. Une compagnie s'est excusée d'être partie 20 secondes trop tôt.
New York|Le parc est plus grand que Monaco. Et des coyotes y vivent.
La tour Eiffel|Elle devait être démontée au bout de 20 ans. La radio l'a sauvée.
Zinédine Zidane|À 14 ans, il logeait chez une famille à Cannes. Pour son premier but en pro, le président lui a offert une voiture.
Usain Bolt|À Pékin, il dit avoir mangé des centaines de nuggets en dix jours. Et il avait un lacet défait.
Teddy Riner|Il a passé près de dix ans sans perdre un seul combat : 154 victoires de suite.
Le Nutella|Le chocolat était trop cher après la guerre : on l'a rallongé avec des noisettes.
La baguette|On en mange 320 par seconde en France. Et le croûton n'arrive presque jamais à la maison.
Mario|Sa moustache et sa casquette sont là parce qu'on ne savait pas dessiner une bouche et des cheveux avec si peu de points.
Pikachu|Au départ, il devait être plus rond, comme un gâteau japonais.
Son Goku|Il a commencé avec une queue et un bâton magique, comme le singe de la vieille légende chinoise.
La Reine des neiges (Elsa)|Elle devait être la méchante de l'histoire.
Homer Simpson|Il porte le prénom du père du créateur.
Walter White|L'acteur jouait avant ça un papa rigolo dans « Malcolm ».
Le smartphone|Il est des milliers de fois plus puissant que l'ordinateur qui a guidé Apollo 11.
Le papier toilette|Le brevet de 1891 montre le dessin : le papier passe par-dessus. Débat terminé.
La Bretagne|Le drapeau n'a que cent ans environ. Et on le voit à tous les concerts du monde, sans exception.
Le Mont-Saint-Michel|Une trentaine d'habitants seulement, pour près de trois millions de visiteurs par an.
Le cœur|Il bat 100 000 fois par jour, et peut même battre un moment hors du corps.
La langue|Huit muscles qui travaillent ensemble. Et non, ce n'est pas « le plus fort du corps ».
La Lune|Sans elle, nos journées seraient bien plus courtes : elle freine la Terre depuis toujours.
Mars|Le volcan s'appelle Olympus Mons, presque trois fois l'Everest.
Lego|Marcher dessus fait si mal parce qu'une brique supporte plus de 300 kilos sans plier.
Coca-Cola|La recette dormirait dans un coffre, à Atlanta. C'est aussi une très bonne pub.
Le Minitel|Il y en a eu jusqu'à neuf millions dans les foyers. Il a été débranché en 2012.
La cassette VHS|Le dernier magnétoscope a été fabriqué en 2016.
Le parapluie|En 1978, à Londres, un espion bulgare en a utilisé un pour empoisonner quelqu'un.
La télécommande|La première était reliée à la télé par un fil, et tout le monde trébuchait dessus. Elle s'appelait « Lazy Bones » : gros paresseux.
Napoléon|Il a vendu la Louisiane 80 millions de francs : elle allait du golfe du Mexique jusqu'au Canada.
Marie-Antoinette|Sur l'échafaud, elle a marché sur le pied du bourreau et s'est excusée.
Johnny Hallyday|Des centaines de milliers de personnes et des motards par centaines sur les Champs-Élysées, pour son enterrement.
Stromae|Dans une station de tram de Bruxelles, les passants ont cru à un vrai ivrogne. C'était le tournage du clip.
Indiana Jones|Le chien était celui de George Lucas, et il a aussi inspiré Chewbacca.
Harry Potter|Il a le même jour d'anniversaire que son autrice, J. K. Rowling.
Le dauphin|Chacun a un sifflement à lui, qui sert de prénom.
Le croissant|En boulangerie, celui au beurre est souvent droit, et l'ordinaire courbé, pour ne pas les confondre.
Joséphine Baker|Pendant la guerre, elle cachait des messages secrets sur ses partitions, à l'encre invisible.
Gandhi|Il a été proposé cinq fois pour le Nobel de la paix, et ne l'a jamais eu.
Bob Marley|Il a été enterré avec sa guitare et son ballon de foot.
BTS|Leur nom complet veut dire à peu près « les scouts pare-balles ».
Dalida|Elle a chanté dans une dizaine de langues.
Charles Aznavour|À ses débuts, un journaliste avait écrit qu'il n'avait ni la voix, ni la taille, ni le physique. Il a chanté 70 ans.
Pelé|On l'avait prénommé en hommage à Thomas Edison.
Serena Williams|Elle a gagné ce tournoi enceinte de deux mois, sans perdre un set.
La 2 CV|Pendant la guerre, on a caché les premiers modèles aux Allemands, parfois dans des greniers.
Frida Kahlo|À sa première exposition au Mexique, trop malade, elle est venue dans son lit.
Le sapin de Noël|En Alsace, on en parle déjà en 1521. On y accrochait des pommes et des hosties.
L'Inde|Elle a dépassé la Chine en 2023.
Charlie Chaplin|La chaussure était en réglisse. Il en a tant mangé qu'il a fini malade.
YouTube|Au départ, ça devait être un site de rencontres en vidéo.
Jules César|Les pirates demandaient 20 talents. Vexé, il a dit qu'il en valait 50. Et il est revenu les faire exécuter.
Louis XIV|Il a dansé dans une quarantaine de ballets. Le surnom vient d'un costume de soleil, à 14 ans.
Christophe Colomb|Il a fait quatre voyages, et n'a jamais mis un pied dans ce qui est aujourd'hui les États-Unis.
Vercingétorix|César l'a gardé six ans en prison avant de le montrer à la foule, puis de le faire tuer.
Winston Churchill|Il faisait la sieste tous les jours, même pendant la guerre, et dictait ses lettres dans son bain.
Élisabeth II|Le jour de ses noces, sa robe avait été payée avec des tickets de rationnement.
Martin Luther King|Son vrai prénom était Michael. Son père l'a changé après un voyage en Allemagne.
Vincent Van Gogh|Il a peint environ 900 tableaux en dix ans, et n'en a presque pas vendu.
Pablo Picasso|Son nom complet compte plus de vingt mots.
Albert Einstein|Il ne portait presque jamais de chaussettes : il trouvait que ça faisait des trous.
Elvis Presley|En 1956, on l'a filmé à la télé seulement au-dessus de la ceinture.
Michael Jackson|Le singe a même pris le thé avec un maire, au Japon.
Madonna|Elle est arrivée à New York avec 35 dollars en poche, dit-elle.
Jean-Jacques Goldman|Il a longtemps été la personnalité préférée des Français, alors qu'il ne passait plus nulle part.
Aya Nakamura|« Djadja » est montée numéro un jusqu'aux Pays-Bas : une première pour une Française depuis Édith Piaf.
Les Beatles|Une maison de disques les a refusés en disant que les groupes à guitares passaient de mode.
ABBA|C'est aussi le nom d'une marque suédoise de harengs. Ils ont dû demander la permission.
La guitare|Hendrix en a brûlé une sur scène. Il a fini à l'hôpital, avec les mains brûlées.
Omar Sy|Il est parti vivre à Los Angeles pour être tranquille, et s'est retrouvé avec des dinosaures dans « Jurassic World ».
Tom Cruise|Il a tenu six minutes en apnée pour une seule scène.
Brigitte Bardot|Elle a arrêté le cinéma à 39 ans et n'est jamais revenue.
Jean Dujardin|Il a fait ses débuts à la télé dans « Graines de star », avec sa bande.
Titanic|Le film a coûté plus cher que le vrai bateau, même en comptant l'inflation, dit-on.
E.T.|M&M's avait refusé d'être dans le film. Un concurrent a dit oui, et ses ventes ont bondi.
Bob l'éponge|Le créateur avait d'abord été prof de biologie marine.
Columbo|Le chien s'appelle juste « le Chien ». Et la voiture, c'est l'acteur qui l'avait choisie dans un coin du parking.
Tintin|En 24 albums, on ne le voit presque jamais écrire un article.
Le Petit Prince|L'auteur a disparu en avion en 1944. On n'a retrouvé l'épave qu'en 2000, au large de Marseille.
Pinocchio|Dans la première version, il finissait pendu à un arbre. Les enfants ont protesté.
Dracula|Inspiré par un prince qui faisait empaler ses ennemis. L'auteur n'est jamais allé là-bas.
L'abeille|Pour un seul pot, elles visitent environ deux millions de fleurs.
La girafe|Pour boire, elle doit écarter les pattes. C'est à ce moment-là que le lion attend.
Le kangourou|Les mâles se battent vraiment à coups de poing. La femelle, elle, peut mettre un bébé en pause.
Le requin|Il fait moins de dix morts par an dans le monde, en moyenne. Nous, on en tue des dizaines de millions.
Le hérisson|Le lait le rend malade : mieux vaut de l'eau et des croquettes pour chat.
La coccinelle|Une seule peut manger des milliers de pucerons dans sa vie.
Le caméléon|Ce n'est pas pour se cacher : il change surtout selon son humeur et la chaleur.
L'Australie|La Grande Barrière mesure plus de 2 000 kilomètres.
Venise|Les gondoles sont noires depuis une vieille loi contre la frime.
Londres|Le grand incendie est parti d'une boulangerie et a détruit plus de 13 000 maisons.
Le Brésil|Brasília a une forme d'avion, vue du ciel.
L'Égypte|Il y a plus de pyramides au Soudan, juste à côté.
Le Mexique|La ville s'enfonce de plusieurs dizaines de centimètres par an à certains endroits.
Marseille|C'est au château d'If que Dumas a enfermé son comte de Monte-Cristo.
Le Louvre|Pendant la guerre, la Joconde a changé de cachette cinq ou six fois, dans une caisse marquée d'un code.
La Corse|La tête de Maure portait d'abord le bandeau sur les yeux. On l'a remonté sur le front.
Le Tour de France|Au tout début, certains coureurs ont été disqualifiés pour avoir pris le train.
Roland-Garros|L'aviateur, mort en 1918, jouait surtout au rugby.
Rafael Nadal|Il a gagné la première fois à 19 ans, dès sa première participation.
Mohamed Ali|Il s'est mis à la boxe à 12 ans, parce qu'on lui avait volé son vélo.
Kylian Mbappé|À 14 ans, il a été invité par le Real Madrid. Zidane l'a pris dans sa voiture, et il voulait enlever ses chaussures.
Lionel Messi|La serviette en papier s'est vendue près de 900 000 euros en 2024.
Cristiano Ronaldo|Le président, c'est Ronald Reagan : son père l'aimait bien, comme acteur.
Le carton rouge|L'arbitre anglais Ken Aston y a pensé en voiture, à un feu, en allant de l'orange au rouge.
Le camembert|Un médecin américain est venu exprès en Normandie, en 1926, pour remercier : il disait que ça l'avait guéri.
La pizza|La Margherita porte les couleurs du drapeau italien.
Le café|La légende parle d'un berger dont les chèvres dansaient après avoir mangé les fruits.
Le miel|Dans toute sa vie, une abeille en fait à peine une petite cuillère. Et encore, pas pleine.
La banane|Les fausses, en bonbon, ont le goût d'une ancienne variété presque disparue.
Le microscope|Le marchand, Leeuwenhoek, a regardé ce qu'il avait entre les dents. Il a trouvé du monde.
L'oxygène|Il y a 300 millions d'années, il y en avait plus dans l'air, et des libellules grandes comme des mouettes.
Le Soleil|Il pèse à lui seul 99,8 % de tout le système solaire.
Neil Armstrong|Il a eu son permis de piloter avant son permis de conduire.
Thomas Pesquet|Il a pris plus de 80 000 photos de là-haut lors de sa première mission.
Internet|Le tout premier message devait être « login ». La machine a planté après les deux premières lettres.
Wikipédia|Le nom vient de l'hawaïen « wiki wiki », vite vite. Comme un bus de l'aéroport d'Honolulu.
La brosse à dents|Les premières, en Chine, étaient en poils de sanglier.
Le lit|Louis XIV en possédait plus de 400, et recevait ses ministres dedans.
Le miroir|La superstition viendrait des Romains : ils pensaient que la vie se renouvelait tous les sept ans.
L'escalier|Le plus long du monde est en Suisse : plus de 11 000 marches, avec une course chaque année.
Casimir|Le gloubi-boulga : confiture de fraises, chocolat râpé, banane, moutarde et saucisse. Ne le faites pas.
Le Tamagotchi|Il y avait même des cimetières pour eux.
Lara Croft|Son nom a d'abord été Laura Cruz.
Pac-Man|Les fantômes ont chacun leur caractère. L'orange a un peu peur de vous.
Sonic|Ses chaussures sont inspirées des bottes de Michael Jackson.
Mickey|Il a failli s'appeler Mortimer. C'est la femme de Walt Disney qui a dit non.
Cendrillon|Une version chinoise, avec une chaussure en or, a plus de 1 000 ans.
Donald Duck|En Allemagne et en Finlande, il est plus populaire que Mickey.
Yoda|On avait pensé à un singe avec un masque et une canne.
R2-D2|Le nom vient d'une bobine de film : « Reel 2, Dialog 2 ».
Batman|Il a appelé sa ville Gotham, un vieux surnom de New York.
Spider-Man|Il est l'un des premiers super-héros à avoir des soucis d'argent et de devoirs.
Superman|Au tout début, il ne volait pas : il sautait.
Gandalf|L'acteur, Ian McKellen, s'est assommé pour de vrai contre une poutre chez Bilbon. On a gardé la scène.
Hermione Granger|Dans le tome 4, elle apprend à un garçon à prononcer son prénom. C'était surtout pour les lecteurs, qui se trompaient tous.
La Coccinelle|Plus de 21 millions d'exemplaires.
L'avion|Le premier vol des frères Wright : 12 secondes, 36 mètres. Moins que la longueur d'un gros avion d'aujourd'hui.
Le TGV|Le record du monde sur rails, 574,8 km/h, date de 2007. Et il tient toujours.
Hercule Poirot|Agatha Christie a fini par le détester, et le traitait de « prétentieux insupportable ».
Arsène Lupin|L'auteur a mis Sherlock Holmes dans ses livres. L'autre a râlé, alors il l'a appelé Herlock Sholmès.
La statue de la Liberté|Elle était couleur cuivre au départ. Elle a verdi avec la pluie.
Le Colisée|Les Romains avaient aussi un toit de toile, manœuvré par des marins.
La tour de Pise|Elle a été fermée onze ans pour travaux, et redressée d'une quarantaine de centimètres. Pas plus, pour garder les touristes.
Cupidon|Il a lui-même fini amoureux, d'une mortelle, Psyché.
Le muguet|Un brin à treize clochettes porte bonheur. Et l'eau du vase est toxique.
La citrouille|La plus grosse a dépassé les 1 200 kilos.
Le Monopoly|La plus longue partie connue a duré 70 jours. Ne regardez pas l'heure.
Le joker|Il a été inventé aux États-Unis, au 19e siècle, pour un jeu venu d'Alsace.
Le nez|Cyrano a vraiment existé. Il écrivait des histoires de voyage dans la Lune, au 17e siècle.
Le cerveau|Il pèse 2 % du corps, et prend 20 % de l'énergie.
Le chat noir|Au Japon aussi, il porte plutôt chance.
Le yéti|Des chercheurs ont analysé des « poils de yéti » : c'étaient des ours.
McDonald's|Les deux frères ont vendu pour 2,7 millions de dollars. Une mauvaise affaire.
IKEA|À cinq ans, le fondateur vendait déjà des allumettes à ses voisins.
L'euro|Son symbole € vient de la lettre grecque epsilon. Les deux barres veulent dire la stabilité.
Pythagore|Il n'a laissé aucun texte. Tout ce qu'on sait de lui vient de ses élèves, et ils en rajoutaient.
Zéro|En français, « zéro » et « chiffre » viennent du même mot arabe, « sifr », qui veut dire vide.
Un avocat|Les deux mots n'ont rien à voir : le fruit vient d'une langue du Mexique, le métier du latin « advocatus ».
La Vespa|On en a vendu plus de 18 millions depuis 1946. « Vacances romaines » lui a fait une énorme publicité.
Orelsan|Son vrai nom est Aurélien Cotentin. Et le Cotentin, c'est justement en Normandie.
Diam's|Elle s'appelle Mélanie Georgiades. En 2022, elle a raconté son histoire dans un film, « Salam ».
Moïse|C'est aussi le prophète le plus cité dans le Coran. Michel-Ange l'a sculpté avec des cornes, à cause d'une erreur de traduction.
Simone Veil|Au Panthéon, son mari Antoine est à côté d'elle. Elle n'a jamais fait effacer le numéro tatoué au camp.
Coco Chanel|Elle a habité au Ritz pendant plus de trente ans, et elle y est morte en 1971.
Le champagne|Dans la bouteille, la pression est de cinq à six bars : plus du double d'un pneu de voiture.
La poubelle|Le préfet demandait déjà de trier : les restes, les papiers et chiffons, et enfin le verre et les coquilles d'huîtres.
L'espagnol|C'est la langue de naissance de près de 500 millions de personnes. Seul le mandarin fait mieux.
Un facteur|Ferdinand Cheval a mis 33 ans à bâtir son Palais idéal, à Hauterives, dans la Drôme.
Sigmund Freud|Il voulait que ses chiens assistent aux séances. Il disait qu'ils jugeaient très bien les gens.
Le Nautilus|En 1954, les Américains ont donné ce nom au premier sous-marin nucléaire du monde.
`),
  images: L(`
Titanic|Le film a gagné onze Oscars. Et DiCaprio n'était même pas nommé.
Matrix|Will Smith avait refusé le rôle : il n'avait rien compris à l'histoire.
Pulp Fiction|On ne sait toujours pas ce qu'il y a dans la mallette.
Retour vers le futur|La machine devait d'abord être un frigo. On a eu peur que des enfants s'y enferment.
Les Dents de la mer|Le requin mécanique s'appelait Bruce, comme l'avocat de Spielberg.
Gladiator|Le vrai empereur Commode descendait vraiment dans l'arène, contre des adversaires bien choisis.
Harry Potter|Daniel Radcliffe a usé environ 160 paires de lunettes.
Le Seigneur des anneaux|Viggo Mortensen s'est cassé deux orteils en tapant dans un casque. Le cri qu'on entend est vrai.
The Dark Knight|Heath Ledger s'était enfermé un mois à l'hôtel pour trouver la voix du Joker.
Oppenheimer|L'explosion a été filmée sans images de synthèse.
Maman, j'ai raté l'avion|La mygale sur le visage du voleur était vraie.
The Mask|Jim Carrey avait le visage si élastique qu'on a économisé des effets spéciaux.
Terminator 2|Schwarzenegger ne dit que 700 mots environ. À son salaire, ça faisait plus de 20 000 dollars le mot.
Rocky|Stallone était si pauvre qu'il avait vendu son chien. Il l'a racheté bien plus cher après.
Dirty Dancing|Le lac du porté était glacé.
Intouchables|Près de 20 millions d'entrées. Il est inspiré d'une histoire vraie.
Shining|La scène de la porte a demandé des dizaines de portes, et trois jours.
Pretty Woman|Quand il referme la boîte sur ses doigts, elle éclate de rire pour de vrai.
Edward aux mains d'argent|Johnny Depp ne dit que 169 mots dans tout le film.
Le Loup de Wall Street|Plus de 500 gros mots, un record à l'époque.
Mad Max : Fury Road|Presque toutes les cascades sont vraies, avec de vraies voitures, dans le désert.
Le Fabuleux Destin d'Amélie Poulain|Le café des Deux Moulins existe toujours à Montmartre.
Jurassic Park|Il n'y a qu'un petit quart d'heure de dinosaures à l'écran.
Star Wars|George Lucas était si sûr du bide qu'il s'était caché à Hawaï.
SOS Fantômes|Leur voiture est une ancienne ambulance.
E.T. l'extra-terrestre|Ses yeux sont inspirés, entre autres, de ceux d'Einstein.
Inception|Le couloir qui tourne a été construit pour de vrai. L'acteur s'y est entraîné des semaines.
Interstellar|Un vrai prix Nobel de physique a aidé à dessiner le trou noir.
Joker|Joaquin Phoenix avait perdu plus de 20 kilos.
Barbie|Tant de peinture rose que le fournisseur s'est retrouvé à court.
Charlie et la Chocolaterie|On a dressé 40 vrais écureuils pour casser les noix.
Le Cinquième Élément|Luc Besson en avait eu l'idée à 16 ans. Les costumes sont de Jean Paul Gaultier.
Léon|Natalie Portman avait 12 ans.
Mission impossible|Tom Cruise s'est cassé la cheville en sautant entre deux immeubles, et la prise est dans le film.
Beetlejuice|Son personnage n'est à l'écran qu'un petit quart d'heure.
Django Unchained|DiCaprio s'est vraiment coupé la main dans une scène, et il a continué à jouer.
300|Presque tout a été tourné en intérieur, devant un fond bleu.
Astérix et Obélix : Mission Cléopâtre|Le monologue d'Otis a été largement improvisé par Édouard Baer.
Les Visiteurs|Plus de 13 millions d'entrées. Et « Okayyy » dans toutes les cours de récré.
Bienvenue chez les Ch'tis|Plus de 20 millions d'entrées, le record pour un film français.
La Grande Vadrouille|La scène où de Funès monte sur les épaules de Bourvil n'était pas prévue.
Les Aventures de Rabbi Jacob|De Funès a dansé dans la rue avec un vrai entraînement de plusieurs semaines.
Le Père Noël est une ordure|La RATP avait refusé les affiches.
Le Roi lion|Le studio n'y croyait pas trop. C'est devenu un de ses plus gros succès.
Shrek|Le premier Oscar du meilleur film d'animation, en 2002.
Le Monde de Nemo|Dans la vraie vie, quand la maman disparaît, le papa devient une femelle.
Ratatouille|L'équipe avait élevé de vrais rats au studio.
Là-haut|On a calculé qu'il faudrait des millions de ballons, pas 20 000, pour soulever la maison.
Monstres et Cie|Sulli a plus de deux millions de poils.
Madagascar|Dans la vraie île, il n'y a ni lions, ni girafes, ni zèbres sauvages.
Moi, moche et méchant|Le langage des Minions mélange le français, l'espagnol, l'italien et même des plats indiens.
Aladdin|Robin Williams a improvisé pendant des heures en Génie.
La Reine des neiges|Elsa devait être la méchante.
Raiponce|Ses cheveux mesurent plus de vingt mètres.
La Belle et la Bête|Le premier dessin animé nommé à l'Oscar du meilleur film.
Les Simpson|Ils sont jaunes pour attirer l'œil de ceux qui zappent.
Toy Story|Le premier long film entièrement fait par ordinateur.
Bob l'éponge|Le créateur était prof de biologie marine.
Arcane|Faite à Paris, par un studio français.
Mon voisin Totoro|Il est devenu le logo du studio Ghibli.
Kiki la petite sorcière|La ville ressemble à Stockholm, où le réalisateur était allé en repérage.
Akira|Sorti en 1988, il se passait en 2019, avec des Jeux olympiques prévus à Tokyo en 2020.
Pokémon|Il y en a maintenant plus de 1 000.
Breaking Bad|La drogue bleue était du sucre candi.
Game of Thrones|On a oublié un gobelet de café sur une table, dans la dernière saison.
La Casa de papel|Le masque est celui de Salvador Dalí.
Emily in Paris|Quand l'héroïne est partie à Rome, Emmanuel Macron a promis de se battre pour la garder à Paris. Et le maire de Rome lui a répondu.
Mercredi|L'actrice a inventé la danse elle-même.
Squid Game|Dix ans de refus avant de trouver quelqu'un pour la produire.
Lupin|Omar Sy a collé lui-même des affiches dans le métro, et personne ne l'a reconnu.
Dr House|L'acteur est anglais, et beaucoup d'Américains ne l'ont jamais su.
Friends|Ils ont fini à un million de dollars par épisode, chacun.
Mr Bean|Il n'y a eu que quinze épisodes. Et l'acteur est ingénieur de formation.
Fortnite|Plus de 500 millions de comptes.
Minecraft|Le jeu le plus vendu de l'histoire.
Stardew Valley|Fait par une seule personne, pendant plus de quatre ans.
Cuphead|Tout a été dessiné à la main, sur papier, comme dans les années 30.
Final Fantasy VII|La mort d'un personnage a fait pleurer toute une génération.
Sonic|Avant le hérisson, on avait pensé à un lapin.
Clair Obscur : Expedition 33|Fait par une petite équipe de Montpellier, et couvert de prix dans le monde entier.
Rayman|Il n'a ni bras ni jambes, pour que ce soit plus simple à animer. Et il est français.
Tetris|Inventé en URSS par un homme qui n'a rien touché pendant des années.
Pac-Man|Une pizza à laquelle il manque une part.
Gérard Depardieu|Il a joué dans plus de 200 films.
Jean Dujardin|Le seul Français à avoir reçu l'Oscar du meilleur acteur.
Tony Parker|Quatre titres NBA avec San Antonio.
Simone Veil|Elle avait survécu à Auschwitz. Elle repose au Panthéon, avec son mari.
Stromae|C'est « maestro », en verlan.
Winston Churchill|Prix Nobel… de littérature.
Teddy Riner|154 combats de suite sans défaite.
Omar Sy|Il a débuté à la radio, avec Jamel Debbouze.
Thomas Pesquet|Il a joué du saxophone là-haut.
Lady Di|Son mariage a été regardé par 750 millions de personnes.
Charles de Gaulle|1,93 mètre ou presque. Dans l'avion, son lit était fait sur mesure.
Napoléon|Il n'était pas si petit : environ 1,69 mètre.
Albert Einstein|Sur cette célèbre photo où il tire la langue, il en avait juste marre des journalistes.
Édith Piaf|1,47 mètre, et une voix pour deux.
Serge Gainsbourg|Il a brûlé un billet de 500 francs en direct à la télé.
Coluche|En 1981, il s'est présenté à l'élection présidentielle, pour rire. Les sondages lui donnaient jusqu'à 16 %.
Louis de Funès|Devenu une star à presque 50 ans.
Salvador Dalí|Il s'est promené dans le métro parisien avec un tamanoir en laisse.
Frida Kahlo|Elle a peint une cinquantaine de fois son propre visage.
Che Guevara|Il était médecin, argentin, et asthmatique.
Louis XIV|72 ans de règne.
Nelson Mandela|27 ans de prison, puis président.
Martin Luther King|Le passage du rêve n'était pas dans son texte.
Élisabeth II|Elle avait un garde chargé, dit-on, de casser ses chaussures neuves. Même pointure.
Brigitte Bardot|Elle a arrêté le cinéma à 39 ans, pour les animaux.
Karl Lagerfeld|Sa chatte, Choupette, avait ses propres employées.
Michael Jackson|« Thriller » est l'album le plus vendu de tous les temps.
Yannick Noah|Le dernier Français à avoir gagné Roland-Garros chez les hommes, en 1983.
Brad Pitt|Avant d'être connu, il se déguisait en poulet géant devant un restaurant.
Mohamed Ali|Il s'est mis à la boxe parce qu'on lui avait volé son vélo.
Abraham Lincoln|Il s'est laissé pousser la barbe sur le conseil d'une petite fille de 11 ans.
Jul|Le plus gros vendeur de disques du rap français.
Antoine Dupont|Champion olympique à 7, en 2024, après avoir changé de rugby pour quelques mois.
Billie Eilish|Son premier album a été enregistré dans la chambre de son frère.
Elvis Presley|Ses cheveux étaient blonds. Il les teignait en noir.
Bob Marley|Il a été enterré avec sa guitare et son ballon.
Usain Bolt|Son record du 100 mètres, à Pékin en 2008, il l'a battu avec un lacet défait.
Neil Armstrong|Presque toutes les photos de la mission montrent l'autre : c'est lui qui tenait l'appareil.
Arnold Schwarzenegger|Il était déjà millionnaire avant le cinéma, grâce à l'immobilier.
Bill Gates|À 13 ans, il programmait déjà un jeu de morpion.
Alfred Hitchcock|Il passe quelques secondes dans presque tous ses films.
Rafael Nadal|Quatorze Roland-Garros.
Freddie Mercury|Il est né à Zanzibar.
George Clooney|Il a offert un million de dollars à chacun de ses quatorze meilleurs amis.
Morgan Freeman|Il n'est devenu célèbre qu'à 50 ans.
Le Taj Mahal|Un empereur l'a fait construire pour sa femme, morte en donnant naissance à leur quatorzième enfant.
Big Ben|C'est le nom de la cloche. La tour, elle, s'appelle Elizabeth.
Pétra|C'est là qu'Indiana Jones trouve le Graal.
Le mont Rushmore|Il y a une salle secrète derrière la tête de Lincoln.
Le mont Fuji|C'est un volcan, et sa dernière éruption date de 1707.
La Sagrada Família|Commencée en 1882. Et pendant plus d'un siècle, elle n'avait pas de permis de construire.
La tour Burj Khalifa, à Dubaï|828 mètres. Aux heures chaudes, l'eau de la climatisation sert à arroser les jardins.
La Cité interdite, à Pékin|La légende dit qu'elle a 9 999 pièces et demie : seul le ciel en a 10 000.
Le château de Versailles|2 300 pièces, et presque pas de toilettes à l'époque.
Le château de Neuschwanstein|Il a inspiré celui de la Belle au bois dormant. Le roi n'y a dormi que 172 jours.
La pyramide du Louvre|Beaucoup de gens l'ont détestée au début. Et non, elle n'a pas 666 vitres : 673.
Stonehenge|Au début du 20e siècle, un homme l'a acheté aux enchères, puis donné au pays.
Le Sacré-Cœur|Sa pierre blanchit toute seule quand il pleut.
Tower Bridge|En 1952, un bus a dû sauter par-dessus le vide : le pont s'ouvrait.
Machu Picchu|Les murs tiennent sans ciment. Ils dansent pendant les séismes et retombent en place.
Le Grand Canyon|1 800 mètres de profondeur par endroits, et presque deux milliards d'années de roche.
Santorin|C'est le bord d'un volcan qui a explosé il y a plus de 3 500 ans.
L'île de Pâques|Les statues ont aussi un corps, enterré dessous.
Carcassonne|On l'a sauvée de la démolition au 19e siècle, et on a refait les toits un peu à l'idée.
Les chutes du Niagara|En 1901, une institutrice de 63 ans les a descendues dans un tonneau. Elle a survécu.
La Grande Muraille de Chine|Le mortier contenait du riz gluant. Et non, on ne la voit pas depuis la Lune.
La statue de la Liberté|Le squelette est de Gustave Eiffel. Elle a verdi avec la pluie.
La porte de Brandebourg|Napoléon avait volé la statue du dessus. Les Allemands l'ont récupérée.
L'Arc de triomphe|En 1919, un pilote est passé dessous en avion.
La pyramide de Khéops|Plus haut monument du monde pendant plus de 3 800 ans.
Le château de Chambord|Un double escalier permet de se croiser sans se rencontrer.
Le viaduc de Millau|343 mètres au plus haut : il dépasse la tour Eiffel.
Le Parthénon|Il a explosé en 1687 : on y stockait de la poudre.
Le pont du Gard|Les Romains l'ont construit sans mortier, pour la partie basse. L'eau descendait à peine : 12 mètres sur 50 kilomètres.
La tour de Pise|Elle a commencé à pencher pendant les travaux.
Notre-Dame de Paris|Rouverte en décembre 2024, cinq ans après l'incendie. La charpente a été taillée à la hache.
Le Colisée|50 000 places, et un toit de toile.
Le Sphinx de Gizeh|Ce n'est pas Napoléon qui lui a cassé le nez : il manquait déjà bien avant.
Le château de Chenonceau|Il enjambe le Cher. On l'appelle le château des Dames.
Les temples d'Angkor|Le plus grand monument religieux du monde.
Uluru|Il est sacré, et il est interdit d'y monter depuis 2019.
La tour Eiffel|Elle grandit de quelques centimètres l'été.
Sainte-Sophie, à Istanbul|Église, puis mosquée, puis musée, puis de nouveau mosquée.
Las Vegas|Les casinos n'ont ni fenêtre ni horloge.
La place Rouge|Le nom n'a rien à voir avec le communisme : en vieux russe, le mot voulait dire « belle ».
La Maison-Blanche|Il y a 35 salles de bains.
La fontaine de Trevi|On y ramasse plus d'un million d'euros en pièces chaque année, pour une œuvre de charité.
La pyramide de Chichén Itzá|Aux équinoxes, une ombre en forme de serpent descend l'escalier.
Le mur de Berlin|Il est resté debout 28 ans.
Le Kilimandjaro|Il y a de la neige au sommet, presque sous l'équateur.
La cathédrale Saint-Basile, à Moscou|La légende dit que le tsar a fait crever les yeux de l'architecte, pour qu'il ne refasse jamais aussi beau.
Le Cri|Il en existe plusieurs versions. Deux ont été volées, à dix ans d'écart. Et ce n'est pas lui qui crie : il se bouche les oreilles.
L'Autoportrait à l'oreille bandée|Il l'a peint en se regardant dans un miroir : c'est pour ça que le bandage a l'air du mauvais côté.
La Cène|Des moines ont percé une porte en bas, et coupé les pieds de Jésus.
Bonaparte franchissant le Grand-Saint-Bernard|En vrai, il est passé sur une mule, par beau temps.
Le Baiser|Klimt y a mis de vraies feuilles d'or.
Les Joueurs de cartes|Une des versions s'est vendue environ 250 millions de dollars au Qatar.
Le Penseur|Au départ, il devait être tout en haut d'une porte des Enfers.
La Vénus de Milo|On ne sait toujours pas ce que faisaient ses bras.
La Victoire de Samothrace|Elle était en plus de cent morceaux quand on l'a trouvée.
La Création d'Adam|Il a peint le plafond debout, la tête en arrière, pendant quatre ans. Et il détestait ça.
La Joconde|Volée en 1911 par un vitrier. On venait en foule voir l'emplacement vide.
La Liberté guidant le peuple|C'est la révolution de 1830, pas celle de 1789.
La Nuit étoilée|Peinte de mémoire, depuis l'asile où il était soigné.
American Gothic|Ce n'est pas un couple : c'est un père et sa fille. Les modèles étaient la sœur du peintre et son dentiste.
Le Déjeuner sur l'herbe|Le scandale de 1863, à cause de la dame toute nue.
La Jeune Fille à la perle|On ne sait pas qui c'est. Et la perle est peut-être en étain.
Les Ménines|Le peintre s'est mis dedans, avec sa palette.
Le Sacre de Napoléon|Sa mère est au centre de la tribune. En vrai, elle n'était pas venue.
La Grande Vague de Kanagawa|Au fond, tout petit, c'est le mont Fuji.
La tapisserie de Bayeux|Ce n'est pas une tapisserie, mais une broderie. Près de 70 mètres.
Barack Obama|Il collectionne, dit-on, les BD de Spider-Man.
Lionel Messi|Son premier contrat à Barcelone tenait sur une serviette en papier.
Zinedine Zidane|Son dernier geste de joueur : un coup de tête.
Lady Gaga|Son nom vient d'une chanson de Queen, « Radio Ga Ga ».
Beyoncé|Personne n'a gagné plus de Grammy Awards.
Tom Cruise|Six minutes en apnée pour une seule scène.
Leonardo DiCaprio|Il a attendu l'Oscar pendant plus de vingt ans.
Kylian Mbappé|Trois buts en finale de Coupe du monde, et perdue quand même.
Marie Curie|Deux prix Nobel, dans deux sciences différentes.
Dwayne Johnson|Avant les films, il était catcheur, comme son père et son grand-père.
Steve Jobs|Toujours le même col roulé noir. Il en avait plus de cent.
Le mont Blanc|4 807 mètres à la dernière mesure. Ça change avec la neige.
Le Golden Gate Bridge|La couleur s'appelle « orange international ». La marine le voulait à rayures jaunes et noires.
L'opéra de Sydney|Il devait coûter 7 millions. Il en a coûté 102, avec dix ans de retard.
Le Christ Rédempteur|La foudre lui a cassé un bout de pouce en 2014. Il a été dessiné avec un sculpteur français.
Le Manneken-Pis|Il a plus de 1 000 costumes, et son propre musée.
L'Atomium|Un cristal de fer, grossi 165 milliards de fois.
La dune du Pilat|La plus haute d'Europe. Elle mange la forêt petit à petit.
La tour de Tokyo|Elle est un peu plus haute que la tour Eiffel, et bien plus légère.
Le Mont-Saint-Michel|Une trentaine d'habitants, et près de trois millions de visiteurs.
Impression, soleil levant|C'est ce titre qui a donné « impressionnistes ». Et c'était une moquerie.
Le Radeau de la Méduse|Une histoire vraie : 147 personnes sur le radeau, 15 survivants.
David Beckham|Il a porté le numéro 23 en hommage à Michael Jordan.
Pelé|Trois Coupes du monde, un record. Il avait 17 ans pour la première.
Diego Maradona|Son but de la main et le plus beau but du siècle : le même match, à quatre minutes d'écart.
Michael Jordan|Au lycée, on ne l'avait pas pris dans l'équipe première.
Didier Deschamps|Champion du monde comme joueur, puis comme entraîneur.
Lamine Yamal|Bébé, il avait été photographié dans une bassine avec… Messi, pour un calendrier.
Olivier Giroud|Le meilleur buteur de l'histoire des Bleus chez les hommes, jusqu'à ce que Mbappé le dépasse, à la Coupe du monde 2026.
Michel Platini|Neuf buts en un seul Euro, en 1984.
Novak Djokovic|24 titres du Grand Chelem.
Zlatan Ibrahimović|Il est ceinture noire de taekwondo. Ça se voyait sur ses buts.
Victor Wembanyama|Plus de 2,20 mètres. Il est né au Chesnay, près de Versailles.
Sébastien Loeb|Neuf titres de champion du monde des rallyes, de suite. Et au départ, il était gymnaste.
Lewis Hamilton|Son prénom vient du sprinteur Carl Lewis.
Michael Phelps|23 médailles d'or olympiques.
Mike Tyson|Il élevait des pigeons. Et des tigres, un temps.
Sébastien Chabal|On le surnommait « l'Homme des cavernes », ou « l'Anesthésiste ».
Simone Biles|Cinq figures de gymnastique portent son nom.
Léon Marchand|Quatre médailles d'or à Paris, dont deux le même soir.
Alain Prost|On l'appelait « le Professeur », parce qu'il calculait tout.
Fabien Barthez|Laurent Blanc lui embrassait le crâne avant chaque match de 98.
Paul McCartney|Il a rêvé la mélodie de « Yesterday ».
David Bowie|Ses yeux semblaient de couleurs différentes, à cause d'une bagarre d'école pour une fille.
Prince|Il a joué lui-même des 27 instruments de son premier album.
Jacques Brel|Il a arrêté les concerts à 37 ans, au sommet.
Stevie Wonder|Son premier numéro un, il l'a eu à 13 ans.
Britney Spears|Elle a débuté au « Mickey Mouse Club », avec Justin Timberlake et Ryan Gosling.
Tom Hanks|Il collectionne les vieilles machines à écrire.
Claude François|Il est à l'origine de « My Way », que Sinatra a chantée.
Harrison Ford|Il était charpentier entre deux petits rôles.
Joe Dassin|Il était né à New York, et avait étudié l'ethnologie.
Sylvester Stallone|Il a écrit « Rocky » en trois jours et demi.
Sean Connery|Il portait un postiche dès le premier James Bond. Avant, il avait été laitier et culturiste.
Rowan Atkinson|Il a un diplôme d'ingénieur d'Oxford.
Jackie Chan|Il s'est cassé à peu près tous les os, et montre ses ratages dans les génériques.
Natalie Portman|Elle a fait Harvard entre deux « Star Wars ».
Daniel Radcliffe|Il avait 11 ans au début, et 21 à la fin.
Jim Carrey|Il s'était écrit un chèque de 10 millions, pour plus tard. Quelques années après, il les a gagnés.
Keanu Reeves|Son prénom veut dire « brise fraîche sur les montagnes », en hawaïen.
Jean-Paul Belmondo|Il faisait ses cascades lui-même, suspendu à un hélicoptère par exemple.
Hugh Jackman|Il a joué Wolverine pendant plus de vingt ans.
Meryl Streep|Le record du nombre de nominations aux Oscars : 21.
Bourvil|Son nom vient du village de son enfance, Bourville, en Normandie.
Jean Gabin|Pendant la guerre, il a conduit un char dans la division Leclerc.
Romy Schneider|Elle a joué Sissi à 17 ans, et a passé sa vie à vouloir qu'on l'oublie.
Fernandel|Un nom inventé par sa belle-mère : « Voilà le Fernand d'elle ».
Dany Boon|Son nom vient d'une vieille série, « Daniel Boone ».
`),
  drapeaux: L(`
France|Le blanc du roi, entre le bleu et le rouge de Paris. À l'origine, les trois bandes n'avaient pas la même largeur.
Allemagne|Les couleurs viendraient des uniformes d'étudiants volontaires contre Napoléon.
Italie|Inspiré du drapeau français, et apporté dans les bagages de Bonaparte.
Espagne|Choisi par un roi pour qu'on voie ses bateaux de loin. Et l'hymne, lui, n'a pas de paroles.
Portugal|Au milieu, un vieil instrument de navigation, pour les grands explorateurs.
Belgique|Le noir, le jaune et le rouge viennent d'un vieux blason : un lion jaune, griffes rouges, sur fond noir.
Pays-Bas|Le rouge était orange au départ. On dit qu'il s'effaçait en mer.
Luxembourg|Presque le même que celui des Pays-Bas, avec un bleu plus clair. Certains voudraient le remplacer par un lion rouge.
Suisse|Avec le Vatican, c'est le seul drapeau carré du monde.
Autriche|La légende : un duc est revenu d'une bataille la tunique pleine de sang, sauf sous la ceinture.
Royaume-Uni|Trois croix l'une sur l'autre : Angleterre, Écosse, Irlande. Et le pays de Galles n'y est pas.
Irlande|Le vert des catholiques, l'orange des protestants, et le blanc pour la paix entre les deux. Attention, la Côte d'Ivoire a le même à l'envers.
Danemark|Le plus vieux drapeau du monde encore utilisé. La légende dit qu'il est tombé du ciel, en 1219.
Suède|La croix est décalée à gauche, comme chez tous ses voisins du Nord.
Norvège|On y trouve, bien cachés, les drapeaux de la France, des Pays-Bas, de la Pologne et de quelques autres.
Finlande|Le blanc de la neige et le bleu des lacs.
Islande|Le bleu de la mer, le blanc de la glace et le rouge des volcans.
Pologne|Retourné, c'est celui de Monaco ou de l'Indonésie.
Tchéquie|C'est celui de l'ancienne Tchécoslovaquie. Les Slovaques étaient partis avec un autre.
Grèce|Neuf bandes, comme les neuf syllabes de « la liberté ou la mort », en grec.
Croatie|Le damier rouge et blanc viendrait d'une partie d'échecs gagnée par un roi.
Ukraine|Le ciel bleu au-dessus d'un champ de blé.
Russie|Inspiré, dit-on, de celui des Pays-Bas, où Pierre le Grand avait appris à construire des bateaux.
Turquie|Une légende raconte la Lune qui se reflétait dans une mare, après une bataille.
États-Unis|Les 50 étoiles, version actuelle, ont été dessinées par un lycéen. Son prof lui avait mis un B-.
Canada|Il n'a que 60 ans environ. La feuille a onze pointes, choisies parce qu'elles se voient bien quand il y a du vent.
Mexique|Un aigle mange un serpent sur un cactus : c'est là que les Aztèques devaient bâtir leur ville.
Brésil|Les étoiles montrent le ciel de Rio un matin de novembre 1889.
Argentine|Le soleil a un visage, et 32 rayons.
Chili|On le confond avec celui du Texas.
Colombie|Le jaune prend la moitié : c'est l'or du pays. Le Venezuela et l'Équateur ont les mêmes couleurs.
Pérou|La légende parle d'un général qui aurait rêvé de flamants roses.
Cuba|L'étoile a été choisie avant même l'indépendance, dans un salon de New York.
Jamaïque|Le seul drapeau du monde sans rouge, ni blanc, ni bleu.
Japon|C'est le soleil. Le nom du pays veut dire « l'origine du soleil ».
Chine|La grande étoile, c'est le Parti, les quatre petites, le peuple.
Corée du Sud|Au milieu, le yin et le yang. Autour, le ciel, la terre, l'eau et le feu.
Inde|La roue a 24 rayons. Par la loi, le drapeau devait être tissé à la main.
Thaïlande|Avant, il y avait un éléphant blanc. On l'a, dit-on, accroché à l'envers un jour d'inondation, et le roi a choisi des bandes.
Viêt Nam|Cinq branches : ouvriers, paysans, soldats, intellectuels et jeunes.
Indonésie|Presque le même que Monaco, juste un peu plus long.
Australie|On le confond avec celui de la Nouvelle-Zélande : ici, les étoiles sont blanches, et il y en a deux de plus.
Nouvelle-Zélande|En 2016, un vote a proposé une fougère à la place. Les gens ont gardé l'ancien.
Maroc|L'étoile verte n'a été ajoutée qu'en 1915.
Égypte|Au milieu, l'aigle de Saladin.
Sénégal|Sans l'étoile verte, c'est celui du Mali.
Côte d'Ivoire|C'est le drapeau irlandais à l'envers. Une sportive a déjà fêté sa médaille avec le mauvais.
Afrique du Sud|Six couleurs, dessiné en quelques jours pour l'élection de Mandela.
Kenya|Un bouclier masaï et deux lances.
Nigeria|Dessiné par un étudiant qui avait vu une annonce dans un journal.
Israël|Les deux bandes bleues rappellent le châle de prière.
Liban|Le cèdre. On en parle déjà dans la Bible.
Arabie saoudite|Il ne se met jamais en berne, car il porte une phrase sacrée. Et il se lit pareil des deux côtés.
Pakistan|La bande blanche représente les minorités du pays.
Népal|Le seul qui n'est pas un rectangle. Sa Constitution explique comment le tracer, étape par étape.
Monaco|Exactement les mêmes couleurs que l'Indonésie, à la largeur près.
Albanie|Un aigle à deux têtes. Les Albanais le font avec leurs mains, même les footballeurs.
Chypre|On y voit la forme de l'île elle-même.
Estonie|Le bleu, le noir et le blanc d'un club d'étudiants du 19e siècle.
Lettonie|Presque celui de l'Autriche, en rouge plus sombre. Il aurait plus de 700 ans.
Hongrie|Les couleurs de l'Italie, mais couchées.
Roumanie|Presque le même que celui du Tchad. Il y a même eu une dispute.
Bulgarie|Le drapeau russe, avec du vert à la place du bleu.
Slovaquie|Presque le même que la Slovénie. Les ambassades s'échangent, dit-on, le courrier mal adressé.
Slovénie|Presque le même que la Slovaquie. Les ambassades s'échangent, dit-on, le courrier mal adressé.
Malte|La petite croix est une médaille donnée par le roi d'Angleterre à toute l'île, pour son courage pendant la guerre.
Uruguay|Un soleil avec un visage, comme chez le voisin argentin.
Venezuela|On a ajouté une huitième étoile en 2006.
Bolivie|Le pays n'a plus la mer, mais il a gardé un drapeau pour sa marine.
Paraguay|Le seul pays dont le drapeau n'a pas le même dessin devant et derrière.
Panama|Dessiné par le fils du premier président, et cousu en cachette par sa femme.
République dominicaine|Le seul drapeau de pays avec une Bible au milieu.
Haïti|On raconte qu'on a déchiré le blanc du drapeau français et recousu le reste. Et aux Jeux de 1936, surprise : c'était le même que celui du Liechtenstein.
Éthiopie|Ses couleurs ont inspiré plein de pays africains.
Ghana|Le premier pays d'Afrique à reprendre les couleurs de l'Éthiopie à son indépendance, avec une étoile noire au milieu.
Ouganda|L'oiseau est une grue couronnée. Elle est de profil, avec une patte levée : le pays avance.
Iran|Une même phrase y est écrite 22 fois, sur les bords des bandes.
Qatar|Le drapeau le plus allongé du monde. La couleur vient d'une teinture tirée de coquillages, qui brunissait au soleil.
Mongolie|À gauche, un symbole avec un feu, un soleil et une lune.
Cambodge|Le seul drapeau de pays, ou presque, avec un vrai monument : Angkor Vat.
Philippines|En temps de guerre, on le retourne : le rouge passe en haut.
Malaisie|Quatorze bandes. Beaucoup le prennent pour l'américain, de loin.
Singapour|Un croissant pour un pays jeune, et cinq étoiles.
Kazakhstan|Un aigle des steppes sous un soleil.
Géorgie|Cinq croix. Il n'a été adopté qu'en 2004.
Sri Lanka|Un lion avec une épée. Certains le trouvent l'un des plus beaux du monde.
Macédoine du Nord|Le pays a dû changer de drapeau, puis de nom, à cause d'une dispute avec la Grèce.
Barbade|Le trident est cassé exprès : le pays a rompu avec son passé de colonie.
Seychelles|Cinq rayons de couleur qui partent d'un coin. On ne le confond avec aucun autre.
`),
  pays: L(`
France|Avec l'outre-mer, elle a douze fuseaux horaires : plus que la Russie.
Italie|Une botte, qui tape dans la Sicile.
Espagne|Deux de ses villes, Ceuta et Melilla, sont en Afrique.
Portugal|C'est le pays le plus à l'ouest du continent européen.
Royaume-Uni|Où que vous soyez là-bas, la mer est à moins de 120 kilomètres environ.
Allemagne|Elle touche neuf pays, un record dans l'Union européenne.
Norvège|Avec tous ses fjords, sa côte ferait plus de deux fois le tour de la Terre.
Suède|Elle détient le record du nombre d'îles : plus de 260 000. Presque toutes désertes.
Finlande|Plus de 180 000 lacs, et environ trois millions de saunas pour cinq millions et demi d'habitants.
Islande|Il n'y a presque pas de moustiques. Le premier n'a été trouvé qu'en 2025.
Grèce|Environ 6 000 îles et îlots, dont un peu plus de 200 habités.
Turquie|Une petite partie est en Europe, le reste en Asie.
États-Unis|L'Alaska, tout en haut, a été acheté aux Russes en 1867, pour 7,2 millions de dollars.
Canada|La plus longue côte du monde : plus de 200 000 kilomètres.
Mexique|La péninsule du Yucatán garde la trace de la météorite qui a tué les dinosaures.
Brésil|Il touche presque tous les pays d'Amérique du Sud, et même la France, en Guyane.
Argentine|Tout en bas, Ushuaïa se dit la ville la plus au sud du monde.
Chili|Plus de 4 000 kilomètres de haut, et 180 de large en moyenne.
Cuba|C'est la plus grande île des Caraïbes. On lui trouve une forme de crocodile.
Japon|Plus de 14 000 îles. Quatre d'entre elles forment presque tout le pays.
Chine|Un seul fuseau horaire pour tout le pays, sur 5 000 kilomètres.
Corée du Sud|Son voisin du nord est à moins de 60 kilomètres de la capitale.
Inde|Le pays le plus peuplé du monde, depuis 2023.
Viêt Nam|Un grand S. À son point le plus étroit, il fait environ 50 kilomètres.
Thaïlande|On lui trouve une tête d'éléphant, avec la trompe vers le bas.
Indonésie|Plus de 17 000 îles, et plus de 100 volcans actifs.
Australie|Environ 4 000 kilomètres de large : plus que la Lune.
Nouvelle-Zélande|Elle est si souvent oubliée sur les cartes que le pays en a fait une pub.
Maroc|À 14 kilomètres de l'Espagne, par le détroit de Gibraltar.
Algérie|Le plus grand pays d'Afrique. Le Sahara en couvre plus des quatre cinquièmes.
Égypte|Presque tout le monde vit au bord du Nil, sur une toute petite partie du pays.
Sénégal|Il entoure presque entièrement un autre pays : la Gambie.
Somalie|La corne de l'Afrique, c'est elle.
Afrique du Sud|Il y a un pays entier à l'intérieur : le Lesotho.
Madagascar|Elle s'est détachée de l'Inde il y a près de 90 millions d'années.
Iran|C'était la Perse, jusqu'en 1935.
Pologne|Au 18e siècle, elle a disparu des cartes pendant 123 ans.
Irlande|Aucun serpent sauvage. On dit que saint Patrick les a chassés ; en fait, c'est l'ère glaciaire.
Pérou|Il a la mer, le désert, les Andes et l'Amazonie.
Roumanie|Elle a la forme d'un poisson, d'après ses propres écoliers.
Croatie|Plus de 1 000 îles. Et le dalmatien vient de là.
Ukraine|Le plus grand pays entièrement en Europe.
Autriche|Près des deux tiers du pays sont dans les Alpes.
Tchéquie|Champions du monde de la bière : environ 130 litres par personne et par an.
Belgique|Trois langues officielles, et à une époque, 541 jours sans gouvernement.
Pays-Bas|Un quart du pays environ est sous le niveau de la mer.
Suisse|Elle a de quoi mettre tous ses habitants dans des abris souterrains.
Danemark|On n'y est jamais à plus d'une cinquantaine de kilomètres de la mer.
Hongrie|Pas de mer, mais le plus grand lac d'Europe centrale, le Balaton.
Bulgarie|On y a trouvé le plus vieil or travaillé du monde, plus de 6 000 ans.
Colombie|Le seul pays d'Amérique du Sud avec une côte sur les deux océans.
Venezuela|La plus haute chute d'eau du monde y tombe de presque un kilomètre.
Bolivie|Elle a le plus grand désert de sel du monde. On y roule en voiture.
Paraguay|Pas de mer, mais une marine.
Uruguay|Il y a trois ou quatre vaches par habitant.
RD Congo|Quatre fois la France, et la plus grande ville francophone du monde, Kinshasa.
Éthiopie|Son calendrier a treize mois, et sept à huit ans de retard sur le nôtre.
Kenya|Les meilleurs coureurs de fond viennent presque tous d'une même petite région.
Tanzanie|Le Kilimandjaro est là, et pas au Kenya.
Nigeria|Le pays le plus peuplé d'Afrique.
Cameroun|On le surnomme « l'Afrique en miniature ».
Tchad|Le lac qui lui a donné son nom a perdu neuf dixièmes de sa surface depuis les années 60.
Libye|Son drapeau a longtemps été tout vert, sans rien d'autre.
Namibie|Elle a le plus vieux désert du monde, et des dunes qui tombent dans l'océan.
Pakistan|Il partage avec la Chine le K2, le deuxième plus haut sommet du monde.
Afghanistan|La longue pointe à droite servait à séparer l'Empire russe et l'Empire britannique.
Irak|C'est là, en Mésopotamie, qu'on a inventé l'écriture.
Arabie saoudite|Quatre fois la France environ, et pas une seule rivière permanente.
Yémen|Le café « moka » porte le nom d'un de ses ports.
Birmanie|Elle a changé de capitale en 2005, pour une ville presque vide, avec une avenue à vingt voies.
Cambodge|Son grand lac change de taille avec les saisons, et la rivière coule parfois à l'envers.
Philippines|Plus de 7 600 îles.
Malaisie|Elle est coupée en deux par la mer.
Mongolie|Le pays le moins peuplé du monde pour sa taille : deux habitants au kilomètre carré.
Kazakhstan|Le plus grand pays du monde sans accès à l'océan.
Papouasie-Nouvelle-Guinée|Plus de 800 langues pour un seul pays : un record.
Sri Lanka|L'ancien nom était Ceylan, comme le thé.
Côte d'Ivoire|Le premier producteur de cacao du monde.
Mali|Au 14e siècle, son empereur, Moussa, était peut-être l'homme le plus riche de l'histoire.
Soudan|Il y a plus de pyramides qu'en Égypte.
Albanie|Des centaines de milliers de bunkers y ont été construits, un peu partout, même sur les plages.
Tunisie|C'est là que se dressait Carthage. Et qu'on a tourné Tatooine, dans « Star Wars ».
`)
};
