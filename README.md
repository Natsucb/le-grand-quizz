# Le grand Quizz

Un jeu télé à la maison : avec ou sans maître du jeu, des équipes, 54 épreuves, un buzzer sur chaque téléphone, un jingle par épreuve.
On joue tous dans la même pièce ; le site sert de support.

**Jouer : https://legrandquizz.com/**

## Lancer une partie

1. **Maître du jeu** : ouvrez le site sur l'iPad (ou un ordinateur) et touchez « Maître du jeu ». Un code et un QR code s'affichent.
2. **Équipes** : un premier téléphone par équipe scanne le QR code et touche « Créer une équipe » (nom, couleur, son de buzzer). De 2 à 8 équipes. Une équipe sans téléphone peut être ajoutée à la main.
   **Grande équipe ?** Les autres joueurs scannent le même code et touchent « Rejoindre une équipe » : jusqu'à dix téléphones par équipe, chacun avec son buzzer. Le premier qui buzze donne la main à son équipe, et son prénom s'affiche.
3. **TV (facultatif)** : sur l'ordinateur relié à la télé, ouvrez le site, choisissez « Écran TV », entrez le code et cliquez une fois sur la page pour autoriser le son. Une tablette peut aussi servir d'écran. Dès qu'une TV est connectée, tout le son sort d'elle ; pour le garder chez le maître du jeu : Réglages, « Sur cet appareil ».
4. Choisissez une formule (En famille, Express, À vous de choisir, Classique, Au buzzer, Fous rires, Plein les yeux, Grande soirée, Spécial blind test, Mots et méninges, Musique et écran) ou composez votre programme, puis « Lancer la partie ».

**Le maître du jeu lit les questions à voix haute**, avec les propositions s'il y en a. Elles ne s'affichent jamais sur les téléphones. Les téléphones servent de buzzer et disent à qui c'est le tour. La TV donne le tour, le chrono, les scores et tout ce qui se devine avec les yeux : images, drapeaux, silhouettes, emojis et lettres. Elle affiche aussi la question et ses propositions dans les épreuves à choix (Le Grand Départ, Sérieusement ?!, Vrai ou Faux, L'Intrus, Le Match, Le Pari, Drapeaux, Silhouettes, Dans quelle case ?, Remets de l'ordre, et Cash, carré ou duo une fois le carré ou le duo demandé). Partout ailleurs, elle ne montre pas la question. Les propositions apparaissent une par une, au rythme de la lecture, sans rien toucher. Quand le maître du jeu valide, un roulement de tambour de deux secondes précède la réponse (« Je me suis trompé » l'annule, « Montrer tout de suite » l'écourte), puis la bonne case s'allume en vert. Sans TV, il n'y a pas de roulement.
Les points se corrigent à tout moment avec les boutons − et + sous chaque équipe.

Sans TV, pour les drapeaux, silhouettes, emojis, lettres et la grille de thèmes, le bouton « Montrer à tous » passe l'image en plein écran, sans la réponse : tournez l'iPad vers les joueurs.

### Rejoindre une partie depuis l'appli

Quand le jeu est installé, l'appareil photo du téléphone ouvre le QR code dans le navigateur, pas dans l'appli. Touchez plutôt « Équipe », puis « Scanner le QR code » : le jeu le lit lui-même. Le même bouton existe pour l'écran TV et pour « Changer d'appareil ». Sans autorisation de l'appareil photo, on peut prendre le code en photo ou le taper.

### Installer le jeu comme une appli

L'accueil propose « Installer le jeu comme une appli ». Sur Android et sur ordinateur (Chrome, Edge), le navigateur ouvre sa fenêtre d'installation. Sur iPhone et iPad, Apple ne le permet pas : le bouton montre les gestes (Partager, « Sur l'écran d'accueil »). Il disparaît quand le jeu est ouvert depuis son icône. Tout est dans `js/installer.js`.

## Jouer sans maître du jeu

Il faut un écran que tout le monde voit (ordinateur relié à la télé, ou tablette) et au moins deux téléphones. Tout le monde joue.

