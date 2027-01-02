// What the pianist of the cinema plays, and to which film. All of it is played on a piano, and may be used by anybody: who plays
// and where each recording comes from stands in assets/credits/cinema.md. `notes` is the same recording written down note by note
// (engine/tools/piano_notes.py), and `gain` brings all of them to one loudness.
const old = (file, title, gain = 1) => ({ src: `assets/audio/${file}.mp3`, notes: `assets/audio/piano/${file}.json`, title, gain }), at = (file, title, gain = 1) => ({ src: `assets/audio/piano/${file}.mp3`, notes: `assets/audio/piano/${file}.json`, title, gain });

const moonlight = at('debussy_clair_de_lune', 'Clair de lune, Claude Debussy', 1.53), gymnopedie = old('satie_gymnopedie_1', 'Gymnopédie No. 1, Erik Satie', 1.12),
  dreaming = old('schumann_traumerei', 'Dreaming, Robert Schumann', 1.06), fireside = old('schumann_at_the_fireside', 'At the Fireside, Robert Schumann', 1.05), hobbyhorse = at('schumann_hobbyhorse', 'Knight of the Hobbyhorse, Robert Schumann', 1.12), event = at('schumann_important_event', 'An Important Event, Robert Schumann', 1.12), blind = at('schumann_blind_mans_buff', 'Blind Man’s Buff, Robert Schumann', 1.24),
  promenade = at('mussorgsky_promenade', 'Promenade, Modest Mussorgsky', 1.12), gnomus = at('mussorgsky_gnomus', 'Gnomus, Modest Mussorgsky', 1.23), castle = at('mussorgsky_old_castle', 'The Old Castle, Modest Mussorgsky', 1.14), oxcart = at('mussorgsky_bydlo', 'Bydlo, Modest Mussorgsky', 0.89), chicks = at('mussorgsky_chicks', 'Ballet of the Unhatched Chicks, Modest Mussorgsky', 1.1), hut = at('mussorgsky_hut', 'The Hut on Fowl’s Legs, Modest Mussorgsky', 1.43), gate = at('mussorgsky_gate', 'The Great Gate of Kyiv, Modest Mussorgsky', 1.29),
  maple = at('joplin_maple_leaf_roll', 'Maple Leaf Rag, Scott Joplin', 1.2), moments = at('joplin_pleasant_moments_roll', 'Pleasant Moments, Scott Joplin', 1.11), heliotrope = at('joplin_heliotrope', 'Heliotrope Bouquet, Louis Chauvin and Scott Joplin', 1.0),
  wedding = at('grieg_wedding_day', 'Wedding Day at Troldhaugen, Edvard Grieg', 1.23), waltz = at('chopin_waltz_op42', 'Waltz in A-flat major, Frédéric Chopin', 1.2), minor = at('chopin_waltz_e_minor', 'Waltz in E minor, Frédéric Chopin', 1.45), mazurka = at('chopin_mazurka_b73', 'Mazurka in B-flat major, Frédéric Chopin', 1.51), winter = old('chopin_nocturne_op72_1', 'Nocturne in E minor, Frédéric Chopin', 1.32);

export const PROGRAMME = {
  'A Trip to the Moon': [moonlight, event, hobbyhorse, gymnopedie],      // (the hobbyhorse is for the rocket)
  'The Insects’ Christmas': [chicks, fireside, hobbyhorse, event, dreaming],
  'The Night Before Christmas': [promenade, castle, gnomus, hut, gate],
  'Sherlock Jr.': [moments, dreaming, maple, heliotrope, waltz],      // (he falls asleep early on)
  'The Cameraman’s Revenge': [minor, waltz],
  'Big Business': [heliotrope, maple, blind, hobbyhorse],      // (it gets faster as the house comes down)
  'The Dragonfly and the Ant': [mazurka, winter],
  'One Week': [wedding, maple, moments],
  'The Conquest of the Pole': [promenade, oxcart, hut, gnomus],      // (Gnomus is for the giant)
};
export const ANY = [gymnopedie, heliotrope, dreaming];      // (for a film that is not on the list)
