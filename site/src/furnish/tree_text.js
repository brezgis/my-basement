// What hangs on the tree, where (at: [how far up its middle is, degrees round]; mid: fir.js), and what the cards say. Sources are in assets/credits/tree.md.
export const ORNAMENTS = [
  { id: 'rose', kind: 'rose', size: 0.5, at: [0.38, 182], mid: -0.1, look: { colour: '#e6d6b4', open: 0.85, rings: 4, seed: 41 }, stands: true, label: 'look at the paper rose',
    title: 'A paper rose', kicker: 'After a fir tree of the 1500s',
    text: 'In 1584 Balthasar Russow described a tall fir tree in Livonia that was hung with many roses, danced round and set alight. He does not say what the roses were made of, so the paper is our own choice.\nHis page hangs on the wall of this room.' },
  { id: 'puzurs', kind: 'puzurs', size: 0.62, at: [0.3, 115], label: 'look at the straw ornament', title: 'A puzurs', kicker: 'Latvian straw work',
    text: 'The large crystal is made of twelve straws, and a thread runs through them all. In Latvia such ornaments hang over the table or in the corner of a room, where the air keeps them turning.', foot: 'After Latvian Public Broadcasting.' },
  { id: 'cucumber', kind: 'cucumber', size: 0.5, at: [0.27, 250], label: 'look at the cucumber', title: 'A glass cucumber', kicker: 'After Soviet tree ornaments of the 1950s and 1960s',
    text: 'Vegetables of blown glass joined the New Year tree in the Khrushchev years, and the cucumber was among them. Many figures of that time stood on the branch in a small metal clip, as this one does.' },
  { id: 'cosmonaut', kind: 'cosmonaut', size: 0.52, at: [0.44, 137], yaw: 0.25, label: 'look at the cosmonaut', title: 'A glass cosmonaut', kicker: 'After Soviet tree ornaments of the 1960s',
    text: 'After the first flights into space, glass rockets, satellites and cosmonauts appeared on the trees of the Soviet Union. This one is waving.' },
  { id: 'samovar', kind: 'samovar', size: 0.5, at: [0.27, 70], yaw: -0.5, label: 'look at the samovar', title: 'A glass samovar', kicker: 'After the glassblowers of Klin, Russia',
    text: 'The ornament works at Klin, near Moscow, still blows samovars by hand. This one comes with its teapot on top, where the pot keeps warm.' },
  { id: 'mouse', kind: 'mouse', size: 0.42, at: [0.38, 92], look: { colour: '#b48a4e', matte: true }, label: 'look at the mouse', title: 'A mouse with a chestnut', kicker: 'Cast in wax from a Japanese netsuke, mid 19th century',
    text: 'The carving once kept a purse hanging from a sash. It had to be smooth, so that it would not catch on silk, and the mouse has tucked itself up round its chestnut.', foot: 'Minneapolis Institute of Art, 98.105.71. The scan is CC0.' },
  { id: 'horse', kind: 'horse', size: 0.5, at: [0.27, 160], yaw: 0.3, look: { matte: true }, label: 'look at the little horse', title: 'A horse on wheels', kicker: 'After a toy from Yavoriv, Ukraine, 1912',
    text: 'The toy it was copied from is made of wood alone, without a nail or a drop of glue. The hole at the front was for a string.', foot: 'Ethnographic Museum in Kraków, MEK-105. The scan is CC0.' },
  { id: 'seadragon', kind: 'seadragon', size: 0.66, at: [0.38, 272], mid: 0.2, yaw: 1.4, look: { colour: '#4f9a72', side: 1 }, label: 'look at the seadragon', title: 'A weedy seadragon', kicker: 'Cast in green glass from a specimen of 1874',
    text: 'It is a relation of the seahorse that has grown leaves, so that it can hang in the kelp and be taken for some. It seemed a pity not to let it try a fir tree.', foot: 'Smithsonian National Museum of Natural History, USNM 111086. The scan is CC0.' },
  { id: 'ammonite', kind: 'ammonite', size: 0.44, at: [0.27, 340], yaw: 0, look: { colour: '#c9a04e' }, label: 'look at the ammonite', title: 'An ammonite', kicker: 'Cast in tin and gilded, from a fossil found in Poland',
    text: 'The animal sealed off a new chamber each time it outgrew the last one. The cut face of the fossil shows the empty rooms one by one.', foot: 'Geological Museum, AGH University, Kraków, GeolAGH-7. The scan is CC0.' },
  { id: 'lion', kind: 'lion', size: 0.5, at: [0.43, 227], look: { colour: '#b88a52', matte: true }, label: 'look at the saint and the lion', title: 'Saint Jerome and the lion', kicker: 'After Tilman Riemenschneider, about 1495',
    text: 'Jerome took a thorn out of the lion’s paw, and the lion stayed with him for the rest of his life. He is the patron of translators and librarians.', foot: 'The Cleveland Museum of Art, 1946.82. The scan is CC0.' },
  { id: 'orange', kind: 'orange', size: 0.42, at: [0.43, 47], label: 'look at the orange', title: 'A slice of orange', kicker: 'Dried slowly',
    text: 'A slice of orange that has lost its water lets the light through like a small window. It also smells better than any other ornament here.' },
  { id: 'owl', kind: 'owl', size: 0.46, at: [0.4, 2], look: { colour: '#c3c4bf' } }, { id: 'hedgehog', kind: 'hedgehog', size: 0.36, at: [0.3, 295], mid: 0.42, yaw: 1.35, look: { colour: '#8a6f4a', matte: true } },
  { id: 'robot', kind: 'robot', size: 0.48, at: [0.55, 120] }, { id: 'house', kind: 'house', size: 0.5, at: [0.44, 317], yaw: 0.35 }, { id: 'house2', kind: 'house', size: 0.46, at: [0.55, 60], yaw: -0.4, look: { wall: '#48635a' } },
  { id: 'puzurs2', kind: 'puzurs', size: 0.46, at: [0.63, 180] }, { id: 'puzurs3', kind: 'puzurs', size: 0.42, at: [0.61, 300] }, { id: 'orange2', kind: 'orange', size: 0.38, at: [0.54, 240] }, { id: 'orange3', kind: 'orange', size: 0.38, at: [0.55, 0] },
  { id: 'boar', kind: 'boar', size: 0.63, at: [0.345, 205], cord: 1.6, mid: 0.36, yaw: 0.12, label: 'look at Kaya, the boar', title: 'Kaya', text: 'Kaya is a limestone boar from Göbekli Tepe, where someone carved him thousands of years before anyone thought of decorating a tree. His name is Turkish for rock. Nobody knows what he was called at the time.',
    image: 'assets/art/kaya_photo.webp', alt: 'A worn limestone carving of a crouching boar with a long snout, seen from its left side, on a marble floor.', pixels: [1280, 853], whole: true,
    credit: ['The real boar in the Şanlıurfa museum. ', { text: 'Photo by Dosseman', href: 'https://commons.wikimedia.org/wiki/File:Urfa_old_museum_Animal_statue,_Limestone,_Neolithic,_G%C3%B6bekli_Tepe_9172.jpg' }, ', ', { text: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' }] },
  { id: 'chain', label: 'look at the paper chain', title: 'A paper chain', kicker: 'Coloured paper and paste', text: 'Each link is a strip of paper pasted into a ring through the one before. It goes round the tree a little more than once, which is where the paper ran out.' },
  { id: 'moon', label: 'look up at the top', title: 'The moon and the snail', kicker: 'Milk glass and tin', text: 'Other trees have a star at the top with a lamp in it, and this one has a moon. The snail on its lower horn is on the way up, and it is in no hurry.' },
  { id: 'stand', label: 'look at the stand', title: 'A stand that turns', kicker: 'After Johannes Carl Eckardt of Cannstatt, about 1890 to 1910', text: 'Around 1877 a mechanic in Cannstatt, near Stuttgart, had his rotating Christmas tree protected. A key wound the spring under the nickel cover, and the tree turned slowly while a cylinder inside played a carol.', foot: 'After a stand in RELíGIO, the Westphalian Museum for Religious Culture, 87-0258.' },
];

// The second boar, across the tree from Kaya, so that the two are never seen together.
ORNAMENTS.push({ id: 'yavuz', kind: 'yavuz', size: 0.63, at: [0.345, 25], cord: 1.6, mid: 0.36, yaw: 0.12, label: 'look at Yavuz', title: 'Yavuz',
  text: 'Yavuz is Kaya\'s brother. Archaeologists found the real one in 2023, with traces of red paint still on his tongue. His name is Turkish for stern, and it comes from an older word that meant bad. He was not invited.',
  image: 'assets/art/yavuz_photo.webp', alt: 'A limestone carving of a crouching boar with an open, toothed mouth and traces of red, seen from its left side on a white plinth.', pixels: [1280, 961], whole: true,
  credit: ['A museum replica of the painted boar. ', { text: 'Photo by Bautsch', href: 'https://commons.wikimedia.org/wiki/File:Wildschweinskulptur.Kalkstein.Goebeliktepe.MNR.25853.Replik.P1067669.jpg' }, ', ', { text: 'CC0', href: 'https://creativecommons.org/publicdomain/zero/1.0/' }] });

// The photographs on the mantel: where each stands (x along it), its size, and its card. They stand together as a family, and Yavuz looks in at the others.
const boar = ORNAMENTS.find(e => e.id === 'boar');
export const FAMILY = [
  { file: 'kaya_mantel', x: 2.62, y: 0.66, w: 0.78, tall: 0.52, turn: 0.1, frame: 'c#a8863f/0.4/0.9', border: 0.055, mat: 0.05, card: { ...boar, label: 'look at Kaya\'s photograph' } },
  { file: 'family_mantel', x: 1.63, y: 0.22, w: 0.84, tall: 0.56, turn: 0, frame: 'walnut', border: 0.1, mat: 0.09, card: { label: 'look at the family', title: 'The family', text: 'These animals were carved at Göbekli Tepe and now live together in the Şanlıurfa museum. Nobody is smiling, but everybody came.',
    image: 'assets/art/family_photo.webp', alt: 'Five worn stone animals stand apart on sandy ground in a museum, lit low from one side.', pixels: [1280, 853], whole: true,
    credit: [{ text: 'Photo by Dosseman', href: 'https://commons.wikimedia.org/wiki/File:Urfa_museum_Animal_statues_G%C3%B6bekli_Tepe_-_Neolithic_age_4778.jpg' }, ', ', { text: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' }] } },
  { file: 'yavuz_mantel', x: 0.72, y: 0.62, w: 0.74, tall: 0.5555, turn: -0.18, frame: 'painted_wood#d8cdb4', border: 0.07, mat: 0, card: { ...ORNAMENTS.find(e => e.id === 'yavuz'), label: 'look at Yavuz\'s photograph' } },
];

// The papers on the wall. (Sources and rights: assets/credits/tree.md.)
// (Balthasar Russow, 1584, leaf 34 verso: the whole first paragraph.)
const RUSSOW_EN = "In the winter days too, at Christmas and at Shrovetide, the townsmen in their guild halls and the journeymen in their companies indulged in no small revelry. And when the merchants’ men had come to the end of their drinking feasts, they set up a great tall fir tree, hung with many roses, in the market place in Lent. Quite late towards evening they went there with a crowd of women and maidens, first sang and wound about in a chain, and then set the tree alight, and it blazed mightily in the dark. Then the young men took one another by the hand, and in pairs hopped and danced around the tree and around the fire, and the fireworkers had to shoot off rockets for show. And although the preachers rebuked this, and scolded it as a dance around the calf of Moses, their rebuke was not heeded at all. Besides, there was neither measure nor end to the Rinckfarende with women and maidens, by day and by night, and often to spite and to grieve the preachers who had rebuked it.";
const RUSSOW_NDS = "Des hebben ock de Börger by Winter dagen in Wynachten vnde Fastelauende vp eren Gildestauen / vnde de Gesellen in eren Companien nicht eine geringe Wollust geöuet / vnde alse der Kopgesellen Drüncke ein ende hadde / hebben se einen groten hogen Dannenbohm mit velen Rosen behangen / in der Fasten vp dem Marckede vpgerichtet / vnde gegen den Auendt gar spade mit einem hupen Frouwen vnde Jungfrouwen / darhen vorföget erstlich gesungen vnde geschlungen / vnde darna den Bohm angezündet / welcker im Düstern geweldich geflammet hefft / Do hebben de Gesellen sick vndereinander by der Hand gefatet / vnde by paren vmme den Bohm / vnde vmme dat Vüer her gehüppet vnde gedantzet / dar ock de Vürwerckers Rackitten thom prale scheten musten / vnde wowol solcks van den Predigers gestraffet / vnde vor ein Kalff Mosis Dantz gescholden wordt / ys doch solcke straffe gar nichts geachtet worden. Tho deme ys dar ock mit dem Rinckfarende / mit Frouwen vnde Jungfern / noch mate noch ende gewesen / beide Dage vnde Nacht vnde offtmals den Predigern / de solcks gestraffet / tho trotze vnde tho leide.";
export const PAPERS = {
  russow: {
    text: { title: 'A fir tree hung with roses', kicker: 'Balthasar Russow, Chronicle of the Province of Livonia, 1584', text: RUSSOW_EN, foot: 'A new translation of the first paragraph' },
    card: { label: 'read the page of 1584', title: 'A fir tree hung with roses', kicker: 'Balthasar Russow, Chronica der Provintz Lyfflandt, Barth, 1584, leaf 34 verso', image: 'assets/art/russow_1584_f34v_tree.jpg', alt: 'The first paragraph of the page, printed in black letter in Middle Low German',
      text: 'Russow was a pastor in Tallinn, and he looked back on the years before the war without much sympathy for the dancing. His fir tree stands in the market in Lent, not at Christmas, and he does not say in which town.',
      parts: [{ head: 'In Middle Low German', lang: 'nds', text: RUSSOW_NDS }, { head: 'In English', text: RUSSOW_EN }],
      foot: 'The word Rinckfarende is left as it stands, since its meaning here is uncertain. Scan: Bavarian State Library, Munich, bsb10208618, leaf 34 verso. No copyright, for non-commercial use only.' } },
  tallinn: { slug: 'record_1441_ed1889', label: 'The record, as printed in 1889',
    plate: { title: 'Tallinn, 1441', text: 'The Brotherhood of the Blackheads wrote down its rules on 28 February 1441. Members who were chosen to carry the tree had to do it or pay a fine in wax. The rule does not say what kind of tree it was, and it does not mention Christmas. That day was Shrove Tuesday.' },
    card: { label: 'read the rule of 1441', title: 'Tallinn, 1441', kicker: 'A rule of the Brotherhood of the Blackheads, in a printed edition of 1889', image: 'assets/art/record_1441_ed1889.jpg', alt: 'Four printed lines of Middle Low German, the third rule of the Blackheads of Reval',
      text: 'The passage about the tree is in the last two lines.',
      parts: [{ head: 'In Middle Low German', lang: 'nds', text: 'Welk gesellen de to ammete gekoren werden, to danzende unde to biddende, to schenckende unde den bom to dregende, it sy van wat ammete dat it sy, de sollen it holden by eme 1/2 lispunt wasses.' }, { head: 'In English', text: 'Those fellows who are chosen for an office, to dance and to invite, to pour and to carry the tree, whatever office it may be, shall keep to it on pain of half a lispound of wax.' }],
      foot: 'The word is bom, which can mean a tree or a pole. Liv-, Est- und Curländisches Urkundenbuch, vol. 9, ed. H. Hildebrand, 1889, no. 696, section 3, page 487. Public domain, scanned by Google from the copy in the New York Public Library.' } },
  riga: { slug: 'record_1510_ed1896', label: 'The record, as printed in 1896',
    plate: { title: 'Riga, 1510', text: 'At the end of their Shrovetide feast, in the small hours, the Blackheads of Riga had a tree brought to the market with music. They burned it there and were merry until daylight. Their rules do not mention Christmas either. They end with a wish that everybody may live to see the next one.' },
    card: { label: 'read the rule of 1510', title: 'Riga, 1510', kicker: 'The last rule for the Shrovetide feast of the Blackheads, in a printed edition of 1896', image: 'assets/art/record_1510_ed1896.jpg', alt: 'Six printed lines of Middle Low German, rule 215 of the Blackheads of Riga', text: '',
      parts: [{ head: 'In Middle Low German', lang: 'nds', text: 'Item wen de clocke to eynen offte to twen is, so bryngen de Bemerwoldeschen eren bom aff up dat market myt alle deme spele unde vorbernen den bom dar myt vrouwen unde syn dar vrolik went an den lychten dach; unde dar mede is de vastelavent beslaten. Godt geve myt gnaden altidt den anderen dar na to belevende.' }, { head: 'In English', text: 'Item, when the clock is at one or at two, the Bemerwolders bring their tree down to the market with all the music, and burn the tree there with women, and are merry there until bright day, and with that the Shrovetide feast is closed. God grant by his grace that we may always live to see the next one after it.' }],
      foot: 'Nobody seems sure who the Bemerwolders were. W. Stieda and C. Mettig, Schragen der Gilden und Aemter der Stadt Riga bis 1621, 1896, no. 113, section 215, page 623. Public domain. Scan: ZBW, Kiel and Hamburg.' } },
  winter: { label: 'look at the picture', title: 'Winter', kicker: 'Vilhelms Purvītis, about 1910', text: 'Purvītis was the great Latvian painter of snow, and of the weeks when it melts.', foot: 'Latvian National Museum of Art. Public domain, via Google Arts & Culture and Wikimedia Commons.' },
};

// Two folded cards made from old postcards, standing together across the candle from the boars. x, y: where the fold stands.
export const CITIES = [
  { x: -0.66, y: 0.84, part: [0, 0, 0.5, 1], open: 1.0, turn: 0.1, card: { label: 'look at the card from Riga', title: 'A card from Riga', kicker: 'A New Year card, about 1921',
    text: 'This card comes from Riga, where the first Christmas tree stood in 1510, according to Riga. The words on it mean “Much happiness in the new year!”. Its picture is an old postcard that was posted in Riga on 30 December 1921.',
    image: 'assets/art/riga_card.webp', alt: 'A round yellow moon with a smiling face under snowy fir branches, above the towers of Riga on a starry night.', pixels: [900, 1400], whole: true,
    credit: ['Estonian National Museum, ', { text: 'ERM Pk 2:4/46', href: 'https://www.muis.ee/museaalView/3361711' }, ', ', { text: 'CC0', href: 'https://creativecommons.org/publicdomain/zero/1.0/' }] } },
  { x: -1.5, y: 0.74, part: [0.5, 0, 1, 1], open: 1.15, turn: -0.12, card: { label: 'look at the card from Tallinn', title: 'A card from Tallinn', kicker: 'The Town Hall, about 1906',
    text: 'This card comes from Tallinn, where the first Christmas tree stood in 1441, according to Tallinn. Its picture is an old postcard of the Town Hall, and the night and the snow were added to the photograph afterwards.',
    image: 'assets/art/tallinn_card.webp', alt: 'The Town Hall of Tallinn and its square on a snowy night, with lit windows, a small moon and a few people.', pixels: [900, 1401], whole: true,
    credit: ['Tallinn City Museum, ', { text: 'TLM F 6022', href: 'https://www.muis.ee/museaalView/3057484' }, ', ', { text: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' }] } },
];

// The cushions. Each face is a part of one picture (the material 'weaves'); deg, out: where on the curved seat, and how far forward.
const woven = (name, title, kicker, text, url) => ({ label: `look at the ${name}`, title, kicker, text, credit: ['The book is ', { text: 'Latvju raksti', href: url }, ', edited by Rihards Zariņš and printed in Riga. It is in the public domain.'] });
const ONE = 'https://archive.org/details/pbc.gda.pl.Latvju_raksti_1_78070', TWO = 'https://archive.org/details/pbc.gda.pl.Latvju_raksti_2';
export const WEAVES = {
  sofa: [
    { deg: -10.8, out: 0, w: 1.75, h: 1.75, part: [0.004, 0.504, 0.496, 0.996], back: 'c#4f2333', cord: 'c#5c7763', fringe: 'c#b9a88c', roll: 0.05,
      card: woven('diamond cushion', 'A blanket from Vecgulbene', 'Vidzeme, Latvia', 'The pattern belongs to a fringed blanket that was called a rīgaine. It was woven again here after a colour plate in Latvju raksti, a book of about 1927 that drew real cloths from Latvian parishes, thread by thread.', TWO) },
    { deg: -6.1, out: 0.52, w: 1.15, h: 1.15, part: [0.004, 0.004, 0.246, 0.246], back: 'c#332827', cord: 'c#7a2f34', tilt: 0.5, roll: -0.14, turn: 0.12,
      card: woven('small red cushion', 'A bed cover from Rēzna', 'Latgale, Latvia', 'The dark and red blocks come from a bed cover in the east of Latvia. They were woven again here after a colour plate in Latvju raksti, a book of about 1927 that drew real cloths from Latvian parishes.', TWO) },
    { deg: 11.4, out: 0, w: 1.45, h: 1.45, part: [0.504, 0.504, 0.996, 0.996], back: 'c#262725', cord: 'c#41603b', roll: -0.06,
      card: woven('star cushion', 'A bed cover from Skrunda', 'Kurzeme, Latvia', 'The star pattern was woven again here after a colour plate in Latvju raksti. The book was printed in Riga in 1924 and drew real cloths from Latvian parishes, with a small square for every crossing of the threads.', ONE) },
    { deg: 7.4, out: 0.52, w: 2.0, h: 0.98, part: [0.004, 0.254, 0.496, 0.496], back: 'c#8d7f69', cord: 'c#6b3233', fringe: 'c#8d7f69', tilt: 0.55, roll: 0.07, turn: -0.08,
      card: woven('striped cushion', 'A bed cover from Lejasciems', 'Vidzeme, Latvia', 'These stripes were counted thread by thread from a colour plate in Latvju raksti and woven again here. The book of about 1927 drew real cloths from Latvian parishes.', TWO) },
  ],
  chair: { w: 1.3, h: 1.15, part: [0.504, 0.004, 0.996, 0.496], back: 'c#3a2d29', cord: 'c#8a3f3f', turn: 0.06,
    card: woven('flowered cushion', 'Skirt cloth from Zaļenieki', 'Zemgale, Latvia', 'Rows of flowers and leaves ran down a skirt in this parish south of Riga. They were woven again here after a colour plate in Latvju raksti, a book of 1924 that drew real cloths from Latvian parishes.', ONE) },
};

// What hangs on the peg rail, from the viewer's left to the fireplace: pairs of mittens (each a part of one picture, the
// material 'mittens'), a scarf, and a peg that is free. One card tells of them all.
export const MITTENS = [
  { mat: 'mittens', part: [0.44954, 0.05729, 0.59635, 0.99306], thumb: [0.94987, 0.49306, 0.9974, 0.73264], taper: 0.834, long: 1.0, edge: 'c#37302f' },      // varaklani
  { mat: 'mittens', part: [0.59896, 0.10503, 0.74577, 0.99306], thumb: [0.90039, 0.24045, 0.94792, 0.47222], taper: 0.832, long: 0.97, edge: 'c#e1dcca' },      // tirza
  { mat: 'mittens', part: [0.74837, 0.06858, 0.89518, 0.99306], thumb: [0.94987, 0.23785, 0.9974, 0.47222], taper: 0.836, long: 1.0, edge: 'c#37312e' },      // vec-piebalga
  'scarf',
  { mat: 'mittens', part: [0.30013, 0.0217, 0.44694, 0.99306], thumb: [0.90039, 0.50347, 0.94792, 0.73264], taper: 0.85, long: 1.05, edge: 'c#3a3330' },      // alsunga
  null,
  { mat: 'mittens', part: [0.15072, 0.07292, 0.29753, 0.99306], thumb: [0.94987, 0.76389, 0.9974, 0.99306], taper: 0.842, long: 0.99, edge: 'c#a4384b' },      // nica-green
  { mat: 'mittens', part: [0.0013, 0.0651, 0.14811, 0.99306], thumb: [0.90039, 0.76389, 0.94792, 0.99306], taper: 0.843, long: 1.0, edge: 'c#cf6a48' },      // nica-red
];
export const RAIL = { label: 'look at the mittens', title: 'Mittens from Latvian parishes', kicker: 'Latvia',
  text: 'The patterns come from Nīca, Alsunga, Varakļāni, Tirza and Vec-Piebalga. They were knitted again, stitch by stitch, from printed charts in Latvju raksti, a book of the 1920s. Its charts for Varakļāni, Tirza and Vec-Piebalga show no cuffs, so the plain striped cuffs on those pairs are our own. The same book tells that newly married couples gave presents at their wedding, and that most of these were patterned mittens.',
  credit: ['The book is ', { text: 'Latvju raksti', href: ONE }, ', with a ', { text: 'second volume', href: TWO }, ', edited by Rihards Zariņš and printed in Riga. It is in the public domain.'] };