1. Sur la télé, ouvrez le site, touchez « Jouer sans maître du jeu », puis « Cet écran est la télé ».
2. Chaque équipe scanne le QR code. Le premier téléphone inscrit choisit la formule, le niveau et le rythme, puis lance la partie.
3. La télé affiche les règles, les questions, les réponses et les anecdotes, et passe à la suite toute seule. On va plus vite en touchant « On passe à la suite » sur tous les téléphones.

Il y a trois façons de répondre, rappelées au début de chaque épreuve :

- **toucher sa réponse** sur le téléphone, quand il y a des propositions ;
- **buzzer puis écrire** quelques lettres et choisir dans les suggestions (blind tests, photos, emojis, répliques). Les petites fautes de frappe sont acceptées ;
- **répondre à voix haute** : le téléphone d'une autre équipe affiche la bonne réponse et deux boutons, « Juste » et « Faux ».

Les équipes choisissent elles-mêmes leurs thèmes. « Pause » est sur chaque téléphone et sur la télé. Si la page de la télé se recharge, touchez « Reprendre la partie ». Au Petit Bac, les équipes contestent elles-mêmes les mots des autres, et la première copie complète rapporte 1 point bonus.

**La régie** (`js/regie.js`) est sur le téléphone de la première équipe inscrite (bouton couronne) et sur la télé : avancer, passer une question ou une épreuve, corriger les points, changer le programme et les réglages, lancer un bruitage. Elle ne montre jamais une réponse. Si ce téléphone s'éteint, l'équipe suivante prend le relais.

**Quelqu'un est parti ?** Le code reste affiché en haut de la télé et sur chaque téléphone (bouton QR code). Sur le même téléphone, l'accueil propose « Revenir dans la partie ». Avec un autre téléphone, on scanne le code et on reprend la place de l'équipe, avec ses points. Si plus personne n'est là, la partie se met en pause.

## L'Île aux Couronnes, le jeu de plateau

