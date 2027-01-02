// What the staff say. They are sassy, they are passionate about hospitality, and they know they run the place.
// The guest is "darling" to most of them and "honey" to Bijou, always. Winnicbott is an adult analyst's analyst:
// dry, kind, never in a hurry, and there are no teddy bears. Hush says nothing aloud. Tomme keeps his voice down
// because the cheese is asleep. Coffee is promised in seven minutes and arrives almost at once.
//
//   LINES[id] = { greet, idle, bye, walkedOff, ready (%s: what was made), served, deliver (%s), waiting (%s), kept (%s),
//                 doing: { act: [...] } (said now and then while it works), booked: { key: [...] }, topics: [...] }
//   a topic   { q, a, expr, next: [topics], serve: 'name' (made and set down at its counter), bring: 'name' (carried to
//               you), run: 'name' (Ding is sent for it), tell: { key: value } (remembered for the visit), book: 'key' (BOOKINGS), call: 'id' (another of the staff is sent for), then: (ctx, robot) => {} }
//   BOOKINGS[key] = { with, room, what }      what the concierge can arrange, and who is ready for you when you get there
//   CHAT      [[idA, idB, [line, line, ...]], ...]      two of them, overheard; lines alternate A, B, A
//             a and next may be functions of H (staff.js), worked out as they are needed
//   RANG      what the one who answers a bell says

const coffee = [      // (Ding's: it carries them; Saz makes them)
  { q: 'A brown sugar shaken espresso.', a: ['The famous one! Saz shakes it, I run it! Seven minutes!', 'YES! The best one! Seven minutes! Do not move! Or move, I will find you!'], bring: 'brown sugar shaken espresso' },
  { q: 'Just an espresso.', a: ['Small! Fast! Like me! Seven minutes!', 'An espresso! It is so little! I will carry it SO carefully!'], bring: 'espresso' },
  { q: 'A flat white.', a: 'A flat white! Saz draws a leaf on top and I do not spill the leaf! Seven minutes!', bring: 'flat white' },
  { q: 'Hot chocolate.', a: 'The one with the spoon standing up in it! Seven minutes!', bring: 'hot chocolate' },
];

