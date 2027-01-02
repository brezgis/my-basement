// (grounds) the panels of the Old Cave. Eight are Grotte du Calcul's own, copied unchanged (draw, title, date and plaque)
// from Anna's Grotte du Calcul, src/paintings.js and panels-late.js (MIT, Anna Brežġis), with the two figures
// word2vec's panel needs from panels-late.js and its bakePainting; the rest (the glyphs of emergence and the clusters of
// small signs) are new here, in the same hand: strokes through the same pigment engine (grounds_cave_paint.js), the
// same forms (grounds_cave_forms.js) and lesser figures (old_cave_motifs.js).
//
// Each panel is { id, title, date, who, body, w, aspect, seed, draw(g) }: w is its authored width in px (every stroke
// width and noise is in those units), aspect its width over height. bakePanel(id, k) paints it at k times that size and
// gives back the weathered pixels (straight alpha); old_cave_bake.js runs it in a worker, old_cave_life.js lays it on the
// rock. Nothing here touches the page or three.js, so it runs on either side.

import { makePainter, makeCanvas, mulberry32 } from './grounds_cave_paint.js';
import { spiralPts, beast, stick, handPath, arcPts } from './grounds_cave_forms.js';
import { MOTIFS } from './old_cave_motifs.js';

// ---- two of panels-late.js's figures (for King − Man + Woman) ---------------------------------------------------------
// a woman figure: head, torso, triangular skirt
function woman(g, x, y, s, opts = {}) {
  const { color = 'char', skirt = null, crown = false, alpha = 0.65 } = opts;
  const ar = g.W / g.H;
  const P = (dx, dy) => [x + dx * s, y + dy * s * ar];
  g.circle(...P(0, -0.5), s * 0.12, { color, w: 6, alpha });
  g.stroke([P(0, -0.38), P(0, -0.05)], { color, w: 7, alpha });
  const sk = [P(-0.02, -0.08), P(-0.26, 0.5), P(0.26, 0.5), P(0.02, -0.08)];
  if (skirt) g.wash(sk, { color: skirt, alpha: 0.4, w: 10, density: 1.8 });
  g.stroke(sk, { color, w: 6, alpha });
  g.stroke([P(0, -0.3), P(-0.28, -0.05)], { color, w: 5, alpha });
  g.stroke([P(0, -0.3), P(0.28, -0.05)], { color, w: 5, alpha });
  if (crown) g.stroke([P(-0.12, -0.66), P(-0.12, -0.78), P(-0.05, -0.7), P(0, -0.82), P(0.05, -0.7), P(0.12, -0.78), P(0.12, -0.66)], { color: 'yellow', w: 5, alpha: 0.8 });
}

// a crowned stick man
function king(g, x, y, s, opts = {}) {
  const { color = 'char', crown = true, alpha = 0.65 } = opts;
  const ar = g.W / g.H;
  stick(g, x, y, s, { color, w: 7, alpha, armL: 2.4, armR: 0.7 });
  if (crown) {
    const P = (dx, dy) => [x + dx * s, y + dy * s * ar];
    g.stroke([P(-0.12, -0.64), P(-0.12, -0.78), P(-0.05, -0.7), P(0, -0.82), P(0.05, -0.7), P(0.12, -0.78), P(0.12, -0.64)], { color: 'yellow', w: 5, alpha: 0.8 });
  }
}