Deux façons de jouer, à choisir avant de lancer la partie, avec ou sans maître du jeu : le plateau télé (les épreuves s'enchaînent) ou **L'Île aux Couronnes**, un jeu de plateau en 5, 8 ou 12 tours. Tout s'y passe sur l'île, épreuves et podium compris.

- **Le tour** : un dé de 1 à 10 dit qui commence. Chaque équipe lance ensuite le dé depuis son téléphone et avance sur les 91 cases. Aux cinq carrefours, elle choisit sa route ; son téléphone lui dit à combien de cases est la couronne.
- **Cinq régions** : le port, le lagon, la fête foraine, le volcan et la jungle. Les traverser toutes rapporte 15 pièces.
- **Le but** : 20 pièces achètent une couronne, qui réapparaît ailleurs. Le plus de couronnes gagne ; en cas d'égalité, on compte les pièces.
- **Les cases** : pièces, pièges, événements, questions, duels, roue de la chance, coffres. Et des lieux où l'on s'arrête en passant : le marché (douze objets, jusqu'à trois dans le sac), le capitaine Aileron qui vole pour vous, la navette, la tirelire, la marmite.
- **L'île bouge** : la marée recouvre les pontons du lagon, le volcan gronde puis recouvre son chemin de lave.
- **Les compagnons** : de temps en temps, un personnage débarque. La première équipe qui le croise lance une épreuve ; qui la gagne l'emmène trois tours, avec son pouvoir.
- **L'épreuve** : à la fin du tour, l'équipe en bas du classement en choisit une parmi trois, tirées du programme de la soirée. Elle se joue chacun pour soi, en deux camps, ou seul contre tous, et rapporte des pièces à tout le monde.
- **La dernière ligne droite** : tout compte double, et une roue change la fin de partie. Des primes tombent ensuite, puis c'est le podium.

Les règles sont dans `js/ile.js`, ce qu'on lit sur la télé, les téléphones et la tablette dans `js/ile-vues.js` et `css/ile.css`. L'île en 3D est dans `js/studio-ile.js` (le sol, la mer et le ciel dans `js/ile-nature.js`, les pas des pions dans `js/ile-pions.js`). Pendant une épreuve, `js/studio.js` dessine les pupitres et l'écran par-dessus l'arène. Une télé sans 3D montre la carte vue de haut (`js/ile-carte2d.js`), une photo de l'île faite par `tools/ile_photo.js`. Le chemin, les cases et le relief viennent de `tools/blender/ile_carte.py` ; les objets, de `tools/blender/ile.py`.

## Le mode apéro

Dans les réglages, avec ou sans maître du jeu (`js/apero.js`). L'équipe qui gagne une épreuve distribue des gorgées depuis son téléphone, la dernière en boit. Trois niveaux, shots en option, un petit évènement toutes les trois épreuves, une pause eau toutes les demi-heures et jamais plus de cinq gorgées par équipe à la fois. L'ardoise de la soirée s'affiche à la fin.

### Les familles d'épreuves

- **Thème au choix** : À la carte (un thème parmi trois, trois questions), La Grille, Cadeau empoisonné, Quitte ou double, L'Expert, Le Juke-box et L'Échelle. Dans La Grille, l'équipe touche elle-même sa case sur son téléphone principal ; en cas d'erreur, le maître du jeu a un bouton « Changer de case ».
- **À vous de chanter** : dans Chantez la suite, une équipe choisit sa chanson parmi cinq. La TV passe l'extrait avec ses paroles, puis coupe la musique : l'équipe a 30 secondes pour chanter la ligne suivante, affichée avec un tiret par lettre. Chaque chanson annonce son nombre de mots à trouver, de 3 à 8, et rapporte autant de points ; quand la ligne est plus longue, son début est donné. Personne ne peut reprendre la main. Il faut une TV.
- **Chacun son tour** : une question par équipe, à voix haute. Dans certaines épreuves, les autres peuvent reprendre au buzzer en cas d'erreur.
- **La Rafale** : après chaque passage, la TV montre toutes les questions avec leurs réponses, les ratées d'abord, page par page. La même liste s'affiche chez le maître du jeu.
- **Dernier Chrono** : chaque équipe a son chrono de 60 secondes, qui ne tourne que pendant son tour. Une bonne réponse l'arrête, puis le jeu attend : le maître du jeu lance lui-même le chrono de l'équipe suivante (sans maître du jeu, l'équipe le lance depuis son téléphone) ; une erreur le laisse tourner. À zéro, l'équipe est éliminée. La dernière encore en jeu gagne 6 points, l'avant-dernière 3 (à partir de trois équipes). Le maître du jeu peut mettre en pause, annuler sa dernière réponse, ou rendre trois secondes quand la réponse est tombée sur le gong. Les questions sont celles de La Rafale.
- **Le Duel** : deux équipes envoient chacune un joueur, et une roulette tire l'épreuve au sort (blind test, emojis, image floue, anagramme…). Trois manches au maximum : le premier qui en gagne deux rapporte 4 points, une égalité 2 points chacun. Toutes les équipes passent autant de fois. Avec un nombre impair d'équipes, chacune joue deux duels.
- **Un duel quand vous voulez** : entre deux épreuves, chaque équipe a un bouton « Duel » sur son téléphone principal. Elle choisit une équipe (et la personne, si plusieurs prénoms sont inscrits), un jeu, et une seule question décide. Si elle gagne, elle vole 3 points à l'autre ; sinon rien ne bouge. Un duel par équipe toutes les 30 minutes. Le maître du jeu peut l'annuler, ou couper les duels dans Réglages.
- **Quelle marque ?** : un logo vu de tout près, qui recule petit à petit. 5 points au début, 1 à la fin. Quand le logo contient le nom de la marque, il est effacé jusqu'à la réponse. Il faut une TV.
- **Pile à temps** : un temps à atteindre s'affiche, par exemple 9 secondes. Après un décompte 3, 2, 1, le chrono défile au millième, puis se cache au bout de deux secondes et demie. Chaque équipe compte dans sa tête et appuie sur son téléphone. La plus proche gagne 3 points, ou 5 à un dixième de seconde près. L'heure de l'appui est prise sur le téléphone, à la même heure que la TV : le réseau ne fausse rien.
- **Le Curseur** : une ligne va d'un extrême à l'autre, par exemple de « nul » à « génial ». Une personne voit la cible en secret sur le téléphone de son équipe et donne un seul indice. Les autres placent le curseur : 4, 3 ou 2 points selon la distance. Les 90 lignes sont dans `data/curseur.js`.
- **Le Coffre** : quatre petites énigmes (une suite, un calcul, un jeu de lettres, une question) donnent un code à quatre chiffres. La première équipe qui l'ouvre gagne 5 points. Un mauvais code bloque le clavier 8 secondes. Si personne ne trouve, un chiffre est donné, puis un deuxième, et le coffre vaut 1 point de moins à chaque fois. Les 140 énigmes sont dans `data/coffre.js`.
- **C'est combien ?** : un objet s'affiche sur la TV, chaque équipe tape son prix en euros sur son téléphone, en secret. Le vrai prix tombe, et la plus proche gagne la manche (3 points, ou 5 à 1 % près). Il faut une TV.
- **Au buzzer** : blind tests, répliques, emojis, etc.
- **Un point sur la carte** : dans Où est-ce ?, chaque équipe place un lieu sur la carte de son téléphone. La plus proche gagne. Dès qu’une équipe valide, il reste 30 secondes aux autres.
- **Réponse écrite** (facultatif) : Au Pif, C'est combien ?, Petit Bac, et l'offre secrète de Qui dit mieux ? sont les seules épreuves où l'on écrit sur le téléphone.

Une ligne « À faire » indique au maître du jeu quoi lire et quoi attendre à chaque étape. Le bouton « Comment jouer » résume tout.

### Plusieurs téléphones dans une équipe

Le premier téléphone est le **téléphone principal** : lui seul envoie les rares réponses écrites et affiche les cartes secrètes (mime, dessin, mots interdits), pour que les coéquipiers ne voient pas la réponse. Les autres servent de buzzers. Si le téléphone principal s'éteint, un coéquipier peut prendre le relais d'un geste. On peut rejoindre une équipe en cours de partie.

### Les emotes

En touchant sa mascotte en haut de son téléphone, une équipe lui fait faire un geste sur la télé : danse, coucou, bravo, mort de rire, salto, toupie, bisou, trop fort, quoi, snif, grrr, dodo. Pendant une question, la mascotte passe juste la tête dans un coin de l'écran. Une emote toutes les deux secondes par équipe. Le maître du jeu peut les couper dans les réglages.

### Pour toutes les générations

- **Un essai pour du beurre** : quand une épreuve s'annonce, le maître du jeu peut lancer un essai avant de commencer. Une seule question ou une seule équipe, aucun point compté, puis on revient aux règles. « Arrêter l'essai » y met fin à tout moment.
- La formule **« En famille »** est réglée par défaut, avec un temps de réponse « Tranquille » (une fois et demie plus long). « Normal » et « Rapide » se choisissent au salon ou dans les réglages.
- Le Blind Test Musique passe 65 % de titres sortis depuis 2000, et les blind tests dosent les styles selon leur popularité : tubes et chanson française souvent, jazz, K-pop ou pop japonaise plus rarement (réglage `POIDS` dans `js/contenu.js`). Chaque style peut être retiré dans les réglages.
- Les chants de Noël sont activés du 25 novembre au 6 janvier ; le reste de l'année, on peut les remettre dans les réglages.

### La difficulté

- Les questions de culture générale sont classées en trois niveaux. Une épreuve commence doucement et finit fort, et au même tour toutes les équipes ont le même niveau.
- « Difficulté des questions » (Facile, Équilibrée, Corsée) se choisit au salon ou dans les réglages.
- À la carte, Quitte ou double, La Grille et L'Échelle gardent leurs propres niveaux : plus une question rapporte, plus elle est dure.

### Une seule voix à la fois

Aucune épreuve ne demande de répondre en même temps à voix haute. Selon l'épreuve, on buzze avant de parler, on répond en silence sur le téléphone, ou une seule équipe a la parole. Un bandeau le rappelle sur les téléphones et la TV. Si une équipe parle sans avoir la main, le bouton « Carton » du maître du jeu lui retire 1 point et, au buzzer, l'écarte de la question.

### À savoir avant la soirée

- Il faut **Internet** sur tous les appareils (Wi-Fi ou 4G, pas forcément le même réseau).
- Sur iPad et iPhone, **désactivez le mode silencieux** et montez le volume. Une enceinte Bluetooth fait une vraie différence.
- Gardez la page du maître du jeu **ouverte et au premier plan** : c'est elle qui fait tourner la partie. Si elle se recharge, touchez « Reprendre » : tout est conservé.
- **Changer d'appareil en pleine partie** : Menu, « Changer d'appareil ». L'autre appareil scanne le code et touche « Continuer ici » : il récupère les équipes, les scores et la question en cours. Si l'appareil du maître du jeu s'éteint d'un coup, la télé et les téléphones gardent une copie de la partie : sur un autre appareil, touchez « Changer d'appareil », entrez le code de la partie et laissez le code secret vide.
- **Compte rendu de soirée** : sur le podium final, un bouton prépare un texte à envoyer (temps passé, questions signalées, questions que personne n'a trouvées, soucis de son ou de connexion). Il ne contient aucun nom.
- **Une question ratée ?** Le bouton « Nulle » la retire du jeu sur cet appareil et en pose une autre. La liste des questions signalées se partage depuis le podium ou les réglages ; faites-le le soir même, car le navigateur peut effacer sa mémoire.
- Une question déjà posée ne revient qu'une fois toutes les autres épuisées (mémoire propre à l'appareil).

**La voix du présentateur** : la télé lit à voix haute les règles, les questions avec leurs propositions, et les réponses. Le chrono attend la fin de la phrase, et la musique baisse pendant qu'elle parle. C'est la voix française de l'appareil (`js/voix.js`), donc rien à télécharger ; si l'appareil n'en a pas, le réglage n'apparaît pas. Le premier téléphone choisit « Règles et questions », « Règles et scores » ou « Sans voix », et peut la couper pendant une pause.

## Les questions

Tout est dans `data/`, un fichier par type, une ligne par question. La première ligne de chaque fichier rappelle le format, par exemple dans `data/qcm.js` :

```
geo2|Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth
```

Le chiffre après le thème est la difficulté, dans `qcm.js`, `buzz.js` et `serieux.js` : 1 si la plupart des gens trouvent, 2 si c'est la moitié, 3 si une ou deux personnes sur dix trouvent. Dans `echelle.js`, les dix questions d'un thème vont de la plus facile à la plus dure (barème en tête du fichier).

Pour « Voyelles volées » et « Lettres en vrac », écrivez le mot normalement : le jeu retire les voyelles ou mélange les lettres tout seul.

Vous pouvez modifier ces fichiers directement sur GitHub (icône crayon) ; le site se met à jour en une ou deux minutes.

### Blind tests

Les titres sont dans `tools/titres_musique.txt` et `tools/titres_ecran.txt`. Après une modification :

```
node tools/blindtest.mjs                # iTunes et Deezer
node tools/blindtest.mjs --sans-itunes  # Deezer seulement
node tools/blindtest.mjs --nouveaux     # garde les titres déjà trouvés, cherche les autres
```

Un identifiant de morceau Deezer en fin de ligne impose la bonne version (4e champ pour la musique, 6e pour l'écran). Pour la musique, le 5e champ donne les autres catégories, et le 6e l'époque d'un titre récent rangé dans un genre (rock, rap, zouk…).

Dans le Blind Test Musique, 65 % des titres sont sortis depuis 2000 (réglage `PART_RECENTE` dans `js/contenu.js`), le reste vient de toutes les époques d'avant. Dans le Blind Test Disney, et dans les Disney du Blind Test Écran, un titre sur cinq vient de Disney Channel (réglage `PART_CHANNEL`).

Aucune musique n'est stockée ici : le site lit les extraits de 30 secondes proposés par Deezer, et à défaut par iTunes. Avant de proposer une chanson, il vérifie que son extrait est bien ouvert dans le pays où l'on joue.

### Images des œuvres

Quand un film, une série, un anime, un dessin animé ou un jeu est reconnu, l'écran montre jusqu'à trois vues de sa bande-annonce ou de son générique à la place de la pochette de l'album. Les adresses (YouTube) sont dans `data/oeuvres.js`. Après avoir ajouté des titres au blind test écran : `python3 tools/oeuvres.py`, puis regardez le résultat. Si une vidéo disparaît, la pochette revient.

### Chantez la suite

Aucune parole n'est stockée ici. `data/paroles.js` contient seulement des numéros : la chanson chez [LRCLIB](https://lrclib.net) (un service libre et gratuit de paroles minutées), l'extrait chez Deezer, le décalage entre les deux, la seconde où couper et la signature de la ligne à trouver. Le site va chercher les paroles au moment de jouer. Si elles manquent ou si elles ont changé, la chanson n'est pas proposée ; si LRCLIB ne répond pas du tout, l'épreuve peut être passée.

Pour ajouter des chansons : `python3 tools/paroles.py` (sherpa-onnx et un modèle Whisper, voir l'en-tête du fichier). L'outil écoute chaque extrait, cale les paroles dessus, choisit la ligne à cacher et vérifie qu'on ne l'entend pas avant la coupure.

### La télé en 3D

Le studio en relief (`js/studio*.js`, `js/mascottes3d.js`, `css/tele.css`) se charge seulement sur l'écran TV. La qualité s'adapte toute seule à la puissance de l'appareil, mesurée toutes les 2 secondes : si l'écran peine, on enlève des halos, des ombres, des reflets et une partie du public, jamais de la netteté, et les effets reviennent quand il est de nouveau à l'aise. S'il ne suit toujours pas au niveau le plus léger, la télé reprend son décor dessiné pendant trois jours. Pour essayer un niveau : `&qualite=0` à `&qualite=5` dans l'adresse de la télé. Dans la salle d'attente, le bouton en haut à droite permet de choisir. On peut aussi forcer le choix dans l'adresse de la télé : `&3d=1` ou `&3d=0`.

Du 1er décembre au 6 janvier, le jeu se décore pour Noël tout seul : sapins, guirlandes, neige légère, public en bonnets (`js/saison.js`, `js/studio-noel.js`). Le maître du jeu peut l'enlever dans ses réglages, et la télé le propose à l'accueil quand on joue sans maître du jeu. Pour voir le décor hors saison, ou sans : `?noel=1` ou `?noel=0` dans l'adresse.

## Fonctionnement

Site statique sans compilation. L'appareil du maître du jeu tient la partie et la partage avec les autres par deux chemins à la fois, pour qu'une panne de l'un ne bloque pas le jeu : WebRTC (serveur public PeerJS) et MQTT (serveurs publics EMQX et HiveMQ). Ces messages (noms d'équipes, questions, buzz) ne sont pas confidentiels : évitez les informations privées dans les noms.

`photos.html` affiche toutes les photos d'« Arrêt sur image » et de « L'Image cachée », avec leur réponse, et signale celles qui ne se chargent pas (réservé au maître du jeu).
Pour essayer seul, `demo.html` réunit le maître du jeu, la TV et deux téléphones sur un écran, sans toucher à une partie en cours.
Avant chaque mise en ligne : `python3 tools/version.py`, pour que les navigateurs ne mélangent pas anciens et nouveaux fichiers.
Pour essayer en local : `python3 -m http.server` dans ce dossier.
Pour refabriquer les lettres en relief, si les polices changent : `python3 tools/lettres.py` (fonttools et brotli).
Pour refabriquer les sons : `python3 tools/sons.py` pour les musiques d'ambiance, les réponses et les bruitages, `python3 tools/jingles.py` pour les jingles des épreuves, `python3 tools/buzzers.py` pour les 78 buzzers (numpy, mido, fluidsynth et ffmpeg ; les banques et les prises de son à fournir sont citées dans `sounds/CREDITS.md`).
Pour resculpter une mascotte ou un accessoire : `python3 tools/mascottes.py chat` ou `python3 tools/accessoires.py casquette` (numpy, scipy, scikit-image et fast-simplification), puis `node tools/rendus.mjs ma chat casquette` pour ses photos. Les sculptures sont dans `modeles/`, la liste des mascottes, de leurs couleurs et des accessoires dans `js/mascottes.js`.
Pour redessiner les cartes d'« Où est-ce ? » (`img/cartes`) : `node tools/cartes.mjs <dossier>` (contours Natural Earth, domaine public ; les lieux et leurs coordonnées sont dans `data/lieux.js`).

Pour refaire les logos (`img/logos`, `data/logos.js`) : `node tools/logos.mjs <dossier>` ; la liste, les couleurs et les réponses sont dans `tools/logos.txt`.

Pour refaire les photos des mascottes et des accessoires (`img/masc`) et le sapin : `node tools/rendus.mjs` (Playwright).

Le plateau, les décors et les objets des épreuves sont modelés dans [Blender](https://www.blender.org), par des scripts (`pip install bpy pillow`, sans ouvrir le logiciel). `tools/blender/atelier.py` contient les outils communs. Chaque commande accepte des noms, pour ne refaire qu'un objet :

```
python3 tools/blender/plateau.py          # pupitres, socles, colonnes, cadre de l'écran, projecteurs
python3 tools/blender/decors.py           # enceintes, clap, rideaux, globe, grande roue…
python3 tools/blender/epreuves.py         # l'objet de chaque épreuve : volume pour la télé et image pour les téléphones
python3 tools/blender/ile_carte.py        # L'Île aux Couronnes : le chemin, les cases, le décor (js/ile-carte.js)
python3 tools/blender/ile.py              # les objets et les habitants de l'île
node tools/ile_photo.js ADRESSE vue        # la photo de la carte, à refaire quand l'île change (« objets » pour les petites images)
python3 tools/blender/buzzer.py           # le gros buzzer des téléphones
```

Les volumes vont dans `modeles/` (`p-`, `d-`, `e-`) et les images, calculées avec Cycles, dans `img/3d`. `js/formes3d.js` les pose sur le plateau. Après un changement, augmentez `TIRAGE` dans `js/mascottes.js`.

Les mascottes ont un squelette, calculé au chargement par `js/mascottes3d.js` : tête, buste, épaules, coudes, oreilles, queue, cape. Les humeurs et les petits gestes d'attente y sont décrits (`RIENS`), les emotes dans `js/emotes.js`.

Pour remonter les musiques d'attente : `python3 tools/fonds.py <dossier des morceaux>`. Pour remettre les régions sur la carte de France : `node tools/regions.mjs`.

## Crédits

- Sons, musiques d'ambiance et jingles : montés pour ce jeu à partir de prises de son du domaine public et de deux banques d'instruments libres. Le détail est dans [sounds/CREDITS.md](sounds/CREDITS.md).
- Musiques d'attente : [Kevin MacLeod](https://incompetech.com), licence CC BY 4.0, montées en boucle.
- [PeerJS](https://peerjs.com), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), [Phosphor Icons](https://phosphoricons.com), [flag-icons](https://flagicons.lipis.dev) : licence MIT.
- [jsQR](https://github.com/cozmo/jsQR) : licence Apache 2.0.
- [three.js](https://threejs.org), allégé dans `vendor/three.mjs` : licence MIT.
- Cartes : Natural Earth, domaine public. Régions de France : IGN et Insee, contours simplifiés par [Grégoire David](https://github.com/gregoiredavid/france-geojson), Licence Ouverte.
- Logos : [Simple Icons](https://simpleicons.org) et [SVG Logos](https://github.com/gilbarbara/logos), dessins en CC0. Les marques et leurs logos appartiennent à leurs propriétaires.
- Photos des célébrités et des monuments : Wikimedia Commons. Photos des objets de « C'est combien ? » : Wikimedia Commons, Open Food Facts, Open Beauty Facts et Open Products Facts (CC BY-SA 3.0), ou la photo du site de la marque ou du magasin. L'auteur ou la source est affiché sous chaque photo à la révélation.
- Polices Bagel Fat One et Bricolage Grotesque : SIL Open Font License.
- Extraits musicaux : Deezer et iTunes, © leurs ayants droit.
- Paroles de Chantez la suite : LRCLIB, lues au moment de jouer, © leurs ayants droit.

## Bande-annonce et image de partage

L'accueil propose la bande-annonce (`video/bande-annonce.mp4`), qui ne se télécharge que si on la lance. Quand on envoie le lien du site, l'aperçu utilise `img/partage.jpg` (1200 × 630).
