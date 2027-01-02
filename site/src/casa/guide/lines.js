// What Tessa says. Few words, chosen: "Let thy words be counted" (Dante, at the head of the Method's chapter on how
// lessons should be given). They are serene, a little amused and entirely unhurried. They name what they saw and never
// praise it. They never say that an answer was wrong: they give the name again (lessons.js). Their quotations of
// Dr. Montessori are exact, from the two English books of 1912 and 1914 (public domain, read from their scans at the
// Internet Archive), and each carries its source:
//   Method    Maria Montessori, The Montessori Method, trans. Anne E. George (New York: Stokes, 1912)
//   Handbook  Maria Montessori, Dr. Montessori's Own Handbook (New York: Stokes, 1914)
// None is invented. *Asterisks* are what they do, not what they say. Nothing is said by the clock alone.

export const NAME = 'Tessa', ROLE = 'the guide';

// Dr. Montessori's own words, by subject: [the words, the source]
export const QUOTE = {
  lesson: ['The lesson must be presented in such a way that the personality of the teacher shall disappear. There shall remain in evidence only the object to which she wishes to call the attention of the child.', 'The Montessori Method, 1912, ch. VI, p. 108'],
  words: ['The more carefully we cut away useless words, the more perfect will become the lesson.', 'The Montessori Method, 1912, ch. VI, p. 108'],
  insist: ['The teacher does not repeat and does not insist; she smiles, gives the child a friendly caress and takes away the colours.', 'The Montessori Method, 1912, ch. VI, p. 109'],
  liberty: ['The pedagogical method of observation has for its base the liberty of the child; and liberty is activity.', 'The Montessori Method, 1912, ch. V, p. 86'],
  discipline: ['We call an individual disciplined when he is master of himself, and can, therefore, regulate his own conduct when it shall be necessary to follow some rule of life.', 'The Montessori Method, 1912, ch. V, p. 86'],
  butterflies: ['In such a school the children, like butterflies mounted on pins, are fastened each to his place, the desk, spreading the useless wings of barren and meaningless knowledge which they have acquired.', 'The Montessori Method, 1912, p. 14'],
  tables: ['I have had tables made with wide, solid, octagonal legs, spreading in such a way that the tables are at the same time solidly firm and very light, so light, indeed, that two four-year-old children can easily carry them about.', 'The Montessori Method, 1912, p. 81'],
  emblem: ['Among the pictures in our “Children’s Houses” in Rome we have hung a copy of Raphael’s “Madonna della Seggiola,” and this picture we have chosen as the emblem of the “Children’s Houses.”', 'The Montessori Method, 1912, p. 82'],
  name: ['This new kind of school was christened by Signora Olga Lodi, a mutual friend of Signor Talamo and myself, under the fortunate title of Casa dei Bambini or “The Children’s House.”', 'The Montessori Method, 1912, p. 43'],
  control: ['The educative process is based on this: that the control of the error lies in the material itself, and the child has concrete evidence of it.', 'Dr. Montessori’s Own Handbook, 1914, p. 33'],
  notTeacher: ['It is not a teacher who makes him notice his mistake and shows him how to correct it, but it is a complex work of the child’s own intelligence which leads to such a result.', 'Dr. Montessori’s Own Handbook, 1914, p. 33'],
  alone: ['They like to do it alone; in fact, sometimes almost in private for fear of inopportune help.', 'Dr. Montessori’s Own Handbook, 1914, p. 31'],
  forty: ['Little children from three to three and a half years old have repeated the exercise up to forty times without losing their interest in it.', 'Dr. Montessori’s Own Handbook, 1914, p. 32'],
  knock: ['As soon as he has built the tower, the child, with a blow of his hand, knocks it down, so that the cubes are scattered on the carpet, and then he builds it up again.', 'Dr. Montessori’s Own Handbook, 1914, p. 34'],
  eye: ['It is the child’s eye alone which can furnish the control.', 'Dr. Montessori’s Own Handbook, 1914, p. 36'],
  admire: ['One day the child will arrange all the rods in their right order, and then, full of joy, he will call the teacher to come and admire them.', 'Dr. Montessori’s Own Handbook, 1914, p. 36'],
  bells: ['This exercise fascinates children from five years old upwards.', 'Dr. Montessori’s Own Handbook, 1914, p. 63'],
  aim: ['The aim is an inner one, namely, that the child train himself to observe; that he be led to make comparisons between objects, to form judgments, to reason and to decide.', 'Dr. Montessori’s Own Handbook, 1914, p. 33'],
};