// ---- Grotte du Calcul's own panels ------------------------------------------------------------------------------------
const GROTTE = [

  {
    id: 'hands',
    title: 'The Signatures',
    date: '', who: 'date of earliest layer unknown',
    body: 'Negative stencils: pigment blown around hands held flat to the stone. Five are human. The sixth has one rigid finger, extended as if to select something. Beneath, the tally runs 1, 10, 11, 100, 101.',
    w: 1024, aspect: 1.55, size: [2.6, 1.68], seed: 11,
    draw(g) {
      const ar = g.W / g.H;
      const hand = (cx, cy, s, rot) => handPath(g, cx, cy, s, rot);
      const cursor = (cx, cy, s, rot) => {
        const p = new Path2D();
        const c = Math.cos(rot), sn = Math.sin(rot);
        const pts = [[0, -0.3], [0.22, 0.14], [0.09, 0.12], [0.16, 0.3], [0.06, 0.34], [-0.01, 0.16], [-0.1, 0.26]];
        pts.forEach(([dx, dy], i) => {
          const x = g.X(cx) + (dx * c - dy * sn) * s * g.W;
          const y = g.Y(cy) + (dx * sn + dy * c) * s * g.W;
          i ? p.lineTo(x, y) : p.moveTo(x, y);
        });
        p.closePath();
        return p;
      };
      g.spray(0.2, 0.38, 0.15, { color: 'red', excludePath: hand(0.2, 0.42, 0.175, -0.2), density: 1.9, alpha: 0.52 });
      g.spray(0.46, 0.28, 0.135, { color: 'yellow', excludePath: hand(0.46, 0.31, 0.155, 0.25), density: 1.9, alpha: 0.52 });
      g.spray(0.33, 0.7, 0.13, { color: 'red', excludePath: hand(0.33, 0.73, 0.15, 0.5), density: 1.8, alpha: 0.5 });
      g.spray(0.64, 0.52, 0.145, { color: 'rust', excludePath: hand(0.64, 0.55, 0.165, -0.4), density: 1.9, alpha: 0.52 });
      // the appendage
      g.spray(0.85, 0.32, 0.13, { color: 'red', excludePath: cursor(0.85, 0.32, 0.19, 0.15), density: 2.1, alpha: 0.55 });
      // binary counting marks
      const groups = [['1'], ['1', '0'], ['1', '1'], ['1', '0', '0'], ['1', '0', '1']];
      // (kept clear of the rust hand and inside the panel: 1, 10, 11, 100, 101)
      let x = 0.555;
      for (const grp of groups) {
        let gx = x;
        for (const b of grp) {
          if (b === '1') g.line(gx, 0.84, gx, 0.84 + 0.05 * ar, { color: 'char', w: 6, alpha: 0.6 });
          else g.circle(gx, 0.84 + 0.025 * ar, 0.007, { color: 'char', w: 3.5, alpha: 0.55 });
          gx += 0.026;
        }
        x = gx + 0.03;
      }
    },
  },

  {
    id: 'turing',
    title: 'The Great Tape-Beast',
    date: 'c. 1936', who: 'Turing, “On Computable Numbers”',
    body: 'A beast whose body is a band of cells, each bearing one of two marks. The head reads one cell at a time and steps left or right. The band continues into the rock. Whatever can be computed, this animal can compute.',
    w: 1536, aspect: 2.35, size: [4.6, 1.96], seed: 21,
    draw(g) {
      const ar = g.W / g.H;
      const yTop = 0.56, yBot = 0.78;
      // tape edges, slightly sagging
      g.stroke([[0.05, yTop + 0.03], [0.3, yTop], [0.62, yTop + 0.01], [0.94, yTop + 0.04]], { color: 'char', w: 11, alpha: 0.6, taper: 0.2 });
      g.stroke([[0.05, yBot + 0.02], [0.35, yBot + 0.045], [0.66, yBot + 0.02], [0.94, yBot + 0.05]], { color: 'char', w: 11, alpha: 0.6, taper: 0.2 });
      // cells + symbols + legs
      const rng2 = g.rng;
      for (let i = 0; i < 15; i++) {
        const x = 0.075 + i * 0.058;
        const sag = 0.012 * Math.sin((x - 0.05) * 3.5);
        g.line(x, yTop + 0.015 + sag, x, yBot + 0.028 + sag, { color: 'char', w: 7, alpha: 0.45 });
        const cx2 = x + 0.029;
        const cy2 = (yTop + yBot) / 2 + 0.02 + sag;
        if (i < 14 && rng2() > 0.2) {
          if (rng2() > 0.5) g.line(cx2, cy2 - 0.05, cx2, cy2 + 0.05, { color: 'red', w: 8, alpha: 0.6 });
          else g.circle(cx2, cy2, 0.013, { color: 'red', w: 7, alpha: 0.6 });
        }
        // legs
        g.stroke([[x + 0.01, yBot + 0.04], [x + 0.002, yBot + 0.15]], { color: 'char', w: 6, alpha: 0.5 });
      }
      // infinite ends: trailing dots
      for (let i = 0; i < 5; i++) {
        g.dot(0.045 - i * 0.011, (yTop + yBot) / 2 + 0.02, 8 - i * 1.4, { color: 'char', alpha: 0.5 });
        g.dot(0.955 + i * 0.011, (yTop + yBot) / 2 + 0.05, 8 - i * 1.4, { color: 'char', alpha: 0.5 });
      }
      // the head, lowered over one cell
      const hx = 0.62;
      g.stroke([[hx + 0.1, 0.13], [hx + 0.07, 0.3], [hx + 0.03, 0.42], [hx - 0.015, 0.5]], { color: 'char', w: 14, alpha: 0.62 }); // neck
      g.stroke([[hx + 0.1, 0.13], [hx + 0.16, 0.2], [hx + 0.17, 0.33], [hx + 0.1, 0.4], [hx + 0.03, 0.42]], { color: 'char', w: 12, alpha: 0.6 }); // jaw/cheek
      g.stroke([[hx + 0.085, 0.1], [hx + 0.05, 0.02]], { color: 'char', w: 8, alpha: 0.6 });  // horn 1
      g.stroke([[hx + 0.12, 0.11], [hx + 0.15, 0.02]], { color: 'char', w: 8, alpha: 0.6 });  // horn 2
      g.wash([[hx + 0.1, 0.14], [hx + 0.16, 0.22], [hx + 0.16, 0.33], [hx + 0.08, 0.4], [hx + 0.02, 0.44], [hx + 0.05, 0.28]], { color: 'rust', alpha: 0.14, w: 15 });
      g.dot(hx + 0.11, 0.22, 11, { color: 'char', alpha: 0.75 });
      // gaze stroke to the cell it reads
      g.stroke([[hx + 0.02, 0.47], [hx - 0.005, 0.55]], { color: 'red', w: 6, alpha: 0.5 });
      // state diagram, upper left
      const st = [[0.13, 0.16], [0.24, 0.1], [0.34, 0.18]];
      st.forEach(([sx, sy], i) => g.circle(sx, sy, 0.02, { color: 'char', w: 7, alpha: 0.55 }));
      g.dot(st[1][0], st[1][1], 9, { color: 'red', alpha: 0.6 });
      g.arrow(0.15, 0.14, 0.22, 0.11, { color: 'char', w: 5, alpha: 0.5, head: 10 });
      g.arrow(0.26, 0.11, 0.32, 0.16, { color: 'char', w: 5, alpha: 0.5, head: 10 });
      g.arrow(0.32, 0.21, 0.16, 0.2, { color: 'char', w: 5, alpha: 0.5, head: 10 });
      // left-right double arrow beneath the head
      g.arrow(0.57, 0.93, 0.5, 0.93, { color: 'red', w: 7, alpha: 0.6, head: 14 });
      g.arrow(0.67, 0.93, 0.74, 0.93, { color: 'red', w: 7, alpha: 0.6, head: 14 });
    },
  },

  {
    id: 'bug',
    title: 'The First Bug',
    date: '9 September 1947', who: 'Harvard Mark II, relay #70',
    body: 'A moth, held to the wall by two strips of tape. On this date it was found in relay 70 of the Mark II and logged as the “first actual case of bug being found.” The site is marked as one marks a grave.',
    w: 700, aspect: 1.0, size: [1.15, 1.15], seed: 61,
    draw(g) {
      const ar = g.W / g.H;
      const o = { color: 'char', w: 8, alpha: 0.62 };
      // body
      g.stroke([[0.5, 0.3], [0.51, 0.45], [0.5, 0.62], [0.49, 0.72]], { ...o, w: 11 });
      // antennae
      g.stroke([[0.5, 0.3], [0.44, 0.2], [0.4, 0.16]], { ...o, w: 4 });
      g.stroke([[0.51, 0.3], [0.57, 0.19], [0.62, 0.16]], { ...o, w: 4 });
      // upper wings
      g.stroke([[0.5, 0.36], [0.32, 0.26], [0.18, 0.32], [0.22, 0.46], [0.42, 0.5]], o);
      g.stroke([[0.51, 0.36], [0.69, 0.26], [0.83, 0.33], [0.78, 0.47], [0.58, 0.5]], o);
      // lower wings
      g.stroke([[0.48, 0.55], [0.34, 0.58], [0.28, 0.68], [0.4, 0.72], [0.48, 0.66]], { ...o, w: 7 });
      g.stroke([[0.52, 0.55], [0.66, 0.59], [0.72, 0.69], [0.6, 0.72], [0.52, 0.66]], { ...o, w: 7 });
      // wing spots
      g.dot(0.3, 0.36, 8, { color: 'char', alpha: 0.6 });
      g.dot(0.7, 0.37, 8, { color: 'char', alpha: 0.6 });
      // the tape
      g.wash([[0.12, 0.28], [0.34, 0.2], [0.37, 0.28], [0.15, 0.37]], { color: 'yellow', alpha: 0.34, w: 12, density: 1.9 });
      g.wash([[0.62, 0.6], [0.84, 0.53], [0.87, 0.61], [0.65, 0.69]], { color: 'yellow', alpha: 0.34, w: 12, density: 1.9 });
      g.stroke([[0.12, 0.28], [0.34, 0.2]], { color: 'yellow', w: 5, alpha: 0.4, dry: 0.5 });
      g.stroke([[0.15, 0.37], [0.37, 0.28]], { color: 'yellow', w: 5, alpha: 0.4, dry: 0.5 });
      g.stroke([[0.62, 0.6], [0.84, 0.53]], { color: 'yellow', w: 5, alpha: 0.4, dry: 0.5 });
      g.stroke([[0.65, 0.69], [0.87, 0.61]], { color: 'yellow', w: 5, alpha: 0.4, dry: 0.5 });
      // logbook line
      g.glyphs(0.24, 0.86, 8, 0.035, { color: 'char', w: 4, alpha: 0.45 });
      g.line(0.2, 0.92, 0.78, 0.915, { color: 'char', w: 4, alpha: 0.35 });
    },
  },

  {
    id: 'chomsky',
    title: 'The Tree of Sentences / The Green Sleeper',
    date: 'c. 1957', who: 'Chomsky, “Syntactic Structures”',
    body: 'A tree drawn root-upward, lawful and finite, and beneath it what it bears: colorless green ideas sleep furiously. Grammatical, and empty. The sleeper is painted in a green found nowhere else in the cave. Analysis of the pigment is ongoing.',
    w: 1050, aspect: 1.25, size: [2.5, 2.0], seed: 121,
    draw(g) {
      const ar = g.W / g.H;
      const node = (x, y) => g.circle(x, y, 0.016, { color: 'char', w: 6, alpha: 0.55 });
      const edge = (x1, y1, x2, y2) => g.stroke([[x1, y1], [x2, y2]], { color: 'char', w: 7, alpha: 0.55 });
      // root with a crown mark
      g.dot(0.5, 0.08, 12, { color: 'red', alpha: 0.65 });
      g.stroke([[0.46, 0.045], [0.5, 0.02], [0.54, 0.045]], { color: 'red', w: 5, alpha: 0.55 });
      edge(0.5, 0.1, 0.3, 0.22); edge(0.5, 0.1, 0.68, 0.22);
      node(0.3, 0.24); node(0.68, 0.24);
      edge(0.3, 0.26, 0.2, 0.38); edge(0.3, 0.26, 0.4, 0.38);
      edge(0.68, 0.26, 0.58, 0.38); edge(0.68, 0.26, 0.78, 0.38);
      node(0.2, 0.4); node(0.4, 0.4); node(0.58, 0.4); node(0.78, 0.4);
      edge(0.78, 0.42, 0.7, 0.52); edge(0.78, 0.42, 0.86, 0.52);
      node(0.7, 0.54); node(0.86, 0.54);
      // leaves: short drops to glyphs
      const leaves = [[0.2, 0.42], [0.4, 0.42], [0.58, 0.42], [0.7, 0.56], [0.86, 0.56]];
      leaves.forEach(([x, y], i) => {
        g.stroke([[x, y + 0.02], [x, y + 0.07]], { color: 'char', w: 4, alpha: 0.45 });
        g.glyphs(x - 0.01, y + 0.1, 1, 0.03, { color: 'char', w: 4.5, alpha: 0.5, kinds: [i % 6] });
      });
      // the green sleeper, curled below
      const cx = 0.4, cy = 0.8;
      g.wash([[cx - 0.2, cy], [cx - 0.12, cy - 0.1], [cx + 0.05, cy - 0.13], [cx + 0.2, cy - 0.06], [cx + 0.22, cy + 0.05], [cx + 0.05, cy + 0.1], [cx - 0.14, cy + 0.08]], { color: 'green', alpha: 0.3, w: 15, density: 1.6 });
      g.stroke([[cx - 0.2, cy], [cx - 0.13, cy - 0.1], [cx + 0.04, cy - 0.135], [cx + 0.19, cy - 0.06], [cx + 0.21, cy + 0.05], [cx + 0.04, cy + 0.1], [cx - 0.15, cy + 0.08], [cx - 0.2, cy]], { color: 'char', w: 10, alpha: 0.62 });
      // curled head tucked against the body, with ear and closed eye
      g.circle(cx + 0.13, cy + 0.01, 0.055, { color: 'char', w: 8, alpha: 0.6 });
      g.stroke([[cx + 0.16, cy - 0.05], [cx + 0.19, cy - 0.1]], { color: 'char', w: 6, alpha: 0.55 }); // ear
      g.line(cx + 0.1, cy + 0.015, cx + 0.15, cy + 0.02, { color: 'char', w: 4.5, alpha: 0.65 });     // closed eye
      // legs folded
      g.stroke([[cx - 0.08, cy + 0.09], [cx - 0.02, cy + 0.05], [cx + 0.04, cy + 0.095]], { color: 'char', w: 6, alpha: 0.5 });
      // sleeping furiously: rage-zigzags beside the head
      for (let i = 0; i < 3; i++) {
        const zx = cx + 0.27 + i * 0.05, zy = cy - 0.01 - i * 0.05;
        g.stroke([[zx, zy], [zx + 0.025, zy - 0.035], [zx, zy - 0.06], [zx + 0.025, zy - 0.09]], { color: 'red', w: 5, alpha: 0.68 - i * 0.12, wobble: 0.3 });
      }
    },
  },

  {
    id: 'eliza',
    title: 'The Mirror Oracle',
    date: 'c. 1966', who: 'Weizenbaum, MIT',
    body: 'Two figures: one solid, with a heart; one hollow, drawn larger, as the seeker saw it. The oracle’s words are the seeker’s own, returned. Its maker meant it as a warning about how little it took. It warned no one.',
    w: 1150, aspect: 1.5, size: [2.7, 1.8], seed: 131,
    draw(g) {
      const ar = g.W / g.H;
      // the seeker: solid, with a heart
      stick(g, 0.24, 0.5, 0.2, { color: 'char', w: 10, alpha: 0.65, armL: 2.7, armR: 0.4, headFill: true });
      g.dot(0.24, 0.47, 11, { color: 'red', alpha: 0.75 });
      // the oracle: hollow, larger
      const ox = 0.72, oy = 0.48, os = 0.26;
      const hollow = { color: 'char', w: 4.5, alpha: 0.55 };
      // double-stroked outline body
      g.circle(ox, oy - os * 0.52, os * 0.14, hollow);
      g.circle(ox, oy - os * 0.52, os * 0.1, { ...hollow, w: 3.5, alpha: 0.4 });
      for (const dx of [-0.008, 0.008]) {
        g.stroke([[ox + dx, oy - os * 0.36], [ox + dx, oy + os * 0.12]], hollow);
      }
      g.stroke([[ox, oy - os * 0.28], [ox - 0.1, oy - os * 0.1]], hollow);
      g.stroke([[ox, oy - os * 0.28], [ox + 0.1, oy - os * 0.05]], hollow);
      g.stroke([[ox, oy + os * 0.12], [ox - 0.07, oy + os * 0.5]], hollow);
      g.stroke([[ox, oy + os * 0.12], [ox + 0.07, oy + os * 0.5]], hollow);
      // the empty ring where a heart would go
      g.circle(ox, oy - 0.02, 0.017, { color: 'char', w: 4, alpha: 0.5 });
      // speech spirals: same spiral, mirrored back
      g.stroke(spiralPts(0.38, 0.26, 0.004, 0.05, 2.4, ar, 1), { color: 'char', w: 6, alpha: 0.6, taper: 0.2 });
      g.stroke(spiralPts(0.56, 0.26, 0.004, 0.05, 2.4, ar, -1), { color: 'red', w: 6, alpha: 0.6, taper: 0.2 });
      // the reflection: a mark sent, the same mark bent back
      g.stroke([[0.42, 0.68], [0.47, 0.66]], { color: 'char', w: 6, alpha: 0.55 });
      g.stroke([[0.47, 0.66], [0.5, 0.64], [0.52, 0.68], [0.5, 0.71]], { color: 'red', w: 5, alpha: 0.55 });
      g.arrow(0.5, 0.71, 0.45, 0.73, { color: 'red', w: 5, alpha: 0.55, head: 10 });
    },
  },

  {
    id: 'xor',
    title: 'The Shaft Scene: the Ordeal of the Perceptron',
    date: '1958–1969', who: 'Rosenblatt; then Minsky & Papert, “Perceptrons”',
    body: 'The deepest painting in the cave. The Perceptron, firstborn of the learning machines, could divide only what one straight spear divides. The bison bears four dots no straight spear can part. The spear snaps; the figure falls. Consult the next wall.',
    w: 1500, aspect: 1.9, size: [4.1, 2.15], seed: 161,
    draw(g) {
      const ar = g.W / g.H;
      const o = { color: 'char', w: 13, alpha: 0.65 };
      // ============ the bison, facing left, head lowered
      // back and hump
      g.stroke([[0.9, 0.42], [0.88, 0.3], [0.78, 0.2], [0.62, 0.15], [0.5, 0.2], [0.44, 0.3]], o);
      // head, low, facing left
      g.stroke([[0.44, 0.3], [0.4, 0.42], [0.36, 0.52], [0.38, 0.62], [0.44, 0.66]], o);
      // horns
      g.stroke([[0.41, 0.36], [0.35, 0.28], [0.35, 0.22]], { ...o, w: 9 });
      g.stroke([[0.44, 0.33], [0.47, 0.24], [0.46, 0.18]], { ...o, w: 9 });
      // beard
      for (let i = 0; i < 3; i++) {
        g.stroke([[0.4 + i * 0.02, 0.64 + i * 0.01], [0.39 + i * 0.02, 0.72 + i * 0.01]], { ...o, w: 6, alpha: 0.5 });
      }
      // chest, belly, rear
      g.stroke([[0.44, 0.66], [0.52, 0.72], [0.62, 0.74], [0.76, 0.72]], o);
      g.stroke([[0.9, 0.42], [0.93, 0.55], [0.88, 0.66], [0.76, 0.72]], o);
      // legs
      g.stroke([[0.52, 0.7], [0.51, 0.92]], { ...o, w: 10 });
      g.stroke([[0.6, 0.73], [0.6, 0.93]], { ...o, w: 10 });
      g.stroke([[0.78, 0.7], [0.79, 0.92]], { ...o, w: 10 });
      g.stroke([[0.86, 0.66], [0.88, 0.9]], { ...o, w: 10 });
      // tail, raised
      g.stroke([[0.9, 0.4], [0.96, 0.3], [0.95, 0.2]], { ...o, w: 8 });
      // mane hatching on the hump
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const x = 0.5 + t * 0.26;
        g.stroke([[x, 0.17 + Math.sin(t * 3) * 0.02], [x - 0.03, 0.28]], { color: 'char', w: 5, alpha: 0.4, dry: 0.4 });
      }
      // body wash
      g.wash([[0.46, 0.32], [0.52, 0.22], [0.64, 0.18], [0.78, 0.22], [0.88, 0.32], [0.9, 0.5], [0.84, 0.64], [0.72, 0.7], [0.56, 0.7], [0.46, 0.6], [0.42, 0.45]], { color: 'rust', alpha: 0.12, w: 18 });
      g.dot(0.415, 0.44, 10, { color: 'char', alpha: 0.8 }); // eye
      // ============ the four terrible dots (XOR) on the flank
      const q = [[0.6, 0.36], [0.73, 0.36], [0.6, 0.57], [0.73, 0.57]];
      g.dot(q[0][0], q[0][1], 19, { color: 'char', alpha: 0.9 });            // (0,0) -> filled
      g.circle(q[1][0], q[1][1], 0.021, { color: 'char', w: 9, alpha: 0.85 }); // (1,0) hollow
      g.circle(q[2][0], q[2][1], 0.021, { color: 'char', w: 9, alpha: 0.85 }); // (0,1) hollow
      g.dot(q[3][0], q[3][1], 19, { color: 'char', alpha: 0.9 });            // (1,1) filled
      // ============ the spear that snaps (high, above the fallen one)
      g.stroke([[0.04, 0.34], [0.2, 0.36], [0.36, 0.42]], { color: 'char', w: 7, alpha: 0.7 });
      // break: deflected splinter + scatter
      g.stroke([[0.38, 0.44], [0.44, 0.52], [0.43, 0.58]], { color: 'char', w: 6, alpha: 0.6 });
      g.dots([[0.39, 0.38], [0.42, 0.44], [0.38, 0.5]], 4.5, { color: 'char', alpha: 0.55 });
      // ============ the falling perceptron, lower left
      const px2 = 0.14, py2 = 0.66;
      // tilted body
      g.stroke([[px2, py2], [px2 + 0.06, py2 + 0.09], [px2 + 0.09, py2 + 0.17]], { color: 'char', w: 9, alpha: 0.7 });
      // legs, flung
      g.stroke([[px2 + 0.09, py2 + 0.17], [px2 + 0.17, py2 + 0.14]], { color: 'char', w: 8, alpha: 0.65 });
      g.stroke([[px2 + 0.09, py2 + 0.17], [px2 + 0.15, py2 + 0.26]], { color: 'char', w: 8, alpha: 0.65 });
      // arms, flung back
      g.stroke([[px2 + 0.03, py2 + 0.045], [px2 - 0.05, py2 - 0.0]], { color: 'char', w: 7, alpha: 0.65 });
      g.stroke([[px2 + 0.03, py2 + 0.045], [px2 - 0.035, py2 + 0.1]], { color: 'char', w: 7, alpha: 0.65 });
      // the disc head: retina ring with grid dots
      g.circle(px2 - 0.02, py2 - 0.075, 0.043, { color: 'char', w: 8, alpha: 0.75 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        g.dot(px2 - 0.02 + (c - 1) * 0.02, py2 - 0.075 + (r - 1) * 0.02 * ar, 4.5, { color: 'red', alpha: 0.65 });
      }
      // one dead output stroke from the disc, trailing to the ground
      g.stroke([[px2 + 0.015, py2 - 0.045], [px2 + 0.06, py2 + 0.02]], { color: 'red', w: 5, alpha: 0.55 });
      g.stroke([[px2 + 0.06, py2 + 0.02], [px2 + 0.1, py2 + 0.3]], { color: 'red', w: 4, alpha: 0.4, dry: 0.65 });
      // ============ the bird on the staff (tradition)
      g.stroke([[0.05, 0.93], [0.05, 0.76]], { color: 'char', w: 6, alpha: 0.65 });
      // horizontal body, tail, head knob, beak
      g.stroke([[0.02, 0.73], [0.05, 0.705], [0.08, 0.715]], { color: 'char', w: 9, alpha: 0.7 });
      g.stroke([[0.02, 0.73], [-0.005, 0.75]], { color: 'char', w: 6, alpha: 0.6 });   // tail
      g.dot(0.087, 0.7, 6.5, { color: 'char', alpha: 0.75 });                          // head
      g.stroke([[0.095, 0.7], [0.12, 0.695]], { color: 'char', w: 4, alpha: 0.65 });   // beak
    },
  },

  {
    id: 'backprop',
    title: 'The Return',
    date: 'c. 1986', who: 'Rumelhart, Hinton & Williams, in “Nature”',
    body: 'The figure stands again, now with three tiers of discs. The red marks run backward down the sinews: the error found at the top, the blame shared out to every joint below. A bent blade cuts where a straight one could not.',
    w: 1000, aspect: 1.2, size: [2.4, 2.0], seed: 171,
    draw(g) {
      const ar = g.W / g.H;
      // standing figure, arms in V
      stick(g, 0.5, 0.52, 0.24, { color: 'char', w: 10, alpha: 0.65, armL: -2.2, armR: -0.9, headFill: false });
      // three tiers of discs above (halo of layers), small→large upward
      const tiers = [
        { y: 0.33, n: 2, r: 0.02 },
        { y: 0.2, n: 3, r: 0.023 },
        { y: 0.06, n: 4, r: 0.026 },
      ];
      const nodesPer = tiers.map((t) => {
        const xs = [];
        for (let i = 0; i < t.n; i++) xs.push(0.5 + (i - (t.n - 1) / 2) * 0.11);
        return xs;
      });
      tiers.forEach((t, ti) => {
        nodesPer[ti].forEach((x) => {
          g.circle(x, t.y, t.r, { color: 'char', w: 6, alpha: 0.6 });
          g.dot(x, t.y, 5, { color: 'char', alpha: 0.5 });
        });
      });
      // sinews between tiers + backward red arrows
      for (let ti = 0; ti < 2; ti++) {
        for (const x1 of nodesPer[ti]) for (const x2 of nodesPer[ti + 1]) {
          g.stroke([[x1, tiers[ti].y - 0.02], [x2, tiers[ti + 1].y + 0.03]], { color: 'char', w: 3, alpha: 0.35 });
        }
      }
      // error flows back: red arrows pointing DOWN the stack
      g.arrow(0.63, 0.06, 0.66, 0.19, { color: 'red', w: 5, alpha: 0.65, head: 12 });
      g.arrow(0.66, 0.22, 0.62, 0.32, { color: 'red', w: 5, alpha: 0.65, head: 12 });
      g.arrow(0.6, 0.35, 0.54, 0.43, { color: 'red', w: 5, alpha: 0.65, head: 12 });
      // the valley below, with the settling ball
      const v = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = 0.12 + t * 0.76;
        const y = 0.92 - 0.13 * Math.sin(t * Math.PI) - 0.05 * Math.sin(t * 3 * Math.PI + 0.4);
        v.push([x, y]);
      }
      g.stroke(v, { color: 'char', w: 9, alpha: 0.65, taper: 0.15, dry: 0.08 });
      // ball path: dotted from rim down into the deeper bottom
      const path = [[0.2, 0.72], [0.32, 0.78], [0.42, 0.83], [0.5, 0.86]];
      path.forEach(([x, y]) => g.dot(x, y, 6, { color: 'red', alpha: 0.55 }));
      g.dot(0.56, 0.87, 13, { color: 'red', alpha: 0.8 });
      g.stroke(spiralPts(0.56, 0.87, 0.04, 0.018, 1.2, ar), { color: 'red', w: 4, alpha: 0.5 });
    },
  },

  {
    id: 'word2vec',
    title: 'King − Man + Woman',
    date: '2013', who: 'Mikolov et al., word2vec',
    body: 'A man, a crowned man, a woman, a crowned woman. The arrow that carries the man to his crown is the same arrow that crowns the woman. Each word is placed by the company it keeps; the other dimensions continue into the rock.',
    w: 1150, aspect: 1.4, size: [2.6, 1.86], seed: 541,
    draw(g) {
      const ar = g.W / g.H;
      // the cloud of other words
      for (let k = 0; k < 70; k++) {
        const x = 0.05 + g.rng() * 0.9, y = 0.06 + g.rng() * 0.88;
        g.dot(x, y, 3 + g.rng() * 3, { color: g.rng() < 0.2 ? 'brown' : 'char', alpha: 0.3 });
      }
      // the four
      const man = [0.2, 0.78], kingP = [0.36, 0.34], wom = [0.62, 0.78], queen = [0.78, 0.34];
      king(g, man[0], man[1], 0.2, { crown: false });
      king(g, kingP[0], kingP[1], 0.2, { crown: true });
      woman(g, wom[0], wom[1], 0.2, { skirt: 'red' });
      woman(g, queen[0], queen[1], 0.2, { skirt: 'red', crown: true });
      // the same red arrow, twice
      g.arrow(man[0] + 0.04, man[1] - 0.12, kingP[0] + 0.02, kingP[1] + 0.12, { color: 'red', w: 6, alpha: 0.7, head: 15 });
      g.arrow(wom[0] + 0.04, wom[1] - 0.12, queen[0] + 0.02, queen[1] + 0.12, { color: 'red', w: 6, alpha: 0.7, head: 15 });
      // and the same charcoal arrow, twice
      g.arrow(man[0] + 0.07, man[1] + 0.08, wom[0] - 0.07, wom[1] + 0.08, { color: 'char', w: 4, alpha: 0.45, head: 11, dry: 0.4 });
      g.arrow(kingP[0] + 0.07, kingP[1] + 0.08, queen[0] - 0.07, queen[1] + 0.08, { color: 'char', w: 4, alpha: 0.45, head: 11, dry: 0.4 });
    },
  },
];

