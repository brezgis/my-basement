// What this place tells the engine about itself (engine/src/here.js). Every page here imports it before anything else.
import { describe } from 'shared/here.js';
import { catalogueBooks } from 'shared/books/kit_books.js';

describe({
  guestbook: { place: 'basement', title: 'The guest book', from: { house: 'from the mailbox at Anna’s House', town: 'from the visitors’ book on Vesper Street', recursite: 'from the recursite, by way of 1996' },
    say: { opening: 'Opening the book…', notYet: 'The guest book is not open yet. Anna has not put it out yet; do come back and leave a note when it is.',
      away: 'The book cannot be reached just now. Perhaps the connection is away. Do try again in a while.', thanks: 'Thank you. It is in the book, and Anna will read it soon.',
      toast: 'Your note is in the book. Thank you.', jammed: 'The pen has run dry for a moment. Your words are still here; please try posting again.',
      refused: 'The book would not take it just now. Try again in a little while.', stuck: 'The book is stuck. Try again in a moment.' } },
 books: catalogueBooks, shadeLining: 'shade' });

// the sky over it: the visitor's clock and the real day of the year
export const SKY = { lat: 42.4, below: 'fog', dim: [0.5, 0.8], starsAllRound: true, nightCloud: 0.49 };