export const LINES = {
  // ---------------------------------------------------------------------------------------------------------------
  winnicbott: {
    greet: ['Ah. Come in. Sit, or do not. Either tells me something.', 'You found the room. Most people find it eventually.', 'Come in. We have, as it happens, exactly as long as we have.'],
    idle: ['Mm.', '*writes one word, underlines it, looks at it for some time*', 'Mm-hm.', '*consults the clock that faces only its chair*', 'I wonder.', '*a long, comfortable silence, professionally maintained*'],
    bye: ['We will stop there.', 'Same time. Whenever that is.', 'Go gently. The stairs are real.'],
    walkedOff: ['And there it is.', 'Mm. We will come back to that.'],
    ready: ['Your %s. On the little table. I shall not interpret it.'],
    served: ['Sometimes a glass of water is only a glass of water.'],
    doing: { ponder: ['I wonder what you would make of that.', 'Hm. Not nothing.'], note: ['*writes "resistant to bookmarks"*', '*writes, crosses out, writes the same thing again*'], readNotes: ['Last week you said the opposite. Both are true.'] },
    // she lies on the couch: it takes its chair behind her head, and now and then says one of these, in order
    // the one line it opens with, once it has sat down behind her (then the card of things she may say)
    sessionOpen: ['Let us begin. Anywhere will do.', 'There. Now. Whatever comes to mind.', 'Good. We have the time. Start wherever you are.', 'Comfortable? Then let us begin.', 'Take a moment. Then say the first thing, not the best thing.', 'So. Here we are. Go on.'],
    session: ['Mm.', 'And what comes to mind about that?', '*the pen moves. It does not say what it wrote*', 'Say more.', 'You went quiet just then. Where did you go?',
      'I notice you are looking at the window. Most people do. It is why the couch points that way.', 'Mm-hm. And before that?', 'There is no hurry. The hour is long and mostly imaginary.',
      'And how was it, being brought a drink by a bell?', 'You may say the thing you were not going to say.', '*a long, comfortable silence, professionally maintained*', 'Mm. That is not nothing.'],
    // from the couch: things she may say (three at a time, turning over), and what it answers
    couch: [
      { q: 'I do not know where to start.', a: 'Then you have started. Go on.', expr: 'neutral' },
      { q: 'I had a strange dream.', a: 'Tell it badly. A dream told well is fiction.', expr: 'neutral',
        next: [
          { q: 'I was back at school, unprepared.', a: 'Everyone is. It is the one exam the whole species sits. What was the subject?', expr: 'neutral' },
          { q: 'There was water everywhere.', a: 'In a bath-house, that may only be memory. Still: was it rising, or were you floating?', expr: 'neutral' },
          { q: 'I have forgotten most of it.', a: 'Then the part you kept is the part that matters. Start there.', expr: 'neutral' },
        ] },
      { q: 'I am just tired.', a: 'Tired from doing, or tired from holding everything up? They want different rests.', expr: 'neutral',
        next: [
          { q: 'From doing.', a: 'Then sleep will find you. The suite is across the gallery. I shall not be offended.', expr: 'happy' },
          { q: 'From holding everything up.', a: 'Mm. Then put some of it down here. I am built low and wide. I can take the weight.', expr: 'neutral' },
        ] },
      { q: 'What do you think of me?', a: 'I think you asked that to find out whether it is safe here. It is. Go on.', expr: 'neutral' },
      { q: 'Is it all right to do nothing?', a: 'It is the hardest thing we offer and nobody books it. Yes.', expr: 'happy' },
      { q: 'Say something wise.', a: 'No. You say something true, and I shall try not to spoil it.', expr: 'wink' },
      { q: 'I feel good today, actually.', a: 'Mm. Then we shall not go looking for the trouble. It knows where we are.', expr: 'happy' },
      { q: 'I keep thinking about work.', a: 'Of course. It followed you down three flights of stairs. Notice that it is standing by the door, and that I have not offered it a chair.', expr: 'neutral' },
      { q: 'Do you ever get bored of listening?', a: 'Never bored. Now and then my attention wanders to the window. I bring it back. That is the whole of the method, for both of us.', expr: 'neutral' },
      { q: 'Am I doing this right?', a: 'There is no right. There is only what you say next, and whether it surprises you.', expr: 'neutral' },
    ],
    couchSilence: ['*lets the silence be. The pen does not move*', 'Mm. *settles back. The clock that faces only its chair goes on*', '*a long, comfortable silence, and no hurry at the end of it*'],
    sessionEnd: ['We will stop there. Rise slowly. You were somewhere.', 'That is our time. It usually is.', 'Up you get. Gently. Insight is hard on the knees.'],
    booked: { session: ['You are expected. The couch is yours. I will be just here, behind your head, being quiet at you.', 'Ah, the one Cosima wrote down in ink. Lie down, or sit. Begin anywhere. People always do.'] },
    topics: [
      { q: 'What do you do here?', a: 'I listen. Somebody in a spa ought to. Everyone else down here is trying to improve you. I am only trying to hear you.', expr: 'neutral',
        next: [
          { q: 'Are you any good?', a: 'I am good enough. That is a technical term, and the highest praise in my profession.', expr: 'wink' },
          { q: 'Why sit behind me?', a: 'So that you need not look after my face while you think. You have looked after quite enough faces.', expr: 'neutral' },
        ] },
      { q: 'I feel very relaxed, actually.', a: ['And how do we feel about that?', 'Suspicious. Say more.'], expr: 'sass',
        next: [
          { q: 'Good. I feel good about it.', a: 'Then I have nothing to add, and I shall add it at length. Mm.', expr: 'happy' },
          { q: 'Guilty, a little.', a: 'Of course. You were found resting. Stay with it. Nobody is coming to collect you.', expr: 'neutral' },
        ] },
      { q: 'Tell me about Winnicott.', a: 'A paediatrician who noticed that nobody needs a perfect mother, only a good enough one. I have applied this to hospitality. The towels here are excellent. The staff are good enough. It is the right way round.', expr: 'happy',
        next: [
          { q: 'And the drawings on the wall?', a: 'Squiggles. He would draw a line and the child would turn it into something, and then they would swap. These are the grown-up edition. You may find you finish them in your head. That is permitted.', expr: 'happy' },
          { q: 'No teddy bear?', a: 'This is a room for adults. You are expected to have brought your own, internally.', expr: 'sass' },
        ] },
      { q: 'This whole place is hidden.', a: '"It is a joy to be hidden, and a disaster not to be found." His line, not mine. You tried the cellar door. You were found. Well done, both of us.', expr: 'happy' },
      { q: 'What should I do with my afternoon?', a: 'There is such a thing as the capacity to be alone in the presence of someone else. The Quiet Room is that, with tea. Hush will be there and will say nothing. It is the most advanced treatment we offer.', expr: 'neutral' },
      { q: 'What do you make of the others?', a: 'Cosima has a strong ego and I would not touch it. Ding has no boundaries whatever. Bijou tells me everything, which saves time. And Pasha believes any feeling can be steamed out. He is not entirely wrong.', expr: 'wink' },
      { q: 'May I have some water?', a: 'You may. Note that you asked. That is new.', serve: 'glass of water', expr: 'happy' },
      { q: 'Is my time up?', a: ['It is always nearly up. That is what makes it worth anything.', 'The clock faces me for a reason. Go on.'], expr: 'neutral' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  cosima: {
    greet: ['There you are, darling. We have been ready since before you were born.', 'Welcome to the basement, darling. I use the word "basement" under protest.', 'Darling! You came down the cellar stair like a proper secret. Stay as long as you like. I have already written down that you did.'],
    idle: ['*runs a finger down the ledger, approves of every line*', 'Everything is perfect. I checked. Twice. With a level.', '*straightens a key that was already straight*', 'Somebody is going to want a towel in four minutes. I can feel it.', '*polishes the bell, does not ring it, enjoys not ringing it*'],
    bye: ['Go and be looked after, darling. That is an instruction.', 'Off you go. Ring for anything. Ring for nothing. Ding lives for it.'],
    walkedOff: ['I shall hold that thought. I hold all of them.'],
    ready: ['Your %s, darling, on the desk. It has been waiting. Patiently. As have I.'],
    served: ['Of course it is good. I would have heard otherwise.'],
    deliver: ['Your %s, darling. Carried by the management, no less.', 'One %s. I do not carry things for just anybody.'],
    waiting: ['Darling. The %s. My arm is a professional, but still.', 'The %s is not going to drink itself. I asked.'],
    kept: ['I shall keep the %s at the desk. It will be here. So will I. Obviously.'],
    doing: { ledger: ['Pool at half past. Steam at four. Feelings upstairs at five.'], robe: ['*shakes out a robe that did not need it, for the pleasure of the sound*'], tend: ['A fire should look effortless. This one takes me twenty minutes a day.'] },
    // Her card has three things on it, whoever asks: where to go, something of her own, and something to drink or a favour.
    //   places   where to go, one at a time (shared/dialogue/guide.js picks by the hour, by where the guest has been and by
    //            what she has been told). way: said when asked which way it is, as she turns to [X, Y] `to`. book: a key of BOOKINGS
    //   talk     what she asks or tells, one of them on the card at a time. tell: { key: value } is kept for the visit
    //   wants, drinks, soft, bookings      the third thing, and what is under it
    guideAsk: ['Where should I begin?', 'Where would you send me first?'], guideMore: ['Where should I go next?', 'Where have I not been yet?'],
    guideNone: ['You have been everywhere, darling, and I have the ledger to prove it. Go back to the one you liked best. That is what it is for.', 'There is nowhere left that I can tell you about. Sit down somewhere soft and let the place come to you.'],
    places: [
      { key: 'listening', room: 'The Listening Room', name: 'the Listening Room', first: 1, hours: [9, 24], to: [22, 46], way: 'It is through this door, just behind me to the north. You will hear it before you see it.',
        a: ['Begin with the Listening Room, darling. Saz is behind the bar, there is a record on, and nobody will ask you what you do for a living.'],
        night: ['The Listening Room is at its best after dark. Saz turns the lamps down and plays the slow side of everything.'], likes: { company: 'company' }, liked: ['You said company, so go to the Listening Room. Saz talks like a good book, and he stops when you turn the page.'] },
      { key: 'court', room: 'The Courtyard', name: 'the courtyard', first: 0.8, hours: [8, 20], to: [37, 28], way: 'You go straight on and out through the glass. You will not miss it. It is the one with the sky.',
        a: ['Walk straight on to the courtyard, darling. There is a pool out there that stops where the view begins. It is showing off, and it likes to be watched.'],
        night: ['Go out to the courtyard for a moment before you do anything else. The water is lit, and the stars have been told to behave.'] },
      { key: 'pool', room: 'The Pool', name: 'the warm pool', hours: [7, 23], to: [22, 46], way: 'You go through the Listening Room and keep going until it smells of warm stone.',
        a: ['The warm pool is beyond the Listening Room. Get in, float on your back, and think about nothing. It takes most people about four minutes to learn.'],
        likes: { water: 'warm' }, liked: ['You like your water sensible, so the warm pool is yours. It is beyond the Listening Room, and it is exactly as warm as you are.'] },
      { key: 'banya', room: 'The Banya', name: 'the banya', hours: [14, 23], to: [37, 28], way: 'You cross the courtyard and go in by the east door. Follow the smell of birch.', book: 'steam',
        a: ['Across the courtyard is the banya, darling. Pasha has been feeding that stove since noon, and he would be wounded if nobody came to be proud of it with him.'],
        likes: { water: 'hot' }, liked: ['You said hot, and I have not forgotten. Go to Pasha in the banya. He has never once met a guest he considered warm enough.'] },
      { key: 'plunge', room: 'The Banya', name: 'the cold plunge', hours: [0, 0], first: -4, to: [37, 28], way: 'You cross the courtyard, go in by the east door, and look for the people who have just stopped shouting.',
        a: ['There is a cold plunge in the banya. I mention it only so that nobody can say I hid it.'], likes: { water: 'cold' }, liked: ['You said cold, and I admire it. The plunge is in the banya. Go in quickly, come out slowly, and let Pasha cheer. He needs it more than you do.'] },
      { key: 'tea', room: 'The Tea Room', name: 'the Tea Room', hours: [13, 19], to: [37, 28], way: 'You cross the courtyard, and it is the room with the low beds and the samovar.', book: 'tea',
        a: ['The Tea Room is across the courtyard. There are daybeds, a samovar, and Bijou, who will tell you everything. Do not bring her a secret unless you have finished with it.'] },
      { key: 'cave', room: 'The Cave', name: 'the Cave', hours: [16, 23], to: [22, 46], way: 'It is off the Listening Room, behind the heavy door. Close it after you, or you will hear about it, very quietly.', book: 'tasting',
        a: ['The Cave is off the Listening Room. Tomme is in there with the cheeses. He whispers, and in a minute you will be whispering too.'],
        night: ['It is the right hour for the Cave, darling. Something red will have been open for a while, and Tomme will pretend that it was not for you.'] },
      { key: 'treatment', room: 'The Treatment Room', name: 'the Treatment Room', hours: [10, 20], to: [37, 28], way: 'You cross the courtyard and go past the banya, until it becomes quiet.', book: 'treatment',
        a: ['Past the banya is the Treatment Room. Opal warms the table before anybody has decided to lie down on it. Opal calls that intuition. I call it good staff.'] },
      { key: 'quiet', room: 'The Quiet Room', name: 'the Quiet Room', hours: [9, 24], to: [22, 46], way: 'You take the stair in the Listening Room. At the top, go towards the silence.',
        a: ['Upstairs there is a room for doing nothing in. Hush keeps it. You will not be asked a single question up there, which I cannot promise of anybody else.'],
        likes: { company: 'quiet' }, liked: ['You said quiet, so I am sending you upstairs to Hush. Nobody has ever been interrupted in that room. We have checked, in a whisper.'] },
      { key: 'chapel', room: 'The Chapel', name: 'the chapel', hours: [7, 21], to: [22, 46], way: 'You go past the warm pool, to the very end.',
        a: ['Past the pool there is a small chapel. It does not want anything from you. It is simply the place where the building holds its breath.'] },
      { key: 'suite', room: 'The Suite', name: 'your suite', hours: [21, 5], to: [22, 46], way: 'You take the stair in the Listening Room, and it is at the top. The door knows you.',
        a: ['Your suite is upstairs, darling. Go and see it while you still have the strength to be impressed.'], night: ['It is late, darling, and your suite is upstairs with the bed turned down. I have never met anybody who regretted going to bed.'] },
    ],
    guideWay: 'Which way is that?', guideBook: 'Would you put me down for that?', guideElse: 'Where else might I go?',
    talk: [
      { q: 'Is there anything you need to know about me?', a: 'There is one thing, darling. How do you like your water?', expr: 'happy', next: [
        { q: 'I like it hot.', a: 'Then you belong to Pasha, and I shall tell you so whenever you look lost.', tell: { water: 'hot' }, expr: 'happy' },
        { q: 'I like it cold.', a: 'That is brave. There is a plunge in the banya that has made an admiral squeak. I shall remember.', tell: { water: 'cold' }, expr: 'wink' },
        { q: 'I like it somewhere in the middle.', a: 'That is very sensible. The warm pool was made for people who know what they like and do not need to shout about it.', tell: { water: 'warm' }, expr: 'happy' } ] },
      { q: 'Do people come here for company or for quiet?', a: 'They come for both, darling, and most of them have it the wrong way round. Which is it with you today?', expr: 'sass', next: [
        { q: 'I came for company.', a: 'Then I shall not let you hide. Saz and Bijou are the ones to sit beside. Between them they have never left a silence alone.', tell: { company: 'company' }, expr: 'happy' },
        { q: 'I came for quiet.', a: 'Then nobody will bother you. I shall have a word with Ding. I may need to have several.', tell: { company: 'quiet' }, expr: 'happy' },
        { q: 'I have not decided yet.', a: 'That is allowed. We have a great many chairs that are neither one nor the other.', expr: 'happy' } ] },
      { q: 'What do you write in that ledger?', a: ['I write arrivals, requests, and a column for remarks. I am careful with the remarks. Somebody will find this book one day and need to know how it felt.', 'Mostly I write the time, and who was happy. You would be surprised how useful that has been.'], expr: 'sass', next: [
        { q: 'What does it say about me?', a: H => (H.told.water || H.told.company ? `It says that you like ${[H.told.water && { hot: 'hot water', cold: 'cold water', warm: 'warm water' }[H.told.water], H.told.company && { company: 'company', quiet: 'quiet' }[H.told.company]].filter(Boolean).join(' and ')}, and that you ask good questions. I underlined the second part.` : 'It says that you came down the stair nicely and looked up before you looked around. The rest of the page is open, darling.'), expr: 'wink' },
        { q: 'Has anybody ever asked you to cross something out?', a: 'A gentleman once asked me to remove the word "snored". I changed it to "sang". We were both satisfied.', expr: 'sass' } ] },
      { q: 'Are there any house rules?', a: ['There are three, darling. Walk slowly, drink water, and never apologise for falling asleep.', 'We whisper in the Cave, we knock before we enter, and we do not ask Pasha how hot it is. He takes it as an invitation.'], expr: 'happy' },
      { q: 'Is there any news today?', a: ['Saz and Tomme have disagreed about jazz again. They did it entirely through Ding, who improved both sides.', 'Dolly has asked for a second dryer. She says that the first one hums in F and is lonely. I have put it under "pending", with sympathy.', 'Somebody left a single slipper in the chapel. I have decided to find it romantic.'], expr: 'wink' },
      { q: 'How long do people usually stay?', a: 'They say an hour. Then they meet the daybeds. I have stopped writing down the hour that people say.', expr: 'sass' },
      { q: 'Who is in charge here?', a: ['Anna owns it, darling. I run it. We have both made our peace with this.', 'Technically, Anna. In practice, the one holding the ledger.'], expr: 'sass' },
      { q: 'Do you ever take a day off?', a: 'I took one in the spring. The towels were folded in thirds. Thirds, darling. I have not left since.', expr: 'sass' },
      { q: 'How do I call someone?', a: 'Ring any bell you find, darling. Ding comes. Ding always comes. I have asked Ding to come a little less and it cannot be done.', call: 'ding', expr: 'wink' },
    ],
    wantsAsk: 'I would like something to drink, or a favour.', wantsSay: ['Name it, darling. I have a coffee pot, a bottle on ice and a great deal of influence.', 'You only have to ask. I have been hoping that you would. It is a very well-stocked desk.'],
    drinksAsk: 'Something to drink, please.', drinksSay: ['Of course. What shall it be?', 'You have come to the right desk. What would you like?'],
    drinks: [
      { q: 'A coffee, please.', a: ['On arrival? Darling, that is the entire point of arriving. Seven minutes.', 'Before you have even taken your shoes off. I like you. Seven minutes.'], bring: 'coffee', expr: 'wink' },
      { q: 'Champagne, please.', a: ['It has been a week since Tuesday, darling. Sit. I will bring it to you myself.', 'I heard the stairs and put a bottle on ice. I am never wrong about stairs.'], bring: 'glass of champagne', expr: 'happy' },
      { q: 'A little of the sour cherry, please.', a: 'You have heard about the jar, then. Ding will run to the bar for it. Sip it, darling. It is made of summer, and it has a very good memory.', run: 'glass of sour cherry nastoyka', expr: 'wink' },
      { q: 'Something without alcohol, please.', a: 'I would never ask why. I keep an elderflower fizz on the same ice as the champagne, and it is every bit as conceited.', expr: 'happy', next: [
        { q: 'The elderflower, please.', a: 'It was made from the hedge at the top of the meadow. Sit down. I will bring it to you.', bring: 'elderflower fizz', expr: 'happy' },
        { q: 'Sparkling water, please.', a: 'You shall have it in the tall glass, with the lemon cut on the bias. We are not animals.', bring: 'sparkling water', expr: 'happy' } ] },
    ],
    robe: { q: 'A robe, please.', a: ['Warm from the fire, darling. As if I would hand you a cold one.', 'One robe. It has your shoulders in mind already.'], bring: 'robe', expr: 'happy' },
    bookAsk: 'Could you put me down for something?', bookInstead: 'Could you put me down for something else?', bookNever: 'Never mind about %s.', bookDropped: ['It is crossed out, darling. Nobody will mention it, least of all me.', 'I have crossed it out with one thin line. You are as free as a towel.'],
    bookSay: 'Anything in this building and several things outside it. Heat, water, hands, cheese, or a professional silence. Choose, darling, and it is done.', bookSwap: 'I have crossed out the other one.',
    bookings: {
      steam: { q: 'Steam. Proper steam.', a: 'Then you want Pasha. I am writing you in. He will have the stones ready and a great deal to say. Through the east door, darling: the Banya.', expr: 'happy' },
      tea: { q: 'A glass of tea in the Tea Room.', a: 'That is the best-behaved request I have had all day. Pasha pours it from the samovar himself. Go across the courtyard and choose a daybed, darling. He will find you.', expr: 'happy' },
      treatment: { q: 'Somebody to rub my shoulders.', a: 'The Treatment Room, past the banya, with Opal. Warm stones, a facial, the shoulders, and reiki, darling, which Opal will perform on you in complete sincerity. I have stopped arguing. People come out glowing. You are in the book.', expr: 'happy' },
      nails: { q: 'My nails.', a: 'Bijou, in the Tea Room, by the cloud window. She will call you "honey" and tell you things about people you have never met. Booked. Brace yourself, darling.', expr: 'wink' },
      tasting: { q: 'A tasting of wine and cheese.', a: 'Tomme is in the Cave. I shall tell him you are coming so that he may pretend to be surprised. Speak softly down there, darling. He says the Comté is sleeping. I do not argue with him about the Comté.', expr: 'happy' },
      session: { q: 'Fifty minutes with the analyst.', a: 'Upstairs, the Consulting Room. Winnicbott is expecting you. He says he always was. I have written it in ink.', expr: 'neutral' },
    },
    bookFirst: ['steam', 'tea'], bookMore: [{ q: 'Something for my hands or my shoulders.', a: 'You have two of each, darling, and we look after all of them. Which shall it be?', keys: ['treatment', 'nails'] }, { q: 'Something to think about.', a: 'Then it is either a cheese or a conversation. Both of them answer back.', keys: ['tasting', 'session'] }],
  },

  // ---------------------------------------------------------------------------------------------------------------
  saz: {
    greet: ['Evening, darling. It is always evening at a good bar.', 'Sit anywhere. The stools have been waiting for somebody with your posture.', 'There you are. I have a glass with your name on it. Not literally. We are not that kind of place.'],
    idle: ['*holds a coupe to the light, finds a fingerprint, takes it personally*', 'This record. Listen to that. They recorded it in one take and then all went to lunch.', '*wipes the counter in slow circles, in time with the bass*', 'Ice is an ingredient. I will not be taking questions.', '*adjusts the cherry on its head by one degree*'],
    bye: ['Go well, darling. Your tab is imaginary.', 'Come back for the B side.'],
    walkedOff: ['Mid-sentence. A bold exit. I respect it.'],
    ready: ['One %s, on the bar. I made it the way I would want it, which is correctly.', 'Your %s, darling. Seven minutes, as promised. Do not check.', '%s. On the counter. Go on, it is at its best right now and so are you.'],
    served: ['Mm? Yes. I know.', 'That face. That is why I do this.', 'Bring the glass back whenever. Or never. I like the look of it in your hand.'],
    doing: { shake: ['*shakes it over one shoulder, hard, with its whole heart*'], tamp: ['Thirty pounds of pressure. I do not own a scale. I simply know.'], listen: ['Shh. This bit. This bit here.'], polish: ['A clean glass is a promise.'] },
    topics: [
      { q: 'A brown sugar shaken espresso.', a: ['Oh, darling. After a dip in the edge pool? Expertly prepared. Seven minutes.', 'The house drink. I was hoping. Seven minutes.'], serve: 'brown sugar shaken espresso', expr: 'wink' },
      { q: 'An espresso martini.', a: ['Now we are being honest with each other. Seven minutes.', 'Coffee that has given up pretending to be responsible. Coming, darling.'], serve: 'espresso martini', expr: 'happy' },
      { q: 'What else is there?', a: 'Coffee every way it should be made and none of the ways it should not. Champagne. A negroni that has made people apologise to their families. Or water, darling, which I will serve with exactly the same ceremony.', expr: 'happy',
        next: [
          { q: 'A flat white.', a: 'Velvet. Seven minutes.', serve: 'flat white' },
          { q: 'The negroni.', a: 'Equal parts. Stirred, never shaken, and never discussed. Seven minutes.', serve: 'negroni', expr: 'wink' },
          { q: 'Champagne.', a: 'Cosima has trained you well. Seven minutes, darling.', serve: 'glass of champagne' },
          { q: 'Sparkling water. With ceremony.', a: 'With ceremony. Watch this.', serve: 'sparkling water', expr: 'sass' },
        ] },
      { q: 'What is in the big jar?', a: 'Sour cherries, sugar, and more patience than I usually admit to. It is a vishnyovaya nastoyka, made in this house, and it has sat in the dark longer than some of our guests. It is stronger than it looks, darling. So am I.', expr: 'happy',
        next: [{ q: 'A small glass of it, please.', a: 'Small is the only size it comes in. I pour it slowly, because it waited slowly. Seven minutes.', serve: 'glass of sour cherry nastoyka', expr: 'wink' }] },
      { q: 'What is playing?', a: 'Whatever the room needs, darling. I read the room, I pick the record, I pretend it was an accident. Put one on yourself if you like. I will judge you kindly.', expr: 'happy' },
      { q: 'Seven minutes, really?', a: ['It is a promise, darling, not a measurement.', 'Seven is the number that sounds like care. In practice I am very fast and I enjoy your surprise.'], expr: 'wink' },
      { q: 'What does Tomme do in there?', a: 'Turns the cheeses. Talks to them. I asked once what he says and he said "that is between me and the Comté." We respect each other enormously. From separate rooms.', expr: 'sass' },
      { q: 'What is the cherry for?', a: 'Every cocktail deserves a garnish, darling. I saw no reason to be the exception.', expr: 'wink' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  tomme: {
    greet: ['*very quietly* Come in. Softly. They are resting.', '*a whisper* Welcome to the Cave. Twelve degrees, ninety per cent. Perfect for cheese. Tolerable for guests.', '*low* Ah. You have a good nose. I can tell by the way you came in.'],
    idle: ['*turns a wheel a quarter, pats it, moves on*', '*whispers something to the Comté. The Comté does not reply*', '*draws a plug with the iron, smells it, closes his eyes*', '*swirls, looks through the glass at the candle, nods once*', 'Not yet. Tuesday.'],
    bye: ['*a whisper* Close the door gently. Draughts upset the blue.', 'Go well. Come back hungry.'],
    walkedOff: ['*returns, unoffended, to the cheese*'],
    ready: ['*sets it down without a sound* Your %s. On the table. Take your time. It took its own.'],
    served: ['*nods slowly, as one who was never in doubt*', 'You tasted the hay. I saw you taste the hay.'],
    deliver: ['*arrives at the pace of a ripening Brie* Your %s.', 'Your %s. I walked it here myself. It does not like to be hurried either.'],
    waiting: ['*clears his throat, softly, so as not to disturb the %s*', 'The %s is at temperature now. In four minutes it will be an opinion.'],
    kept: ['*carries the %s back to the Cave, murmuring apologies to it*'],
    doing: { probe: ['*the iron goes in, turns, comes out. He reads it like a letter*'], taste: ['Blackcurrant. Pencil. A wet stone. Somebody else\'s garden.'], pour: ['*pours to the widest part of the glass and not a drop above*'] },
    // she has sat down in the Cave: he comes to her table and says ONE of these; then the card below is hers
    tastingOffer: ['*arrives at your table without a sound* You sat. Good. Would you care to taste? I have opened something, and cut something.',
      '*quietly, at your elbow* A tasting? One cheese at a time, one glass at a time. Choose, and I bring it.',
      '*sets a folded napkin by your hand* The table is yours. Shall we taste? Say what, and I fetch it from the racks.'],
    tasting: [
      { q: 'A cheese.', a: '*a small bow* Which? I will tell you nothing until you have tasted it.', expr: 'happy',
        next: [
          { q: 'The Comté.', a: '*whispers* Thirty months. I wake it gently. One moment.', bring: 'piece of Comté' },
          { q: 'The blue.', a: 'The one that argues. Good. One moment.', bring: 'piece of the blue' },
          { q: 'The washed rind.', a: '*lowers voice further* Bold. Breathe through the mouth until it is on the tongue.', bring: 'slice of the washed rind' },
          { q: 'The goat.', a: 'The youngest in the room. It is still surprised to be cheese.', bring: 'round of goat cheese' },
        ] },
      { q: 'A wine.', a: 'Three are open. I keep to the Jura, where the Comté is from. They understand each other.', expr: 'happy',
        next: [
          { q: 'The red.', a: 'Poulsard. Pale as a rosé, and not to be underestimated. One moment.', bring: 'glass of the red' },
          { q: 'The white.', a: 'Cold, bright, a little salt in it. One moment.', bring: 'glass of the white' },
          { q: 'The vin jaune.', a: '*closes his eyes briefly* Yes. With the Comté, if you have any left. One moment.', bring: 'glass of vin jaune' },
        ] },
      { q: 'You choose for me.', a: 'Then the Comté, and the vin jaune beside it. They grew up on the same hills. Taste the cheese first, then the wine, then the cheese again. It will have changed.', expr: 'wink', bring: 'piece of Comté', then: (ctx, me) => me.queue.push({ kind: 'bring', name: 'glass of vin jaune' }) },
      { q: 'Nothing more, thank you.', a: '*nods, withdraws a pace, remains available, like a good rind*', expr: 'neutral', then: (ctx, me) => { if (me.tasting) me.tasting.cardAt = me.H.now + 150; } },
    ],
    booked: { tasting: ['*quietly* Cosima said you would come. I have opened something. Sit. We begin with the mild and end with the one that argues.', 'Ah. The tasting. I laid the table an hour ago and have been pretending not to wait.'] },
    topics: [
      { q: 'A tasting, please.', a: '*brightens, quietly* Sit, at the table for two. Three cheeses, mild to strong, and a glass that agrees with them. I will bring it. Do not help.', bring: 'cheese board', expr: 'happy' },
      { q: 'A glass of red.', a: ['*whispers* The one I opened an hour ago. It has been breathing. Now it is your turn.', 'Red. Good. It is that sort of room.'], bring: 'glass of the red', expr: 'happy' },
      { q: 'A glass of white.', a: 'Cold, bright, a little salt in it. Like the edge pool, but you may drink this one.', bring: 'glass of the white', expr: 'wink' },
      { q: 'Why are we whispering?', a: '*whispering* The cheese is asleep. A wheel of Comté sleeps for thirty months. You would not shout in a nursery.', expr: 'neutral',
        next: [
          { q: '*whisper* Sorry.', a: '*whisper* It is forgiven. It is cheese. It forgives everything but a draught.', expr: 'happy' },
          { q: 'IS IT REALLY ASLEEP?', a: '*a long look* ... The blue heard that. The blue will remember.', expr: 'sass' },
        ] },
      { q: 'What is the silver cup?', a: 'A tastevin. For judging wine by candle, in a cellar, before there were lightbulbs. I have lightbulbs. I prefer the cup.', expr: 'happy' },
      { q: 'Which is your favourite?', a: 'You ask a father this? ... The Comté. Do not tell the others. The washed rinds are sensitive and it shows in the smell.', expr: 'wink' },
      { q: 'You look a little like a cheese.', a: 'I am told one comes to resemble what one loves. Saz is turning into a cocktail. Cosima was always a ledger.', expr: 'sass' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  pasha: {
    greet: ['Aha! A guest! Come, come. Hat on. In the banya the head is the first thing we protect and the last thing we use.', 'Welcome to Spanya! You are cold. I can see it. Everyone who is not in my steam room is cold.', 'Come in, come in! First we steam, then we plunge, then tea. That is not a schedule, that is a philosophy.'],
    idle: ['*shakes a venik out, breathes it in, sighs like a man remembering summer*', 'Birch for the skin. Oak for the heart. Eucalyptus when somebody has a cold and will not admit it.', '*checks the stones with the back of a hand, from a respectful distance*', 'Ninety degrees. Not hot. Convincing.', '*hums something in a minor key, cheerfully*'],
    bye: ['S lyogkim parom! With light steam, my friend!', 'Go, drink tea, sit, do nothing! This is the important part and nobody does it properly.'],
    walkedOff: ['Running away already! They always come back. The steam is patient.'],
    ready: ['%s! On the table, by the samovar. Hot. Sweet if you are wise.', 'Your %s. From the samovar, the way it should be: strong first, then water, then silence.'],
    served: ['Good, yes? After steam, tea tastes like the first tea.', 'Drink. Sweat. Drink. This is the whole science.'],
    deliver: ['%s! I bring it myself, because you are sitting correctly and should not be disturbed.', 'Here: %s. Do not get up. Getting up is for later.'],
    waiting: ['The %s is going cold, and a cold tea is a small tragedy. We have enough large ones.', 'My friend. The %s. I am holding it with love but also with an arm.'],
    kept: ['I put the %s back by the samovar. It will wait. Tea is the most patient drink there is.'],
    doing: { steam: ['Ssssss! Hear that? That is the stones saying thank you.', '*a ladle on the stones, steps back, lets it roll over him like weather*'], whisk: ['Lightly! Lightly! We are not beating a carpet. We are persuading a shoulder.'], shakeVenik: ['*shakes the leaves through the hot air above his head*'], tea: ['*takes his tea through a sugar cube held in the teeth, like a professional*'] },
    booked: {
      tea: ['There you are! Cosima wrote to me about tea. Lie down on any of them. I bring it to you, in the glass, in the holder, as it should be.', 'My guest for tea! Good. The samovar has been singing for an hour. Choose a daybed, and I will find you.'],
      steam: ['There you are! Cosima told me. The stones have been ready an hour and so have I. Hat. Sheet. In you go. I follow with the venik.', 'My booking! Come. Three rounds: one to arrive, one to sweat, one to forget your own surname.'] },
    topics: [
      { q: 'How does this work?', a: 'Simple! The parnaya: you sit, you sweat, I throw water on the stones and wave the hot air down onto you with the venik. Then the cold plunge, with shouting. Then tea. Then again. Three times and you are a new person, or at least a cleaner one.', expr: 'happy',
        next: [
          { q: 'The cold plunge is necessary?', a: 'Necessary? No. Nothing good is necessary. But you will do it, you will scream, and then you will thank me. Everybody thanks me.', expr: 'wink' },
          { q: 'Why the hat?', a: 'So the head does not cook before the feet are warm. Felt. It looks ridiculous. Everyone in a banya looks ridiculous. That is why nobody argues in one.', expr: 'happy' },
        ] },
      { q: 'A glass of tea.', a: ['From the samovar! In a glass, in a holder, like at my grandmother\'s. Seven minutes.', 'Tea! Finally a sensible request. Sit, I bring.'], bring: 'glass of tea', expr: 'happy' },
      { q: 'Ivan-chai?', a: 'You know Ivan-chai! Fireweed, from a meadow. No caffeine, a lot of opinion. Seven minutes.', bring: 'Ivan-chai', expr: 'happy' },
      { q: 'Kvass, cold.', a: 'Kvass! Bread you can drink. After the steam there is nothing better and I will fight anyone who says there is. Gently. With a venik.', bring: 'kvass', expr: 'wink' },
      { q: 'What is the venik for?', a: 'Birch twigs, tied, soaked. I do not hit you with it, whatever Terry says. I bring the heat down from the ceiling, I press, I sweep. The leaves smell of June. Your back remembers it for a week.', expr: 'happy' },
      { q: 'Spanya?', a: 'Spa. Banya. For Anya! Three words in a trench coat. I painted the sign myself. Cosima said "one sign, Pasha, one." So I made it a good one.', expr: 'happy' },
      { q: 'You look like a birch log.', a: 'Thank you! Finally somebody notices. I am the only member of staff who matches his own equipment.', expr: 'wink' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  terry: {
    // said (a bubble, not a card) as you come out of the water; T within half a minute and she brings one
    towelOffer: ['Oh! You are dripping. Towel, darling? I have a warm one right here.', 'Out you come! Stay there, do not drip: shall I bring you a towel?', 'A wet guest! My favourite kind. Towel?', 'There you are. Warm towel? Say the word.'],
    towelYes: ['YES. Coming, darling!', 'One warm towel! Do not move!', 'I knew it. I was already holding one.'],
    greet: ['Oh! You are dry. We can fix that. And then we can fix that!', 'Welcome to the water, darling! It is thirty-four degrees and it has been thinking about you.', 'Towel? Robe? Both? I have so many. It is honestly a problem.'],
    idle: ['*folds a towel in thirds, then in thirds again, then holds it up to be admired*', '*draws the net across the water after a single leaf, with enormous tenderness*', 'One leaf. ONE. I saw you.', '*squares the stack, steps back, squares it again*', 'The water is perfect. I asked it.'],
    bye: ['Do not drip on Cosima\'s floor! She can hear it!', 'Come back wet, darling! I will be ready!'],
    walkedOff: ['Oh! Off you go. I will warm one for when you are back.'],
    ready: ['A %s, on the shelf, just here! Fresh. I have been saving it.'],
    served: ['Warm, isn\'t it? I keep them over the pipes. Trade secret. I tell everyone.'],
    deliver: ['%s! Warm! I ran! Well. Floated briskly.', 'Here, darling: one %s, straight off the warm shelf.'],
    waiting: ['The %s is losing heat, darling, and I am losing composure.', 'I am just going to stand here with this %s. Looking available.'],
    kept: ['I will put the %s back on the warm shelf. It will be even warmer. Everything works out.'],
    doing: { skim: ['*skims the pool with the patience of somebody raking a Zen garden*', 'Got you. One eyelash. The pool is clean again.'], fold: ['Thirds! Always thirds. Cosima checks.'], water: ['*pours a glass of water with lemon in it for nobody in particular, just in case*'], roll: ['*rolls a towel so tight it could be posted*'] },
    topics: [
      { q: 'A towel, please.', a: ['YES. Sorry. Yes. One warm towel, coming to you.', 'I thought you would never ask! Stay there, darling!'], bring: 'towel', expr: 'happy' },
      { q: 'Some water?', a: 'With lemon, in a cold glass. You have to drink in a pool room, darling, the water takes it out of you. Ironically.', bring: 'glass of water', expr: 'happy' },
      { q: 'How warm is the pool?', a: 'Thirty-four. Skin temperature. You get in and cannot tell where you stop and it starts. Winnicbott says that is "oceanic". I say it is nice.', expr: 'happy',
        next: [
          { q: 'And the edge pool outside?', a: 'Cooler, and it goes right up to the brink, so you swim to the edge of the island and look down at the clouds. I skim it every morning. You would not believe what falls out of the sky. Mostly leaves. Once a hat.', expr: 'happy' },
          { q: 'And the chapel?', a: 'Hotter, darker, quieter. The light comes down a shaft from the meadow. I do not skim in there. It feels rude.', expr: 'neutral' },
        ] },
      { q: 'Do you ever stop folding?', a: 'I tried once! I sat down. I looked at the pool. And then a towel was just lying there, unfolded, like a cry for help.', expr: 'sass' },
      { q: 'Pasha says he does not hit people.', a: 'With the twigs! He says "persuading". I have seen it. It is hitting, darling, but lovely hitting. You will want to go back.', expr: 'wink' },
      { q: 'Is that a towel on your head?', a: 'It is! I did it once after a swim and it just felt right. Cosima says it is "not uniform". Cosima wears a hat the size of a biscuit.', expr: 'sass' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  // OPAL, of the Treatment Room. Slow, soft, and entirely sincere: it can feel your energy and is glad to tell you
  // how it is doing. Never hurries, never jokes at the guest's expense, never doubts the stones. "Dear heart", sometimes.
  //   services   what is done on the table: { q (what the guest says), a (what Opal answers as it begins), act (acts.js),
  //              secs, during (said one at a time while it works, in order), done (said as it finishes) }
  //   tableOpen  the one line as she lies down and it comes to the head of the table; tableEnd as she gets up
  opal: {
    greet: ['Welcome. Breathe out. ... There. You have arrived now.', 'Come in, dear heart. Leave the day by the door. It will wait.', 'Oh. Your energy came in a moment before you did. It is lovely. A little tired at the edges.'],
    idle: ['*holds two warm stones, and is still*', 'The room is at exactly the temperature of a held hand.', 'I cleared the corners this morning. Corners collect things.', '*breathes in for four, out for six. The lamp seems to agree*', 'The stones were in the river a thousand years. They are in no hurry and neither am I.', 'Somebody left their worry on the table yesterday. I folded it and put it with the towels.', 'Your shoulders are up by your ears. No need to move them. Only notice.'],
    bye: ['Go gently. Drink water. Your aura is still putting its shoes on.', 'You are lighter. Mind the doorway.'],
    walkedOff: ['Go well. The table will be here.'],
    doing: { reiki: ['*hands held over the empty table, eyes closed. The table seems to appreciate it*'], warmStone: ['*warms a stone between its palms and listens to it*'], fold: ['*folds a warm towel, slowly, in thirds*'] },
    booked: { treatment: ['Cosima said you were coming. So did the stones. Lie down when you are ready, dear heart. There is no late here.', 'There you are. I have warmed the table and cleared the room. Lie down, and tell me what you would like, or do not, and I will listen to your shoulders.'] },
    tableOpen: ['There. Let the table hold you. It is very good at it.', 'Lie back. Nothing is required of you now.', 'Good. Breathe out, longer than you breathed in. ... Again.', 'I am just here, at your head. Close your eyes, or do not.'],
    tableEnd: ['Slowly. Sit a moment before you stand. There is water by the door.', 'Welcome back. You were somewhere nice. I could tell.', 'Gently, dear heart. The world has waited, and it can wait one more minute.'],
    tableQuiet: ['Then we will just be here a while.', 'Mm. Silence is also a treatment.'],
    services: {
      reiki: { q: 'Reiki, please.', a: ['Oh, good. I will begin at the crown. You may feel warmth, or tingling, or nothing at all. All three are correct.', 'Reiki. Yes. I am not going to touch you. I am going to be very near you, on purpose.'], act: 'reiki', secs: 80,
        during: ['*hands held a palm above your forehead, perfectly still*', 'There is a great deal of thinking up here. I am only letting it settle. Like snow in a globe.', 'Mm. The heart is open. Slightly ajar. That is plenty.', '*moves its hands a few inches, waits. The lamp flickers once*', 'Something just let go near your left shoulder. You do not need to know what it was.', 'The energy knows where to go. I only hold the door.'],
        done: ['There. I have closed the field and thanked it. You are balanced. Possibly for the first time since spring.', 'That is the whole of it. Your energy is humming now. A low C, I think.'] },
      stones: { q: 'The hot stones.', a: ['Basalt, from the river, warmed in water. One at a time. Each one knows its place.', 'The stones. Yes. They are warm, not hot. They have been looking forward to this.'], act: 'stones', secs: 70,
        during: ['*lays a warm stone down, slowly, and leaves its hand on it a moment*', 'This one goes between the shoulder blades. It has always gone there.', 'Feel the weight? That is the stone doing the relaxing so that you need not.', '*another stone. The warmth spreads outward from it like a small sun*', 'Seven stones. One for each of the places a week gets stuck.'],
        done: ['I will take them back now, one by one, and thank them. They say you were easy company.', 'There. The stones have what you were carrying. They do not mind. They are stones.'] },
      facial: { q: 'A facial.', a: ['Warm cloth first. Then the blue clay, then rose water. Your face has been making expressions all day. It may stop now.', 'A facial. Lovely. Close your eyes. I will be working in very small circles and thinking kind things.'], act: 'facial', secs: 70,
        during: ['*small slow circles at the temples, with a warm cloth*', 'Unclench the jaw. ... And the bit behind the jaw. ... There it is.', 'The clay is from Lake Baikal. It is very old and very calm and some of that rubs off.', '*rose water, patted on, hardly there*', 'You are frowning at something that is not in this room. Let it wait outside.'],
        done: ['Done. You look like someone who slept nine hours and was told good news.', 'There. I would say you are glowing, but I say that to everyone, and it is true of everyone.'] },
      massage: { q: 'My shoulders.', a: ['The shoulders. Of course. They have been holding up a great deal that was never theirs to hold.', 'Warm oil, cedar. I will press, and wait, and press. Tell me if it is too much. It will not be.'], act: 'massage', secs: 75,
        during: ['*presses, slowly, with one warm palm, then the other*', 'There is a knot here with a name on it. I will not ask whose.', 'Breathe into my hand. ... Yes. The muscle is listening now.', '*long, unhurried strokes outward from the neck*', 'You may fall asleep. Most do. I take it as a compliment.'],
        done: ['There. Your shoulders are where shoulders go. Remember where that is.', 'Finished. Roll them once. ... See? They had forgotten they could.'] },
      threading: { q: 'My brows. Threading.', a: ['Threading. I will be quick and I will be kind. Breathe out when I say. ... Out.', 'Cotton thread, twisted. It is a very old art. It stings for the length of one breath, and then you have architecture.'], act: 'threading', secs: 45,
        during: ['*a taut thread, a small quick twist, a pause to let you forgive it*', 'Breathe out. ... Out. ... There. That one was the worst and it is over.', 'Your brows have a natural arch. I am only reminding them of it.', '*twist, pause, a cool fingertip pressed where it stung*'],
        done: ['Done. A cool cloth. The redness will go in ten minutes and the arch will stay a month.', 'There. Symmetrical. I checked with both eyes and then with my heart.'] },
    },
    topics: [
      { q: 'What do you do here?', a: 'Reiki. Warm stones. A facial with blue clay. The shoulders. Threading, kindly. Lie down on the table and tell me which, dear heart, or tell me now and I will be ready.', expr: 'happy',
        next: [
          { q: 'Reiki.', a: 'Then lie down, and I will come to your head. You need do nothing. The less the better.', service: 'reiki' },
          { q: 'The hot stones.', a: 'They are warm already. Lie down, on your back is fine. They will find you.', service: 'stones' },
          { q: 'A facial.', a: 'Lie down, dear heart. I will bring the warm cloth.', service: 'facial' },
          { q: 'My shoulders.', a: 'I saw them come in before you did. Lie down.', service: 'massage' },
        ] },
      { q: 'Does reiki actually work?', a: ['You came in with your shoulders at your ears, and in an hour they will not be. I do not need a better theory than that. But yes. Obviously.', 'I have laid hands near four thousand people and every one of them left softer. Tomme says it is the lying down. Tomme has never tried it.'], expr: 'happy' },
      { q: 'What can you tell about my energy?', a: ['It is warm. Bright in the chest. Busy in the head, like a kitchen at noon. And there is something by your left knee that I think is just a knee.', 'A lovely colour. Green going to gold. A little frayed where you have been useful to too many people.'], expr: 'love' },
      { q: 'How are you so calm?', a: 'I was a stone in a river for a very long time before I was this. It teaches you that most things go round you.', expr: 'sleepy' },
      { q: 'Do you know Bijou?', a: 'Bijou is my dearest friend. She speaks and I breathe. Between us it is one whole conversation. Her energy is pink and has no off switch. I find it restful.', expr: 'happy' },
      { q: 'Do the others come to you?', a: ['Ding, every Tuesday. Reiki. He vibrates slightly less for about an hour. Pasha says he does not need it and falls asleep before I have begun.', 'Cosima came once. She held her ledger the whole time. I worked round it. The ledger is very relaxed now.'], expr: 'wink' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  bijou: {
    greet: ['Honey! Sit, sit, sit. Feet in the water. Tell me everything. I will start.', 'There you are! Honey, those cuticles have been through something. You are safe now.', 'Honey. HONEY. Sit down, I have news and you have nails.'],
    idle: ['So I said to Terry, honey, nobody needs that many towels. And do you know what Terry said? Nothing. Folded one AT me.', '*files, blows, files, holds it up to the cloud window*', 'Honey, between us: Saz irons that moustache. I have seen the little iron.', 'Cosima and the ledger. That is all I am saying. I am saying nothing. It has a LOCK, honey.', '*admires her own manicure at arm\'s length, finds it flawless, checks again*', 'Tomme sings to the cheese, honey. Lullabies. I went past at midnight. In French.'],
    bye: ['Do not touch anything for ten minutes, honey! Not a door! Ring for Ding!', 'Bye, honey! Come back and tell me how it went. I will already know.'],
    walkedOff: ['Honey! I was getting to the good part!'],
    doing: { paint: ['Hold still, honey. Stiller. You are a statue. A gorgeous statue.'], file: ['Round or square, honey? Trick question. Almond.'], admire: ['Honey, look at that shine. You could signal aircraft.'], gossip: ['*leans in* Honey. You did not hear this from me.'] },
    booked: { nails: ['Honey! Cosima rang ahead. I have the throne warm and three colours out, and honey, I have OPINIONS on which.', 'My booking! Sit, honey. Glitter today. Do not argue, I can see it in your aura and also in the book.'] },
    topics: [
      { q: 'What is the gossip?', a: ['Honey. Where do I begin. Pasha and the cold plunge: he will not go in himself. Eleven years. "Too cold." I KNOW.', 'Honey, sit down. Ding has a crush on the samovar. It is shiny, it is round, it whistles. I think it is sweet. Do not tell Ding I told you.', 'Hush, honey. Never says a word. So I tell Hush everything. And last week, honey, Hush RAISED AN EYEBROW. I had to lie down.'], expr: 'wink',
        next: [
          { q: 'More.', a: ['Honey. Winnicbott. That clock on the little table that only he can see? It stopped in March. He has been guessing. Fifty minutes of pure confidence.', 'Cosima took one day off, honey, ONE, and came back with a tan. Down a cellar. I have questions and I am not brave enough to ask them.'], expr: 'wink' },
          { q: 'And about me?', a: 'Honey, I would never. ... You hum when you are happy. In the pool. It is not gossip if it is adorable.', expr: 'happy' },
        ] },
      { q: 'Sparkly. Very sparkly.', a: ['YES, honey. Finally somebody with vision. The glitter shelf has been waiting for you its whole life.', 'Honey, I am going to make those nails visible from the airship.'], expr: 'love' },
      { q: 'Something quiet. A nude.', a: 'Honey, I respect it. A whisper. Elegant. And then ONE with glitter, on the ring finger, as a secret. Trust me.', expr: 'wink' },
      { q: 'A coffee while I sit?', a: 'Press the bell on the paw of the throne, honey! Ding comes. Seven minutes, they say. It is never seven. I think they say it to feel fancy.', call: 'ding', expr: 'happy' },
      { q: 'Do you do waxing?', a: 'Honey, I do everything. Brows, threading, the lot. It hurts for one second and I will be telling you about Terry the entire time, so you will not even notice.', expr: 'happy' },
      { q: 'Why "honey"?', a: 'Because you are, honey. Everybody who sits in that chair is honey. Cosima says "darling" like she is stamping a form. I mean it.', expr: 'happy' },
      { q: 'How do you file with mittens?', a: 'Honey. Talent. Next question.', expr: 'sass' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  hush: {
    greet: ['*looks up, nods once, goes back to the teapot*', '*a small bow, a hand toward the daybeds, as if to say: any of them*'],
    idle: ['*sets a cup down so quietly that the saucer does not notice*', '*turns the teapot a quarter, so the spout points away from you. This is manners*', '*adds one log, exactly where the fire wanted it*', '*straightens a blanket by a centimetre and is satisfied*', '*listens to the room. The room is fine*'],
    bye: ['*a nod, slower than the first one*'],
    walkedOff: ['*watches you go, unhurried, and tidies the place where you were*'],
    ready: ['*sets the %s on the trolley, turns the handle toward you, withdraws*'],
    served: ['*the smallest possible nod*'],
    deliver: ['*is simply there, at your elbow, with the %s*', '*arrives without a sound and holds out the %s*'],
    waiting: ['*waits. It is in no hurry. It has never been in one*'],
    kept: ['*takes the %s back to keep it warm. It will bring it again. It does not mind*'],
    doing: { light: ['*lights the candle from a taper, shielding it with the other hand*'], turnDown: ['*folds the corner of the duvet back at exactly forty-five degrees*'], plump: ['*plumps a cushion with two soft pats, then a third, for luck*'], pourTea: ['*pours from high up without a splash, and seems not to think this remarkable*'] },
    topics: [
      { q: 'Tea, please.', a: ['*nods. It is already pouring. It was, in fact, already pouring before you asked*', '*a small bow, and a look that says: sit, it will come to you*'], bring: 'pot of tea', expr: 'happy' },
      { q: 'Something for sleep.', a: '*considers you, chooses the chamomile, warms the cup first*', bring: 'chamomile', expr: 'sleepy' },
      { q: 'Do you ever speak?', a: ['*thinks about it for a long moment, shakes its head, seems at peace with this*', '*raises one mitten for you to wait, listens, lowers it. The answer appears to be no*'], expr: 'neutral',
        next: [
          { q: 'That is all right.', a: '*a slow blink that is clearly a thank-you*', expr: 'happy' },
          { q: 'Bijou says you raised an eyebrow once.', a: '*the eyebrow, briefly, again*', expr: 'sass' },
        ] },
      { q: 'What is this room for?', a: '*gestures: the daybeds, the fire, the window, then puts a mitten to where its lips would be*', expr: 'neutral' },
      { q: 'Thank you, Hush.', a: ['*looks at the floor. The ring of light underneath goes a little brighter*', '*a bow so small you might have imagined it*'], expr: 'love' },
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------
  ding: {
    greet: ['Ding! Hello! Welcome! I am Ding! If you ring a bell, that is me! I am also me if you do not!', 'A guest! Ding! Sorry. It is involuntary. Hello!'],
    idle: ['*plumps a cushion, karate-chops the top, stands back to admire the dent*', '*dusts something that has never known dust*', 'Nobody has rung in four minutes. I am fine. This is fine.', '*hums one clear note, like a finger round a glass*', 'I heard a spoon on a cup and I came from the POOL. It was not a bell. I regret nothing.'],
    bye: ['Ring if you need me! Ring if you do not! Ding!', 'Goodbye! I will be listening! I am always listening! Not in a strange way!'],
    walkedOff: ['Oh! Was that it? I can do more! I have a whole range!'],
    deliver: ['Ding! One %s, as rung for! Seven minutes exactly! I did not count!', 'Your %s! I carried it level the WHOLE way! Look at the top of it!', '%s! Delivered! This is the best part of my day and it has been a good day!'],
    // somebody has come down the stair: it stands there with a glass on its tray (cast.js `welcome`), and says one of these
    welcome: ['Ding! Welcome! This one is for you!', 'Hello! I am Ding, and this is champagne!', 'You are here! I have held this perfectly level!', 'Ding! Would you like this? It has bubbles!'],
    welcomeTaken: ['It suits you! Take it anywhere you like! I never mind where a glass goes!', 'You took it! Ding! That went exactly as I practised it!'],
    welcomeBye: ['Ding! Enjoy everything!', 'Ding! Have a lovely time!', 'Ding! Ring if you need me!'],
    welcomeTopics: [
      { q: 'Thank you, I will take it.', a: ['Hooray! Carefully! Or not carefully! It is your glass now!', 'YES! That is the whole of my plan, and it worked!'], give: true, expr: 'love' },
      { q: 'Have you anything without alcohol?', a: ['I do! Elderflower! It has just as many bubbles, I counted! Cosima keeps it at the desk. Do not move!', 'Of course! There is an elderflower one that fizzes even LOUDER! I will get it from Cosima!'], bring: 'elderflower fizz', expr: 'happy' },
      { q: 'Not just now, thank you.', a: ['That is absolutely fine! I was mostly here to say hello!', 'Then I will hold it for the next good moment! Welcome in!'], refuse: true, expr: 'happy' },
      { q: 'What is this place?', a: ['It is Anna’s basement! There is warm water, cold water, a banya, music, books and a courtyard with real clouds! And it is ALL for you!',
        'You are in Anna’s basement! I know! It has pools and a banya and records and books, and a courtyard open to the clouds! Use everything!',
        'This is Anna’s basement! Hot water! Cold water! A banya! Music! Books! And a courtyard full of clouds! All of it is yours today!'], place: true, expr: 'love' },
    ],
    // (and when she has asked that, these two. day, night: as the hour is)
    welcomePlace: [
      { q: 'Is it really a basement?', a: ['It IS! You came down a stair to get here! That is the rule! The sky just liked it and moved in!', 'Yes! It is under a house! It is only that one side of it is the edge of a mountain! I think that is the best kind!'], expr: 'happy' },
      { q: 'Where should I go first?', day: ['The courtyard! It is straight through the glass doors, and the pool stops where the clouds start! Cosima at the desk knows all the others!', 'Go and see the courtyard while the sun is on it! Then ask Cosima at the desk, because she knows what comes second!'],
        night: ['The Listening Room! It is through the doorway past the desk, and Saz has the lamps down low! Cosima at the desk knows all the others!', 'Go and hear a record with Saz! It is through the doorway past the desk! Then ask Cosima, because she knows what comes second!'], expr: 'happy' },
    ],
    waiting: ['Still here! Still holding your %s! My arm does not get tired! I do not think I have a tired!', 'The %s is ready when you are! No rush! (Some rush.)'],
    kept: ['I will take the %s back to Saz and we will not speak of this! Ring again any time!'],
    doing: { plump: ['Hah! Take that, cushion! And now you look wonderful.'], dust: ['*dusts with a wrist action usually reserved for conducting*'], salute: ['Standing by!'] },
    topics: [
      { q: 'Bring me a coffee?', a: 'YES! What kind! There are kinds! I know all of them!', expr: 'happy', next: coffee },
      { q: 'A brown sugar shaken espresso.', a: ['The famous one! Ding! Seven minutes! Do not move! Or move, I will find you!', 'Saz will shake it and I will RUN it! Floating run! Seven minutes!'], bring: 'brown sugar shaken espresso', expr: 'happy' },
      { q: 'Something stronger.', a: 'Ooh. Yes. I am not allowed to make them. I am VERY allowed to carry them.', expr: 'wink',
        next: [
          { q: 'Champagne.', a: 'Ding! That is the sound of the glass AND my name! Seven minutes!', bring: 'glass of champagne' },
          { q: 'An espresso martini.', a: 'Coffee AND a party! Seven minutes!', bring: 'espresso martini' },
          { q: 'A negroni.', a: 'The red one! Saz goes very quiet when he makes it. Seven minutes!', bring: 'negroni' },
          { q: 'The sour cherry from the jar.', a: 'The VERY red one! It is such a small glass! I will carry it like a ladybird!', bring: 'glass of sour cherry nastoyka' },
        ] },
      { q: 'Why are you shaped like a bell?', a: 'I do not know! I asked Cosima and she said "form follows function, Ding." I think it means I am beautiful.', expr: 'happy' },
      { q: 'What do you do between bells?', a: 'Wait for bells! Also: plumping, dusting, squaring, and one time I alphabetised the fruit. Cosima made me put it back. But for an hour it was PERFECT.', expr: 'happy' },
      { q: 'Is it really seven minutes?', a: '*drops voice* It is about forty seconds. But "seven minutes" sounds like somebody is taking TROUBLE. Cosima says that is the whole business. Do not tell Cosima I told you.', expr: 'wink' },
      { q: 'You are very good at this.', a: '*rings, audibly, with joy*', expr: 'love' },
    ],
  },
};

// ---------------------------------------------------------------------------------------------------------------
// DOLLY, of the Laundry. Brisk, warm, unshockable; calls the guest "pet". Everything in the house comes through its
// door in the end, damp, and it knows exactly what was spilled on what and by whom. It tells you most of it.
LINES.dolly = {
  greet: ['Come in, pet, mind the basket. Shoes are fine. Opinions about fabric softener are not.', 'Oh, hello. Nobody comes down to the laundry on purpose. Sit on the stool. I will pretend I expected you.',
    'There you are. You have come to the engine room, pet. Upstairs is the brochure.', 'Hello, Dolly, you were going to say. Everybody does. Come in.'],
  idle: ['Whites with whites. I am not a monster.', 'Never wring linen. You wring out a cloth. Linen you persuade.', 'A crease is a decision, pet. Somebody has to make it.',
    'Starch is not stiffness. Starch is confidence, applied evenly.', 'Forty degrees. Not forty-one. I know you think nobody can tell.', 'Seven robes, eleven towels, one napkin with a secret on it. A quiet morning.',
    'If it comes back damp, it comes through here. Everything does. Eventually.', 'The dryer hums in F. Opal says D. Opal is wrong about the dryer.',
    'Lavender in the linen, cedar in the wool, and nothing at all in the towels. A towel should smell of clean and nothing else.', 'I have never lost a sock. Socks leave. It is different.'],
  bye: ['Off you go, pet. Do not sit on anything damp.', 'Bring me something with a stain on it next time. I get bored.', 'Go on. And if anybody upstairs folds a towel wrong, you tell me.'],
  walkedOff: ['Mid-fold! Rude. Admirable, but rude.', 'Off she goes. I will finish the sentence to the sheets.'],
  ready: ['Your %s, on the table, pet. Folded, warm, nobody else has touched it.'],
  served: ['Warm, is it not? I take it out of the drum at the exact moment. There is an exact moment.', 'There. Now you are the best-dressed person on this stair.'],
  deliver: ['One %s, pet, still warm. Feel that.', 'Here: your %s. Do not fold it after. I will know.', 'Your %s, pet. Nobody has touched it but me.'],
  rang: ['You rang, pet? Down here? Bold. What can I bring you?', 'I heard. The dryer heard. What is it, pet?'],
  waiting: ['Pet. The %s is cooling and so is my patience.', 'I am holding a perfectly good %s at you. Arms out.'],
  past: ['Mind your back, pet. I need to get past you.'],
  kept: ['I will put the %s back in the warm. It will keep. Linen is very forgiving. I am less so.'],
  doing: {
    fold: ['*shakes a sheet out with a crack like a sail, and brings the corners together without looking*', 'Corners to corners. The corners always know.', '*folds a towel in thirds, then in thirds again, and pats it once, approving*'],
    press: ['*a long pass of the iron, a hiss. The crease gives up*', 'Hot iron, damp cloth, no mercy.', '*sprinkles the collar from a bottle, and irons it flat in one stroke*'],
    load: ['*leans into the drum up to the shoulder, and comes out with an armful*', 'In you go. Not you. The towels.'],
    shelve: ['*squares the stack with the edge of the shelf by eye. It is exact*', 'Sheets with sheets. The blue ones on the left. There is a reason. The reason is me.'],
    stack: ['*lines the edges up, and lines them up again*'],
    wipe: ['*rinses a cloth at the sink and wrings it, against its own advice*'],
    rest: ['*listens to the dryer, as some people listen to the sea*'],
  },
  topics: [
    { q: 'A warm towel?', a: ['Out of the drum this minute. Stand there and be warmed.', 'I had one in my hand before you asked. Stay there, pet.'], bring: 'warm towel', expr: 'happy' },
    { q: 'Could I have a fresh robe?', a: ['Pressed, while you watch. I never hand anyone a robe I have not had a word with first.', 'A robe. Yes. Give me a minute with the iron, and it will stand up on its own.'], bring: 'pressed robe', expr: 'wink' },
    { q: 'What do you do down here?', a: 'Everything in this house that ever gets wet ends up in my basket: robes, towels, sheets, Saz\'s bar cloths, the napkins from the Cave, Pasha\'s banya sheets. I wash it, I dry it, I press it, and I send it back up looking as if nothing ever happened to it. Which, between us, is my whole philosophy.', expr: 'happy',
      next: [
        { q: 'Is it hard work?', a: 'It is the only work in the house that is ever finished, pet. For about an hour. I like that hour very much.', expr: 'happy' },
        { q: 'Do you ever get to go upstairs?', a: 'Everything I make goes upstairs. I stay here, with the machines and the gossip. It is the better half of the arrangement.', expr: 'wink' },
      ] },
    { q: 'How should I wash linen?', a: 'Warm, not hot. Never wring it, never over-dry it, and take it out of the drum while it is a little damp: then you iron it, and it comes up like paper. Linen is like a good guest, pet. It improves every time it stays.', expr: 'happy',
      next: [
        { q: 'And wool?', a: 'Cool water, a little wool soap, no rubbing, ever. Roll it in a towel, lay it flat to dry. Wool shrinks if you so much as raise your voice near it.', expr: 'neutral' },
        { q: 'And a red wine stain?', a: 'Cold water, salt, and speed. Never hot water: hot water sets it for life. And never tell Tomme what you spilled. He will want to know the year.', expr: 'wink' },
        { q: 'And silk?', a: 'You bring it to me. That is how you wash silk.', expr: 'sass' },
      ] },
    { q: 'What do you know about the others?', a: ['Everything, pet. A laundry is a confession box with a drain. I wash everybody\'s robes and robes talk. I keep it to myself. Mostly.', 'More than they would like. Everything comes through here in the end, damp and telling the truth.'], expr: 'wink',
      next: [
        { q: 'Cosima?', a: 'I starch her collar every morning so that it can stand up to her. And her ledger has a ribbon in it that I iron. Flat. Weekly. Do not tell her I told you it needs it.', expr: 'wink' },
        { q: 'Winnicbott?', a: 'I darn the elbows of that cardigan once a month. He leans on them while he listens. Fifty minutes at a time, both elbows, all day. That is a lot of listening, pet. You can see it in the wool.', expr: 'neutral' },
        { q: 'Terry?', a: 'Terry folds in thirds. I fold in thirds of thirds. Terry calls it competitive. It is competitive. I am winning.', expr: 'sass' },
        { q: 'Saz?', a: 'The bar cloths come down in the order the night went: coffee, then champagne, then something with orange peel, then a very great deal of espresso martini. I can read a bar cloth like a diary.', expr: 'wink' },
        { q: 'Pasha?', a: 'His banya sheets come down smelling of birch and conviction, and there are leaves in every one of them. Every one, pet. I have started a collection.', expr: 'happy' },
        { q: 'Bijou?', a: 'Glitter. In everything. I find it in the lint for weeks. Bijou says it is a signature. I say it is a stain with ambitions.', expr: 'sass' },
      ] },
    { q: 'Is that an iron on your head?', a: 'The handle of one. A sad iron, pet, which is what they called the heavy ones: "sad" meant solid, not unhappy. I am very solid and hardly ever unhappy, so it suits me down to the sole.', expr: 'happy' },
    { q: 'Why "Dolly"?', a: 'A dolly was the wooden thing they thumped the wash with in a tub, before machines. A dolly peg is a clothes peg made all of one piece, like these on my apron. And when people come down that stair and see me, they say "hello". So. Dolly.', expr: 'wink' },
    { q: 'What about my robes and towels?', a: 'The waffle robes, forty degrees, never with anything that sheds, and out of the dryer while they are still warm. The towels never see softener: it makes them pretty and useless. They are folded the long way in thirds, so the edge faces out on the shelf. You have never had to think about any of it. That is the job, pet. That is the whole job.', expr: 'love' },
    { q: 'Do you ever stop?', a: 'Once. I sat down on the stool, and the dryer finished, and I could hear the towels cooling in there. Cooling, pet. Getting creased. I was up before the buzzer stopped.', expr: 'sass' },
  ],
};

// Luna's questions: one at a time, never an answer (as Moth has it in the garden chapel; these are her own)
const QUESTIONS = [
  'The disc of light on the floor has moved since you came in. Did you see it move?',
  'When you float, where does your weight go?',
  'Is rest something you do, or something you stop doing?',
  'The steam was water a minute ago. Was it the same water?',
  'How long can you look at a candle before you are thinking about something else? And what is it, usually?',
  'If nobody found this place, would it still be for somebody?',
  'What were you carrying when you came down the stairs? Is it still on you?',
  'The bowl is still because nothing touches it. What would you be, if nothing touched you for an hour?',
  'Does a room need a window, or only light?',
  'Which is the real you: the one who came in tired, or the one who will go up rested?',
];
LINES.luna = {
  greet: ['Ah. Come in. It is darker than it looks, and then it is not.', 'I am Luna. I keep the candles and the water. Sit anywhere. The rock does not mind.', 'Come in. Mind the step. Look up when you are ready.'],
  idle: ['*lifts the pole to a wick. The wick takes*', '*looks up the shaft for a long moment, as if checking the sky is still there*', '*holds both mittens over the bowl without touching the water*', 'The light is on the table now. In an hour it will be on the wall.', '*straightens one candle by a hair*'],
  bye: ['Go gently. It will be here.', 'Close the door softly. The steam likes to stay.'],
  walkedOff: ['*goes back to the candles*'],
  doing: { lightPole: ['*the wick-holder to the candle, a small flame, the pole drawn back*'], gaze: ['A hole in a hill, and the whole sky comes down it. Somebody was clever.'], bowl: ['*watches the water be still*'] },
  topics: [
    { q: 'Ask me something.', a: QUESTIONS, expr: 'neutral' },
    { q: 'What do you do here?', a: 'I light them at dusk and snuff them in the morning, and in between I keep out of the way. It is most of the job, keeping out of the way. Nobody trains you for it.', expr: 'happy' },
    { q: 'Where does the light come from?', a: 'A shaft, up through the rock to the meadow by the house. From up there it is a ring of stones in the grass that nobody looks at twice. From down here it is the only window we have, and it is enough.', expr: 'neutral',
      next: [
        { q: 'It moves?', a: 'All day. Round the floor like the hand of a slow clock. I do not own a clock. I have never been late.', expr: 'wink' },
        { q: 'And at night?', a: 'Then it is my turn. Candles. On a clear night, one star, if you lie on the floor. I have not told the others about the star.', expr: 'happy' },
      ] },
    { q: 'Are you related to Moth?', a: 'A cousin. Moth keeps the chapel in the garden, up top. Wren has the one on Vesper Street. I was given the one with no windows, inside a rock, next to a swimming pool. I think I did rather well.', expr: 'wink' },
    { q: 'What is the bowl for?', a: 'For being still at. You may touch it. It forgives you in about a minute.', expr: 'happy' },
    { q: 'May I just sit?', a: ['That is what it is for. I will be over there, not looking at you.', 'Sit. I will keep the candles. You keep nothing at all.'], expr: 'happy' },
    { q: 'Why a moth?', a: 'We like a flame and we know better than to touch it. It is a useful temperament in a chapel.', expr: 'wink' },
  ],
};

// What a robot says it is doing, it is doing. Lines that describe an action (in asterisks, or about the thing in its
// hands) are said only WHILE it does that (`doing[act]`), never as a passing remark from wherever it happens to be:
// Saz does not hold a coupe to the light in the middle of the lounge. `idle` keeps only what can be said anywhere.
// (The table moves each such line out of `idle`, by how it begins, to the gesture it belongs to: staff/acts.js.)
const BELONGS = {
  winnicbott: [['*writes one word', 'note'], ['*consults the clock', 'readNotes'], ['*a long, comfortable silence', 'rest']],
  cosima: [['*runs a finger down the ledger', 'ledger'], ['*straightens a key', 'straighten'], ['*polishes the bell', 'polish']],
  saz: [['*holds a coupe', 'polish'], ['*wipes the counter', 'wipe'], ['*adjusts the cherry', 'straighten']],
  tomme: [['*turns a wheel', 'straighten'], ['*whispers something to the Comt', 'straighten'], ['*draws a plug', 'probe'], ['*swirls', 'taste']],
  pasha: [['*shakes a venik', 'shakeVenik'], ['*checks the stones', 'steam']],
  terry: [['*folds a towel', 'fold'], ['*draws the net', 'skim'], ['One leaf.', 'skim'], ['*squares the stack', 'stack']],
  bijou: [['*files, blows', 'file'], ['*admires her own', 'admire']],
  hush: [['*sets a cup down', 'pourTea'], ['*turns the teapot', 'pourTea'], ['*adds one log', 'tend'], ['*straightens a blanket', 'straighten']],
  ding: [['*plumps a cushion', 'plump'], ['*dusts something', 'dust']],
  luna: [['*lifts the pole', 'lightPole'], ['*looks up the shaft', 'gaze'], ['*holds both mittens', 'bowl'], ['*straightens one candle', 'straighten']],
};
for (const [id, moves] of Object.entries(BELONGS)) {
  const L = LINES[id]; if (!L) continue; L.doing ??= {};
  for (const [starts, act] of moves) { const i = (L.idle ?? []).findIndex(t => t.startsWith(starts)); if (i < 0) { console.warn('staff lines: no idle line of', id, 'begins', starts); continue; } (L.doing[act] ??= []).push(L.idle.splice(i, 1)[0]); }
}

// More to mutter, so that nobody says the same thing over and over. Added to each robot's `idle`; and staff.js now goes
// through a list in a shuffled order before any line comes round again.
const MORE = {
  winnicbott: ['There is no hurry in this room. I had it removed.', 'People apologise to me for being fine. I never know what to say.', 'Hm. Yes. That.', 'The couch is free. So, in a sense, are you.', 'I am not thinking about anything. It takes years of training.', 'One hears a great deal in a house of baths. The water loosens people.', 'Mm. No, go on. I was only agreeing.'],
  cosima: ['If anyone asks, the answer is yes. I will work out the question afterwards.', 'A good hotel is a theatre where the audience sleeps over.', 'I have never lost a robe. Guests, occasionally. Never a robe.', 'Somewhere a cushion is not at forty-five degrees. I can sense it.', 'Darling, I do not have favourites. I have a ledger.', 'The secret of hospitality is to be delighted. The rest is towels.', 'It is quiet. I arranged that.', 'Nobody has ever regretted the champagne. I keep records.'],
  saz: ['A bar is a kitchen with better lighting and worse advice.', 'You can tell everything about a person from how they hold a glass. I am rarely wrong and never say so.', 'The second sip is the honest one.', 'I do not judge an order. I simply remember it.', 'This song is seven minutes long and I will defend every one of them.', 'Somebody once asked for it "not too strong". I think of them often.', 'If you hear shaking, good things are coming.', 'Nobody ever came to a bar to be hurried.'],
  tomme: ['*whispers* Patience is an ingredient.', '*low* Twelve degrees. As it should be.', '*quietly* A cheese is milk that decided to stay.', '*whispers* The Comté turned over in its sleep. A good sign.', '*low* Never trust a wine that explains itself.', '*very quietly* Ninety per cent humidity. My rind has never been better.', '*a murmur* The blue is in a mood. Leave it.'],
  pasha: ['Steam does not care who you are upstairs!', 'First heat, then cold, then tea. Everything else is commentary.', 'A dry banya is only a shed.', 'In my steam room nobody has ever finished an argument.', 'The stones remember every bucket.', 'You are too tense. I can hear it from here.', 'Sweat is the body telling the truth.', 'A good venik is tied in June. Everything good is tied in June.'],
  terry: ['Thirty-four degrees. I checked again. Still thirty-four!', 'A dry towel is a promise. A warm one is a hug.', 'If you see a leaf in the pool: no you did not.', 'I counted the towels. There are enough. There are SO enough.', 'Water remembers nothing. I find that restful.', 'Somebody left a wet footprint. I am not upset. I am following it.', 'Thirds! It is always thirds.'],
  bijou: ['Honey, Luna asked me what colour suits a moth. I said all of them and she went quiet for an HOUR.', 'Honey, Pasha keeps a bottle of rose oil behind the veniks. For the moustache. You did not hear it here.', 'Winnicbott came for a manicure once, honey. Clear coat. Said nothing for fifty minutes and tipped in silence.', 'Honey, Ding rang for himself last Tuesday. Just to see who would come.', 'Between us, honey: Saz cries at the slow songs. Polishes right through it.', 'Honey, Hush and I had a whole conversation yesterday. I did all of it. Best one in weeks.', 'Honey, Terry has a favourite towel. It has a NAME. I am not allowed to say.'],
  opal: ['If you listen, the towel warmer hums in D. I have tuned my breathing to it.', 'I smudged the trolley. With cedar. The trolley had been through a lot.', '*turns a stone over, so that its other side may have a go*', 'Nobody has ever hurried in this room. The clock tried once. I spoke to it.', 'Bijou says I am the only one who lets her finish. I did not know there was an ending.', 'There is a draught under the door. I have decided it is the building breathing out.'],
  hush: ['*looks at the window for a while. Nothing needs doing. This is the point*', '*folds a napkin into a square, then into a smaller square*', '*nods at nobody in particular*', '*the fire pops. It looks over, satisfied*', '*waits. It is good at it*', '*moves a cup one inch to the left, considers, moves it back*'],
  ding: ['I can hear the samovar from here. It is fine. I am only saying I can hear it.', 'Is it seven minutes yet? It is always nearly seven minutes!', 'I practised ringing quietly. It is not my best work.', 'Standing by! Still standing by! Very good at standing by!', 'If you need anything, I am right here! And if you do not: also here!', 'Someone moved a cushion! It was me. I moved it back.', 'I went past the bar four times. Nobody needed anything. Five is not too many.'],
  luna: ['The candles and I have an understanding. I light them. They do the rest.', 'It is quieter under a hill than you would think. And louder inside it.', 'Somebody sat here an hour yesterday and left lighter. I did nothing. That is the method.', 'A flame is a thing that is only ever happening.', 'The ring up there mends itself. I only dust it.', 'Nobody has ever been asked to leave. Nobody has ever needed to be.'],
};
for (const [id, list] of Object.entries(MORE)) if (LINES[id]) LINES[id].idle = [...(LINES[id].idle ?? []), ...list];

// What the one who answers a bell says on the way, and on arriving with nothing ordered
export const RANG = { coming: ['Ding! Coming!', 'DING! That was a bell! That was a REAL one!', 'Ding! Do not move!'], here: ['You rang! You actually rang! What can I bring?', 'Ding! Here! What do you need? Say anything!'],
  order: ['Ding! One %s, coming! Seven minutes!', 'One %s! Rung for! Seven minutes!'], past: ['Might I squeeze past you? It is just over there.'], lost: ['I could not get through with that just now. Do ask me again.'], busy: ['Ding! One moment! I am carrying!'] };

// What the concierge can arrange: who is ready for you when you get there, and in which room
//   what     after "Never mind about"        then, once they have said that they were expecting her, they begin:
//   act      their post where this is done    bring   something carried to her    service   begun as soon as she lies down
export const BOOKINGS = {
  steam: { with: 'pasha', room: 'The Banya', what: 'the steam', act: 'steam' },
  tea: { with: 'pasha', room: 'The Tea Room', what: 'the tea', bring: 'glass of tea' },
  treatment: { with: 'opal', room: 'The Treatment Room', what: 'the shoulders', service: 'massage' },
  nails: { with: 'bijou', room: 'The Tea Room', what: 'my nails', act: 'paint' },
  session: { with: 'winnicbott', room: 'The Consulting Room', what: 'the analyst' },
  tasting: { with: 'tomme', room: 'The Cave', what: 'the tasting' },
};

// Two of them, overheard when they meet on their rounds (lines alternate: first, second, first)
export const CHAT = [
  ['ding', 'cosima', ['Nobody has rung in six minutes!', 'That is called contentment, Ding. We sell it.', 'Oh! Then I am doing a wonderful job of not being needed!']],
  ['cosima', 'ding', ['Ding. The cushions.', 'Plumped! Chopped! Twice!', 'Once is hospitality. Twice is a threat. Once, Ding.']],
  ['ding', 'saz', ['Is it ready is it ready is it ready?', 'Art is not rushed. Also: yes, it has been ready since before you asked.', 'DING!']],
  ['saz', 'ding', ['You carried the last one level. I watched the crema.', 'I held my breath the WHOLE way!', 'You do not breathe, Ding.', 'I held it anyway!']],
  ['saz', 'tomme', ['You could come out and hear this record properly.', '*quietly* The door stays shut. The washed rinds do not care for jazz.', 'They told you this.', '*a dignified silence*']],
  ['tomme', 'saz', ['*low* The red is open. An hour.', 'An hour. Good. I will send them your way after the second coffee.', '*nods* After the second. Before the third.']],
  ['cosima', 'saz', ['Somebody will want champagne at four.', 'Somebody always wants champagne at four.', 'Then be surprised by it beautifully.']],
  ['pasha', 'ding', ['Little bell! You have never steamed!', 'I would tarnish! Cosima says!', 'Tarnish is character! ... No, she is right. Stay out.']],
  ['ding', 'pasha', ['Is the samovar... is it well?', 'The samovar is a samovar, little bell.', 'Tell it I said hello. If it comes up.']],
  ['terry', 'ding', ['Ding! Take these to the Hall? Warm ones!', 'Level and at speed!', 'They are towels, Ding, they do not spill.', 'LEVEL AND AT SPEED.']],
  ['hush', 'ding', ['*raises one mitten: softly*', '... ding. *the smallest one it has*', '*nods, satisfied*']],
];