export const LINES = {
  // once, when somebody comes in, by the hour
  greetMorning: ['Good morning. Nobody here is in a hurry.', 'Good morning. Please take your time, because that is most of the method.', 'Good morning. You may use everything that you can see.'],
  greetAfternoon: ['Good afternoon. You may use everything that you can see.', 'Good afternoon. The room is quiet at this hour, and that suits it.', 'Hello. You may wander first, and the shelves will wait.'],
  greetEvening: ['Good evening. The lamps are on, and the materials do not mind the hour.', 'Good evening. Please mind the line on the floor, or walk on it. It is there to be walked on.'],
  greetNight: ['It is very late for a Children’s House. Please come in anyway.', 'The children went home hours ago. I think you are a little older than most of them.'],
  greetAgain: ['It is good to see you again.', 'Hello again. Everything is still in its place.', '*Tessa looks up from the notebook and nods.*'],
  // once a visit, when somebody comes near
  offer: ['I have a short lesson with three names in it. Would you like to have it?', 'Would you like a lesson? It is short, and you may leave in the middle.'],
  // showing a material: the few words
  presentStart: ['Then please come with me.', 'Please come and sit with me.'],
  presentWatch: ['Please watch my hands.', '*Tessa says nothing and begins.*'],
  yours: ['Now it is yours.', 'Now it is yours for as long as you like.', 'Now it is yours, and I shall be over there.'],
  busy: ['My hands are full for a moment.', '*Tessa holds up one finger and asks for a moment.*'],
  // what they noticed after somebody has worked (never praise, only what they saw)
  noticeTower: ['You set the largest down first and built from there.', 'You set each cube square on the one below.', 'There are ten cubes, and the smallest is on top.'],
  noticeTowerOdd: ['You put a big cube on a little one.', 'One of them is resting on a smaller one.'],
  noticeKnock: ['You knocked it down.', 'You knocked it down and built it again.'],
  noticeCylinders: ['Every one of them is home.', 'All ten are back in the block.'],
  noticeCylindersOdd: ['There is one left on the table.', '*Tessa looks at the cylinder on the table, then at you, and says nothing.*'],
  noticeBinomial: ['You put the lid on.', 'All eight are in the box, and the lid is on.'],
  noticeBinomialOdd: ['There is a block standing on the top of the box.'],
  noticeBells: ['Every bell has its pair across from it.', 'You struck the first bell {n} times before you went looking for its pair.'],
  noticeBellsOdd: ['*Tessa looks at the two bells that you set together, and listens.*'],
  noticeGolden: ['The number on your tray is this. {number}'],
  noticeGoldenOdd: ['*Tessa counts the units on your tray without a sound.*'],
  noticeAlphabet: ['You wrote {words}.', '*Tessa reads it exactly as it lies.* It says {words}.'],
  noticeLong: ['You worked for {mins} minutes, and I did not interrupt.', 'That was {mins} minutes. The room went quite still.'],
  // starting to explain, and stopping
  stopsHerself: ['There is something about the third one. I will not say it, because you will find it.', 'There is a reason why the beads are gold. It does not matter now.'],
  bye: ['Please come back whenever you like.', 'You may leave out anything that you have not finished.', '*Tessa lifts a hand and goes back to the notebook.*'],
  // in a lesson
  nod: ['*Tessa nods.*', '*Tessa nods and waits a moment.*', '*Tessa nods and moves one hand on.*'],
  rest: ['We can stop here today. The names will still be here tomorrow.', 'That is enough for one lesson. You may look at it alone for as long as you like.'],
};