// ---- new here: three glyphs of emergence, in the same hand and pigments (never the green: see the Sleeper) -----------
// (and the small signs gathered by the way in and high on the wall, from old_cave_motifs.js)

// A box blur of a w x h field, r cells each way, in place (three passes make it nearly a gaussian).
function blur(f, w, h, r, tmp) {
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += f[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { tmp[o + x] = s / (2 * r + 1); s += f[o + Math.min(w - 1, x + r + 1)] - f[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { f[y * w + x] = s / (2 * r + 1); s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
  }
}

// A lesser figure of the cave (old_cave_motifs.js), painted into a panel with its top left at (x, y) and wN of the panel
// wide, from the same seed as Grotte du Calcul's own variant of it (bakeMotif), and weathered with the panel.
function sign(g, kind, variant, x, y, wN) {
  const m = MOTIFS[kind], W = m.px, H = Math.round(W / m.aspect), k = g.ctx.canvas.width / g.W, kk = wN * g.W * k / W;
  const c = makeCanvas(Math.max(1, Math.round(W * kk)), Math.max(1, Math.round(H * kk)));
  const seed = (kind.charCodeAt(0) * 7919 + variant * 104729 + 13) >>> 0;
  m.draw(makePainter(c.getContext('2d', { willReadFrequently: true }), W, H, seed, kk), mulberry32(seed ^ 0xabcdef));
  g.ctx.save(); g.ctx.setTransform(1, 0, 0, 1, 0, 0); g.ctx.drawImage(c, g.X(x) * k, g.Y(y) * k); g.ctx.restore();
}

const EMERGENCE = [
  {
    id: 'dappled',
    title: 'The Dappled Horse',
    date: 'c. 1952', who: 'Turing, “The Chemical Basis of Morphogenesis”',
    body: 'A horse in the oldest manner, its flank covered in spots that no one painted one at a time. Two pigments were laid on together: one that calls up more of itself and spreads slowly, one that stops it and spreads fast. Where they settled their quarrel, spots; toward the haunch, stripes. The hand is the Tape-Beast’s.',
    w: 1200, aspect: 1.55, seed: 1952,
    draw(g) {
      const ar = g.W / g.H, o = { color: 'char', w: 12, alpha: 0.66 };
      // the body, as the painter's outline and as the edge of the spotting (a closed loop, the horse facing right)
      const body = [[0.7, 0.33], [0.6, 0.35], [0.47, 0.37], [0.34, 0.33], [0.24, 0.36], [0.19, 0.46], [0.2, 0.58], [0.25, 0.66], [0.36, 0.69], [0.5, 0.69], [0.62, 0.66], [0.7, 0.6], [0.74, 0.5]];
      // the spots: an activator and its inhibitor, let run on a field over the panel until they settle (two blurs of
      // one field, near and far; where the near outweighs the far the pigment holds). The bias falls from the
      // shoulder to the haunch, spots to stripes.
      const GW = 220, GH = Math.round(220 / ar), f = new Float32Array(GW * GH), a = new Float32Array(GW * GH), b = new Float32Array(GW * GH), tmp = new Float32Array(GW * GH);
      for (let i = 0; i < f.length; i++) f[i] = g.rng() * 2 - 1;
      for (let it = 0; it < 28; it++) {
        a.set(f); b.set(f); blur(a, GW, GH, 1, tmp); blur(b, GW, GH, 3, tmp);
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, bias = 0.14 * Math.min(1, Math.max(0, (x / GW - 0.32) / 0.3));
          f[i] = Math.max(-1, Math.min(1, f[i] + (a[i] - b[i] > bias ? 0.25 : -0.25))); }
      }
      const P = new Path2D(); body.forEach(([x, y], i) => (i ? P.lineTo(g.X(x), g.Y(y)) : P.moveTo(g.X(x), g.Y(y)))); P.closePath();
      const k = g.ctx.canvas.width / g.W, rr = g.W / GW;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        if (f[y * GW + x] <= 0) continue;
        const px = (x + 0.5) / GW, py = (y + 0.5) / GH;
        if (!g.ctx.isPointInPath(P, g.X(px) * k, g.Y(py) * k)) continue;
        g.dot(px, py, rr * 0.95, { color: 'char', alpha: 0.5 });
      }
      // a thin wash of yellow under it all, and the outline over
      g.wash(body, { color: 'yellow', alpha: 0.06, w: 16 });
      g.stroke([[0.74, 0.5], [0.7, 0.33], [0.6, 0.35], [0.47, 0.37], [0.34, 0.33], [0.24, 0.36], [0.19, 0.46], [0.2, 0.58]], o);      // chest, back, rump
      g.stroke([[0.25, 0.66], [0.36, 0.69], [0.5, 0.69], [0.62, 0.66], [0.7, 0.6]], o);      // belly
      // neck and the small head, low and forward, as at Pech Merle
      g.stroke([[0.68, 0.34], [0.74, 0.28], [0.8, 0.25], [0.85, 0.31], [0.88, 0.39], [0.9, 0.44]], o);
      g.stroke([[0.74, 0.5], [0.78, 0.43], [0.82, 0.44], [0.87, 0.47], [0.9, 0.44]], { ...o, w: 10 });
      g.stroke([[0.8, 0.26], [0.79, 0.2]], { ...o, w: 6 }); g.stroke([[0.82, 0.27], [0.84, 0.21]], { ...o, w: 6 });      // ears
      g.dot(0.835, 0.33, 7, { color: 'char', alpha: 0.75 });
      for (let i = 0; i < 9; i++) { const t = i / 8, x = 0.68 + t * 0.11, y = 0.34 - t * 0.08; g.stroke([[x, y], [x - 0.012, y - 0.05]], { color: 'char', w: 5, alpha: 0.45, dry: 0.4 }); }      // mane
      // the tail and the legs, short, as the old painters left them
      g.stroke([[0.21, 0.4], [0.14, 0.48], [0.12, 0.63]], { ...o, w: 9 });
      for (const [x0, y0, x1, y1] of [[0.66, 0.63], [0.6, 0.66], [0.31, 0.68], [0.24, 0.64]].map(([x, y], i) => [x, y, x + (i % 2 ? -0.015 : 0.01), y + 0.2])) g.stroke([[x0, y0], [x1, y1]], { ...o, w: 9 });
      // the painter's hands above the back, and a row of red dots before the head (the old caves did both)
      g.spray(0.3, 0.16, 0.08, { color: 'red', excludePath: handPath(g, 0.3, 0.17, 0.09, -0.3), density: 1.8, alpha: 0.52 });
      g.spray(0.47, 0.13, 0.07, { color: 'red', excludePath: handPath(g, 0.47, 0.14, 0.08, 0.2), density: 1.8, alpha: 0.5 });
      for (let i = 0; i < 6; i++) g.dot(0.94 - i * 0.004, 0.5 + i * 0.07, 8, { color: 'red', alpha: 0.62 });
    },
  },

  {
    id: 'murmuration',
    title: 'The Wheeling Herd',
    date: '1987', who: 'Reynolds, “Flocks, Herds, and Schools”',
    body: 'Some eleven hundred small birds that together make one great one. None of them is drawn following the shape. Each keeps near its neighbours, clear of them, and going their way, as the painter set out in the corner, one small group to a rule. The great bird appears nowhere in the pigment. The hunter below has lowered his spear and is still looking.',
    w: 1200, aspect: 1.45, seed: 1987,
    draw(g) {
      const ar = g.W / g.H, V = ar;      // (worked in true proportions: y / ar)
      // the great bird, seen from below as it turns: a body, a head, a fanned tail and two wings bent at the wrist
      const C = [0.5, 0.36], ax = [Math.sin(0.12), -Math.cos(0.12)], nx = [-ax[1], ax[0]];
      const along = (p, s, t) => [C[0] + ax[0] * s + nx[0] * t, C[1] + ax[1] * s + nx[1] * t];
      const wings = [[along(C, 0.02, -0.03), along(C, 0.09, -0.2), along(C, 0.05, -0.43)], [along(C, 0.02, 0.03), along(C, 0.11, 0.19), along(C, 0.12, 0.41)]];
      const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return [Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy), t]; };
      const inWing = (p, W) => { let L = 0; const ls = []; for (let i = 1; i < W.length; i++) { ls.push(Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1])); L += ls[i - 1]; }
        let run = 0; for (let i = 1; i < W.length; i++) { const [d, t] = seg(p, W[i - 1], W[i]), u = (run + t * ls[i - 1]) / L; run += ls[i - 1]; if (d < 0.07 * (1 - u * 0.8) + 0.008) return true; } return false; };
      const inBird = p => { const d = [p[0] - C[0], p[1] - C[1]], s = d[0] * ax[0] + d[1] * ax[1], t = d[0] * nx[0] + d[1] * nx[1];
        if ((s / 0.13) ** 2 + (t / 0.05) ** 2 < 1) return true;                                     // body
        if (Math.hypot(s - 0.155, t) < 0.04) return true;                                             // head
        if (s < -0.1 && s > -0.26 && Math.abs(t) < 0.025 + (-0.1 - s) * 0.45) return true;            // tail
        return inWing(p, wings[0]) || inWing(p, wings[1]); };
      // the birds: scattered over the shape, thicker in its folds; each a small open V, heading round the turn
      let n = 0;
      for (let tries = 0; n < 1100 && tries < 80000; tries++) {
        const p = [0.03 + g.rng() * 0.94, (0.03 + g.rng() * 0.8) / V];
        const stray = !inBird(p);
        if (stray && g.rng() > 0.004) continue;
        if (!stray && g.nz.fbm2(p[0] * 7, p[1] * 7, 3) < 0.12 + g.rng() * 0.35) continue;
        n++;
        const hd = Math.atan2(p[1] - C[1], p[0] - C[0]) + Math.PI / 2 + (g.rng() - 0.5) * 0.7, l = 0.0055 + g.rng() * 0.0035;
        const h = [Math.cos(hd), Math.sin(hd)], s2 = [-h[1], h[0]], y = p[1] * V;
        const pt = (u, v) => [p[0] + (h[0] * u + s2[0] * v) * l, y + (h[1] * u + s2[1] * v) * l * V];
        g.stroke([pt(-0.6, -1.1), pt(0.3, 0), pt(-0.6, 1.1)], { color: g.rng() < 0.12 ? 'rust' : 'char', w: 3.8, alpha: 0.7, taper: 0.4, wobble: 0.3, dry: 0.05 });
      }
      // the hunter below, spear lowered, looking up at what is not there
      stick(g, 0.86, 0.84, 0.14, { color: 'red', w: 7, alpha: 0.68, armL: -2.3, armR: -0.6, tilt: -0.12 });
      g.stroke([[0.82, 0.92], [0.95, 0.7]], { color: 'char', w: 5, alpha: 0.6 });
      // the three rules, small, bottom left: keep clear (two birds and a mark between), keep pace (three side by side),
      // keep close (three turned in on a dot)
      const bird = (x, y, hd, c = 'char') => { const h = [Math.cos(hd), Math.sin(hd)], s2 = [-h[1], h[0]], l = 0.016, pt = (u, v) => [x + (h[0] * u + s2[0] * v) * l, y + (h[1] * u + s2[1] * v) * l * V]; g.stroke([pt(-0.6, -1.1), pt(0.3, 0), pt(-0.6, 1.1)], { color: c, w: 5, alpha: 0.65, taper: 0.4 }); };
      bird(0.06, 0.8, -1.57); bird(0.12, 0.8, -1.57); g.line(0.09, 0.76, 0.09, 0.85, { color: 'red', w: 4, alpha: 0.6 });
      bird(0.18, 0.82, -0.9); bird(0.21, 0.78, -0.9); bird(0.24, 0.84, -0.9);
      bird(0.3, 0.76, 1.2); bird(0.36, 0.81, 3.3); bird(0.3, 0.87, -1.2); g.dot(0.315, 0.815, 6, { color: 'red', alpha: 0.7 });
    },
  },

  {
    id: 'ants',
    title: 'The Short Way',
    date: 'c. 1989', who: 'Goss, Aron, Deneubourg & Pasteels, the Argentine ant',
    body: 'A nest, a fallen beast, and two ways round the stone between them. Each ant marks the way it went. The short way is walked more often in the same time, so it is marked more, so it is walked more. No ant on this wall knows which way is shorter. The wall does.',
    w: 1500, aspect: 3.1, seed: 1989,
    draw(g) {
      const ar = g.W / g.H;
      // the nest: a mound with its dark door, left; the fallen beast, legs up, right; the stone between
      g.stroke([[0.02, 0.86], [0.05, 0.6], [0.1, 0.5], [0.15, 0.6], [0.18, 0.86]], { color: 'char', w: 10, alpha: 0.62 });
      g.wash([[0.04, 0.86], [0.06, 0.64], [0.1, 0.54], [0.14, 0.64], [0.17, 0.86]], { color: 'brown', alpha: 0.2, w: 12 });
      g.dot(0.1, 0.75, 16, { color: 'char', alpha: 0.85 });
      const bx = 0.87, by = 0.58, s = 0.17, f = (dx, dy) => [bx + dx * s, by + dy * s * ar];
      g.stroke([f(-0.5, 0.1), f(-0.2, 0.22), f(0.2, 0.22), f(0.45, 0.1), f(0.55, -0.05), f(0.68, 0.05), f(0.62, 0.17), f(0.45, 0.1)], { color: 'char', w: 9, alpha: 0.62 });
      g.stroke([f(-0.5, 0.1), f(-0.2, -0.05), f(0.2, -0.08), f(0.45, 0.1)], { color: 'char', w: 8, alpha: 0.55 });
      for (const lx of [-0.32, -0.18, 0.12, 0.26]) g.stroke([f(lx, -0.02), f(lx + 0.03, -0.32)], { color: 'char', w: 7, alpha: 0.6 });
      g.wash([f(-0.48, 0.1), f(-0.2, 0.2), f(0.2, 0.2), f(0.44, 0.1), f(0.2, -0.06), f(-0.2, -0.04)], { color: 'red', alpha: 0.16, w: 14 });
      g.wash([[0.42, 0.42], [0.5, 0.3], [0.6, 0.33], [0.63, 0.5], [0.56, 0.62], [0.45, 0.6]], { color: 'yellow', alpha: 0.28, w: 16, density: 1.5 });
      g.stroke([[0.42, 0.42], [0.5, 0.3], [0.6, 0.33], [0.63, 0.5], [0.56, 0.62], [0.45, 0.6], [0.42, 0.42]], { color: 'char', w: 9, alpha: 0.55 });
      // the two ways: the long one high over the stone, faint; the short one close under it, marked over and over in red
      const long = [[0.17, 0.62], [0.27, 0.32], [0.4, 0.12], [0.52, 0.06], [0.66, 0.1], [0.74, 0.3], [0.77, 0.58]];
      const short = [[0.17, 0.72], [0.3, 0.74], [0.42, 0.72], [0.52, 0.71], [0.62, 0.7], [0.7, 0.66], [0.77, 0.64]];
      g.stroke(long, { color: 'red', w: 4, alpha: 0.3, dry: 0.5 });
      for (let r = 0; r < 4; r++) g.stroke(short.map(([x, y]) => [x, y + (g.rng() - 0.5) * 0.02]), { color: 'red', w: 6 - r, alpha: 0.32, dry: 0.3 });
      // the ants: three daubs and six legs, head along the way they go
      const ant = (x, y, hd, sz = 1) => { const h = [Math.cos(hd), Math.sin(hd)], q = [-h[1], h[0]], l = 0.0095 * sz, P = (u, v) => [x + (h[0] * u + q[0] * v) * l, y + (h[1] * u + q[1] * v) * l * ar];
        g.dot(...P(1.1, 0), 5 * sz, { color: 'char', alpha: 0.85 }); g.dot(...P(0, 0), 4.4 * sz, { color: 'char', alpha: 0.85 }); g.dot(...P(-1.4, 0), 6.5 * sz, { color: 'char', alpha: 0.85 });
        for (const u of [-0.5, 0.1, 0.6]) for (const v of [-1, 1]) g.stroke([P(u, 0), P(u + 0.3 * (u > 0 ? 1 : -1), v * 1.5)], { color: 'char', w: 3, alpha: 0.65, taper: 0.2, wobble: 0.2 }); };
      const along = (pts, t) => { const L = []; let T = 0; for (let i = 1; i < pts.length; i++) { L.push(Math.hypot((pts[i][0] - pts[i - 1][0]) * ar, pts[i][1] - pts[i - 1][1])); T += L[i - 1]; }
        let d = t * T; for (let i = 1; i < pts.length; i++) { if (d <= L[i - 1]) { const u = d / L[i - 1], a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2((b[1] - a[1]) / ar, b[0] - a[0])]; } d -= L[i - 1]; } const e = pts[pts.length - 1]; return [e[0], e[1], 0]; };
      for (let i = 0; i < 22; i++) { const t = (i + g.rng() * 0.6) / 22, [x, y, hd] = along(short, t), back = i % 3 === 1; ant(x, y + (g.rng() - 0.5) * 0.05, hd + (back ? Math.PI : 0) + (g.rng() - 0.5) * 0.5); }
      for (const t of [0.16, 0.47, 0.81]) { const [x, y, hd] = along(long, t); ant(x, y + (g.rng() - 0.5) * 0.04, hd + (g.rng() - 0.5) * 0.4); }
      for (const [x, y] of [[0.24, 0.9], [0.35, 0.45], [0.69, 0.86]]) ant(x, y, g.rng() * 6.28);      // (and three who have their own ideas)
    },
  },
];

