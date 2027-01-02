// The small museum objects that stand in this place, and what each one is: shared/curios.js says what a row may hold, sets them
// out and shows them. A room places one by its name here: kit.model('<id>', frame, x, y, z). Scans of real things, every one.
export const CURIOS = {
  table_fountain: { name: 'the table fountain', title: 'A fountain for the table', where: 'Paris', when: 'About 1320–1340', cm: [22.4, 27.7, 21.2],
    text: 'Water rose through the middle of this small silver tower, spilled from level to level, turned the little wheels and rang the bells. Medieval lists are full of such fountains. This is the most complete one known to have survived.',
    kept: 'The Cleveland Museum of Art, 1924.859', scan: 'The Cleveland Museum of Art', licence: 'CC0', source: 'https://clevelandart.org/art/1924.859' },
  salt_watering_can: { name: 'the salted watering can', title: 'A watering can the mine kept', where: 'Wieliczka salt mine, Poland', when: '20th century', cm: [46.9, 39.0, 47.7],
    text: 'Miners used wooden cans like this one to carry brine. This one was left behind in salt water, and the salt slowly built a city of crystals over it.',
    kept: 'Kraków Saltworks Museum, Wieliczka, MŻKW-5', scan: 'Virtual Museums of Małopolska', licence: 'public domain (the museum) and CC0 (the scan)', source: 'https://muzea.malopolska.pl/en/objects-list/121' },
};