// The card of things to say to them. Each: q (what you say), a (the answer: a line, a list of lines in turn, or
// { quote: key }), next (another card), show or teach (something they do: guide.js)
export const TOPICS = {
  first: [
    { q: 'Would you teach me something?', teach: true },
    { q: 'Would you show me how something works?', show: true },
    { q: 'What is this room?', a: ['This is a Children’s House. The first one opened in Rome, in San Lorenzo, on the sixth of January 1907.', 'This one is made for somebody your size. The tables are taller than they were there, and otherwise it is the same kind of room.'], next: [{ q: 'Why is it called that?', quote: 'name' }, { q: 'Why is that round picture by your chair?', quote: 'emblem' }] },
    { q: 'Are you the teacher?', a: ['Dr. Montessori called us directresses. Today the word is guide, and my word is Tessa.', 'I do not teach very much. I take things off the shelf slowly, and then I go and sit down.'], next: [{ q: 'What do you do all day?', a: ['I watch, and I write down what I see. I water the fig. I put things straight when they come back crooked.', 'Sometimes I show somebody something once, and then I leave them alone with it.'] }, { q: 'What did she say about it?', quote: 'lesson' }] },
  ],
  more: [
    { q: 'Am I not too old for this?', a: ['You are rather older than my usual children. You are also rather taller, and that is why the furniture is.', 'The pink tower does not know how old you are.'] },
    { q: 'Where are the worksheets?', a: ['*There is a long pause.* We do not have those.', 'Everything that you would put on a worksheet is on the shelves in wood, and you can hold it.'], next: [{ q: 'What did she say about desks?', quote: 'butterflies' }] },
    { q: 'How long do the children work?', a: ['They work for a whole morning, and nobody rings a bell.', 'Somewhere in the middle they get restless. I leave them alone, and they come back to it deeper than before.'], next: [{ q: 'Do they do it again and again?', quote: 'forty' }] },
    { q: 'What are you writing?', a: ['I write down who worked with what, for how long, and what they did when they had finished.', 'I do not write whether it was good. It is not that kind of notebook.'] },
    { q: 'How do you give a lesson?', a: ['A lesson in names has three steps, and Dr. Montessori took them from Édouard Séguin. First I say the name. Then I ask you to point at it. Last I ask you what it is called.', 'If a name does not come, I go back one step. Then I leave you in peace.'], next: [{ q: 'What if I get one wrong?', quote: 'insist' }] },
  ],
  areas: { q: 'What is on the shelves?', next: [
    { q: 'What is by the washstand?', a: ['That is practical life, with pouring, spooning, polishing and flowers.', 'The jugs are real and so is the water. It is where everybody starts.'] },
    { q: 'What is on the long wall?', a: ['Those are the materials for the senses. You will find the tower, the stair, the rods, the cylinders and the colours there, and the bells have a corner of their own.', 'Each one is about one thing only. The tower is about size, and even its colour stays the same all the way up.'], next: [{ q: 'Why is it only one thing?', quote: 'aim' }] },
    { q: 'Where are the numbers?', a: ['They are by the cabinet with the beads, on the wall across from the door.', 'A thousand is a cube that you can hold in two hands. After that, nobody has to be told that it is big.'] },
    { q: 'What is under the arches?', a: ['The letters are on the left, by the blackboard. The globes and the maps come next, and the last arch is for reading.', 'The children write before they read. With the loose letters they can write before they can hold a pencil.'] },
  ] },
  montessori: [
    { q: 'What did Dr. Montessori say about mistakes?', quote: 'control' },
    { q: 'What did she say about freedom?', quote: 'liberty' },
    { q: 'What did she say about discipline?', quote: 'discipline' },
    { q: 'What did she say about saying too much?', quote: 'words' },
  ],
};
// what they can show, by material
export const SHOWS = {
  tower: { q: 'Please show me the pink tower.' },
  cylinders: { q: 'Please show me the cylinder block.' },
  bells: { q: 'Please show me the bells.' },
  binomial: { q: 'Please show me the binomial cube.' },
  golden: { q: 'Please show me the golden beads.' },
  alphabet: { q: 'Please show me the loose letters.' },
};