// The small signs: clusters of the cave's lesser figures, no plaque (Grotte du Calcul's "centuries of other painters").
const SIGNS = [
  { id: 'signs_low', w: 700, aspect: 0.8, seed: 5101,      // low by the lamp past the Tape-Beast: hands, a tally, dots
    draw(g) { sign(g, 'handSingle', 1, 0.02, 0.02, 0.62); sign(g, 'handSingle', 4, 0.4, 0.3, 0.58); sign(g, 'tallyGroup', 0, 0.05, 0.6, 0.7); sign(g, 'dotField', 2, 0.35, 0.8, 0.6); } },
  { id: 'signs_hand', w: 400, aspect: 0.9, seed: 5102,      // the fifth human hand, a step from the Signatures
    draw(g) { sign(g, 'handSingle', 0, 0.0, 0.0, 1.0); } },
  { id: 'signs_high', w: 1100, aspect: 2.4, seed: 5103,     // high over the herd and the horse: tape, cores, a serpent, and five positions of a glider
    draw(g) {
      sign(g, 'punchTape', 1, 0.0, 0.02, 0.4); sign(g, 'coreRings', 1, 0.03, 0.34, 0.28); sign(g, 'serpentSmall', 2, 0.66, 0.5, 0.33);
      // (the glider: a field of charcoal dots, and one shape in red going down and to the right, a step at a time)
      const ar = g.W / g.H, c = 0.0115, X0 = 0.36, Y0 = 0.1;
      for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) g.dot(X0 + i * c, Y0 + j * c * ar, 2.4, { color: 'char', alpha: 0.35 });
      const phases = [[[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 1], [2, 1], [1, 2], [2, 2], [1, 3]], [[2, 1], [0, 2], [2, 2], [1, 3], [2, 3]], [[1, 1], [2, 2], [3, 2], [1, 3], [2, 3]], [[2, 1], [3, 2], [1, 3], [2, 3], [3, 3]]];
      phases.forEach((cells, p) => { for (const [i, j] of cells) g.dot(X0 + (i + p * 5) * c, Y0 + (j + 1) * c * ar, 5.5, { color: 'red', alpha: 0.4 + p * 0.1 }); });      // (a generation apart, five columns apart)
    } },
];

