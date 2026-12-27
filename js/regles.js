// Les règles version télé : deux ou trois étapes très courtes, avec un dessin, puis les points. Les règles complètes restent chez le maître du jeu et sur les téléphones.
// r : les étapes [dessin, texte] ; s : ce qui change sans maître du jeu, par numéro d'étape ; p : les points [nombre, pour quoi] ; ps : les points sans maître du jeu, s'ils sont différents.
const DITES = ['mega', 'Concertez-vous, puis répondez'], TOUCHEZ = ['tel', 'Concertez-vous, puis touchez la réponse'], RATE = ['buzz', 'Raté ? Les autres peuvent buzzer'];
const BUZZ = ['buzz', 'Buzzez dès que vous savez'], PAROLE = ['mega', 'Attendez la parole, puis répondez'], ECRIT = ['edit', 'Écrivez votre réponse sur le téléphone'], JUGE = ['mega', 'Répondez à voix haute, une autre équipe juge'];
const BON = [['+2', 'bonne réponse']], REPRIS = [['+2', 'bonne réponse'], ['+1', 'au buzzer, après une erreur']], UNSEUL = [['+2', 'bonne réponse'], ['+1', 'aux autres si c’est faux']], MOTS = [['+1', 'par mot trouvé']];
const blind = (d, quoi, oeuvre) => ({ r: [[d, quoi], ['buzz', 'Buzzez dès que vous reconnaissez'], ['mega', oeuvre]], s: { 2: ['edit', oeuvre.replace(/^Dites/, 'Écrivez')] }, p: BON });
const R = {
  qcm: { r: [['list', 'Une question, quatre réponses possibles'], DITES, RATE], s: { 1: TOUCHEZ }, p: REPRIS },
  buzz: { r: [['mega', 'Une question pour tout le monde'], BUZZ, PAROLE], s: { 0: ['tv', 'Une question s’affiche pour tout le monde'], 2: JUGE }, p: BON, ps: UNSEUL },
  echelle: { r: [['theme', 'Choisissez un thème parmi trois'], ['echelle', 'Choisissez un niveau de 1 à 10'], ['mega', 'Répondez à voix haute']], s: { 2: JUGE }, p: [['+1 à +10', 'le niveau choisi'], ['0', 'si vous vous trompez']] },
  fatal: { r: [['timer', '60 secondes par équipe'], ['ok', 'Juste ? Votre chrono s’arrête'], ['no', 'Faux ? Il continue de tourner']], p: [['+6', 'dernier encore en jeu'], ['+3', 'avant-dernier']] },
  face: { r: [['face', 'Un champion par équipe'], ['des', 'La roulette choisit l’épreuve'], ['buzz', 'Buzzez avant votre adversaire']], p: [['+4', 'premier à deux manches'], ['+2', 'chacun à égalité']] },
  duel: { r: [['grille', 'Trois cases, et des noms qui défilent'], BUZZ, ['mega', 'Dites dans quelle case va le nom']], s: { 2: ['tel', 'Touchez la case où va le nom'] }, p: [['+1', 'par nom bien classé']] },
  vf: { r: [['serieux', 'Une affirmation étonnante pour votre équipe'], ['mega', 'Vrai ou faux ? Décidez et répondez']], s: { 1: ['tel', 'Vrai ou faux ? Décidez et touchez'] }, p: [['+2', 'bonne réponse'], ['0', 'si vous vous trompez']] },
  btm: { r: [['t_zik', 'On passe un extrait de chanson'], ['buzz', 'Buzzez dès que vous reconnaissez'], ['mega', 'Dites le titre et l’artiste']], s: { 2: ['edit', 'Écrivez le titre ou l’artiste'] }, p: [['+3', 'titre et artiste'], ['+1', 'un seul des deux']], ps: [['+3', 'la bonne chanson'], ['+1', 'l’artiste seulement']] },
  bte: blind('t_zik', 'Une musique de film, de série, de jeu vidéo…', 'Dites d’où elle vient'),
  btfilm: blind('t_cine', 'On passe une musique de film', 'Dites le nom du film'),
  btserie: blind('t_serie', 'On passe une musique de série', 'Dites le nom de la série'),
  btanime: blind('t_anime', 'On passe une musique d’anime', 'Dites le nom de l’anime'),
  btdisney: blind('t_disney', 'Une musique de Disney, Pixar ou Disney Channel', 'Dites le film ou la série'),
  paroles: { r: [['list', 'Choisissez une chanson parmi cinq'], ['t_zik', 'On chante, puis la musique se coupe'], ['paroles', 'Chantez la suite : un tiret par lettre']], s: { 2: ['paroles', 'Chantez la suite, une autre équipe juge'] }, p: [['+3', 'tous les mots'], ['0', 'si vous vous trompez']] },
  juke: { r: [['juke', 'Choisissez un style de musique'], ['t_zik', 'Trois extraits, rien que pour vous'], ['mega', 'Dites le titre et l’artiste']], s: { 2: ['edit', 'Écrivez le titre ou l’artiste'] }, p: [['+3', 'titre et artiste'], ['+1', 'un seul des deux']], ps: [['+3', 'la bonne chanson'], ['+1', 'l’artiste seulement']] },
  images: { r: [['images', 'Une photo s’affiche'], BUZZ, ['eye', 'L’image se cache : répondez']], s: { 2: ['edit', 'L’image se cache : écrivez la réponse'] }, p: BON },
  flou: { r: [['flou', 'Une image floue devient nette'], BUZZ, ['timer', 'Plus vous êtes rapides, plus ça rapporte']], p: [['+5', 'tout de suite'], ['+1', 'à la fin']] },
  lieu: { r: [['lieu', 'Un lieu s’affiche'], ['tel', 'Placez-le sur la carte de votre téléphone'], ['trophy', 'La plus proche gagne']], p: [['+5', 'pile dessus'], ['+3', 'la plus proche'], ['+1', 'la deuxième']] },
  serieux: { r: [['serieux', 'Une histoire vraie, quatre réponses'], DITES, RATE], s: { 1: TOUCHEZ }, p: REPRIS },
  nombre: { r: [['nombre', 'La réponse est un nombre'], ['tel', 'Tapez votre estimation, en secret'], ['trophy', 'La plus proche gagne']], p: [['+5', 'le nombre exact'], ['+3', 'la plus proche'], ['+1', 'la deuxième']] },
  indices: { r: [['indices', 'Cinq indices, du plus dur au plus facile'], BUZZ, ['no', 'Un seul essai par énigme']], p: [['+5', 'au premier indice'], ['−1', 'à chaque nouvel indice']] },
  emoji: { r: [['emoji', 'Des emojis cachent un titre'], BUZZ, PAROLE], s: { 2: ECRIT }, p: BON },
  ordre: { r: [['ordre', 'Quatre éléments à remettre en ordre'], ['mega', 'Concertez-vous, puis donnez l’ordre']], s: { 1: ['tel', 'Touchez-les dans l’ordre et validez'] }, p: [['+3', 'tout est dans l’ordre'], ['+1', 'deux bien placés']] },
  intrus: { r: [['intrus', 'Quatre propositions, un seul intrus'], DITES, RATE], s: { 1: ['tel', 'Concertez-vous, puis touchez l’intrus'] }, p: REPRIS },
  encheres: { r: [['tel', 'Tapez en secret combien vous en citerez'], ['mega', 'La plus grosse annonce joue'], ['timer', '45 secondes pour y arriver']], p: [['Réussi', 'le nombre annoncé'], ['Raté', '+2 pour les autres']] },
  interdit: { r: [['mega', 'Une personne fait deviner des mots'], ['interdit', 'Sans dire les mots interdits'], ['timer', '60 secondes']], p: MOTS },
  mime: { r: [['mime', 'Une personne mime les mots'], ['chut', 'Sans parler ni faire de bruit'], ['timer', '60 secondes']], p: MOTS },
  gribouille: { r: [['gribouille', 'Une personne dessine les mots'], ['chut', 'Ni lettres, ni chiffres, ni paroles'], ['timer', '60 secondes']], p: MOTS },
  fredonne: { r: [['fredonne', 'Une personne fredonne des chansons'], ['chut', 'Sans les paroles'], ['timer', '60 secondes']], p: [['+1', 'par titre trouvé']] },
  repliques: { r: [['repliques', 'Une phrase célèbre'], BUZZ, ['mega', 'Dites d’où elle vient, ou qui l’a dite']], s: { 2: ['edit', 'Écrivez d’où elle vient, ou qui l’a dite'] }, p: BON },
  pari: { r: [['theme', 'Vous ne connaissez que le sujet'], ['pari', 'Pariez de 1 à 5 points'], ['mega', 'Répondez à la question']], s: { 2: ['tel', 'Touchez la bonne réponse'] }, p: [['Gagné', 'vous prenez votre pari'], ['Perdu', 'vous le perdez']] },
  rafale: { r: [['timer', 'Une minute, une équipe à la fois'], ['mega', 'Répondez à toute vitesse'], ['skip', 'Vous séchez ? Dites « je passe »']], p: [['+1', 'par bonne réponse']] },
  drapeaux: { r: [['drapeaux', 'Un drapeau, quatre pays'], DITES, RATE], s: { 1: TOUCHEZ }, p: REPRIS },
  pays: { r: [['pays', 'La forme d’un pays, quatre noms'], DITES, RATE], s: { 1: TOUCHEZ }, p: REPRIS },
  voyelles: { r: [['voyelles', 'Un nom sans ses voyelles : TTNC, c’est Titanic'], BUZZ, PAROLE], s: { 2: ECRIT }, p: BON },
  anagrammes: { r: [['anagrammes', 'Un mot dont les lettres sont mélangées'], BUZZ, PAROLE], s: { 2: ECRIT }, p: BON },
  commun: { r: [['commun', 'Quatre mots ont quelque chose en commun'], BUZZ, ['mega', 'Dites ce qui les relie']], s: { 2: JUGE }, p: BON, ps: UNSEUL },
  phrase: { r: [['phrase', 'Le début d’une phrase connue'], BUZZ, ['mega', 'Donnez la suite']], s: { 2: ['mega', 'Donnez la suite, une autre équipe juge'] }, p: BON, ps: UNSEUL },
  traduit: { r: [['traduit', 'Un titre anglais traduit mot à mot'], BUZZ, ['mega', 'Donnez le vrai titre']], s: { 2: ['edit', 'Écrivez le vrai titre'] }, p: BON },
  plusmoins: { r: [['plusmoins', 'Deux candidats, une question'], ['mega', 'Dites lequel l’emporte']], s: { 1: ['tel', 'Touchez celui qui l’emporte'] }, p: [['+2', 'bonne réponse'], ['0', 'si vous vous trompez']] },
  bac: { r: [['bac', 'Une lettre, cinq catégories'], ['tel', 'Tapez un mot pour chacune'], ['timer', 'Une équipe a fini ? Dépêchez-vous']], p: [['+1', 'par mot accepté']] },
  cash: { r: [['cash', 'Cash : aucune aide'], ['qcm', 'Carré : quatre réponses possibles'], ['plusmoins', 'Duo : deux réponses possibles']], p: [['+4', 'en cash'], ['+2', 'en carré'], ['+1', 'en duo']] },
  carte: { r: [['theme', 'Choisissez un thème parmi trois'], ['up', 'Trois questions, de plus en plus dures'], ['mega', 'Répondez à voix haute']], s: { 2: JUGE }, p: [['+1', 'la première'], ['+2', 'la deuxième'], ['+3', 'la troisième']] },
  quitte: { r: [['theme', 'Choisissez un thème, répondez'], ['quitte', 'Arrêtez-vous, ou tentez de doubler'], ['no', 'Une erreur, et vous repartez avec zéro']], p: [['1, 2, 4, 8', 'points, si vous osez continuer']] },
  cadeau: { r: [['theme', 'Choisissez un thème parmi trois'], ['cadeau', 'Offrez-le à l’équipe que ça embête'], ['mega', 'Elle répond à une question dessus']], p: [['+2', 'pour elle si elle trouve'], ['+2', 'pour vous si elle se trompe']] },
  expert: { r: [['theme', 'Choisissez un thème et votre expert'], ['expert', 'Il répond seul, personne ne souffle'], ['timer', '45 secondes']], p: [['+1', 'par bonne réponse']] },
  grille: { r: [['tel', 'Touchez une case : un thème et des points'], ['mega', 'Répondez à voix haute'], RATE], s: { 1: JUGE, 2: ['ok', 'Une erreur ne coûte rien'] }, p: [['+1 à +4', 'selon la case']] },
  nioui: { r: [['mega', 'Une personne répond à toutes les questions'], ['nioui', 'Sans jamais dire « oui » ni « non »'], ['timer', 'Tenez 45 secondes']], p: [['+3', 'jusqu’au bout'], ['+2', 'après 30 secondes'], ['+1', 'après 15 secondes']] },
  marathon: { r: [['chut', 'Une personne écoute huit questions'], ['ordre', 'Elle répond ensuite, dans l’ordre'], ['timer', '60 secondes']], p: [['+2', 'par bonne réponse'], ['+4', 'bonus si tout est juste']] }
};
/** Les règles à montrer sur la télé. seul : il n'y a pas de maître du jeu. */
export function court(k, seul) { const x = R[k]; return x && { r: x.r.map((e, i) => seul && x.s?.[i] || e), p: seul && x.ps || x.p }; }