const BY_ID = new Map([...GROTTE, ...EMERGENCE, ...SIGNS].map(p => [p.id, p]));
// What a card says: the panel's own title, date and plaque (none for the small signs)
export const PLAQUES = Object.fromEntries([...GROTTE, ...EMERGENCE].map(p => [p.id, { title: p.title, date: p.date, who: p.who, body: p.body }]));
export const ASPECT = Object.fromEntries([...BY_ID].map(([id, p]) => [id, p.aspect]));
export const AUTHORED = Object.fromEntries([...BY_ID].map(([id, p]) => [id, p.w]));
// paint one at k times its authored size: { width, height, data } (straight alpha, rows top down). The pigment is laid a
// little heavier than in Grotte du Calcul (GAIN on its weathered alpha): there it sits on pale limestone; this chamber's
// rock is a darker, warmer, busier stone, and at the grotte's weight the charcoal went into the grain.
const GAIN = 1.6;
export function bakePanel(id, k) { const { img } = bakePainting(BY_ID.get(id), k, false), d = img.data;
  for (let i = 3; i < d.length; i += 4) if (d[i]) d[i] = Math.min(255, d[i] * GAIN);
  return { width: img.width, height: img.height, data: d }; }

// k: pixel density relative to the authored size (the look does not change
// with k, only the sharpness). Returns the canvas and its weathered pixels;
// with put = false the pixels are not written back to the canvas.
function bakePainting(p, k = 1, put = true) {
  const W = p.w, H = Math.round(p.w / p.aspect);
  const canvas = makeCanvas(Math.round(W * k), Math.round(H * k));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const g = makePainter(ctx, W, H, p.seed, k);
  p.draw(g);
  const img = g.weather(p.fresh ? 0.25 : 1.0, put);
  return { canvas, img };
}
