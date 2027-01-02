// The room's sounds: almost nothing. Birds outside the windows by day (very faint), the knock of wood on wood as a
// thing is set down, and the bells. Everything is made here with Web Audio except the birds; the context is made and
// every loop started inside the visitor's own press (start(), from the "Come in" button and any key), as Safari asks.
//
//   const S = makeSound();  S.start()   S.toggleMute()
//   S.knock(size, hard)            wood set down on wood (size 0..1: a 1 cm cube to a 10 cm one)
//   S.bell(freq, { gain, pan })    -> { damp() }   a struck bell: a few inharmonic partials, a long ring
//   S.chime(notes)                 the three notes of something finished (not used for praise: for the bells' scale)

// birds: false leaves the birds out, for a room without windows
export function makeSound({ birds: sing = true } = {}) {
  let ac = null, master = null, muted = false, birds = null, started = false;
  const Q = new URLSearchParams(location.search);
  function start() {
    if (started) { if (ac?.state === 'suspended') ac.resume(); return; }
    started = true;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ac.destination);
      if (sing && Q.get('birds') !== '0') {
        const ogg = new Audio().canPlayType('audio/ogg; codecs=vorbis');
        birds = new Audio(`../site/assets/audio/birds_garden.${ogg ? 'ogg' : 'mp3'}`); birds.loop = true; birds.volume = 0; birds.play().catch(() => {});
      }
    } catch (e) { console.warn('sound', e); }
  }
  // wood on wood: a short filtered click with a low body
  function knock(size = 0.5, hard = 0.5) {
    if (!ac || muted) return;
    const t = ac.currentTime, len = 0.05 + 0.07 * size, buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2600 - 1700 * size; bp.Q.value = 3.5;
    g.gain.value = 0.18 * (0.4 + hard * 0.8); src.connect(bp); bp.connect(g); g.connect(master); src.start(t);
    const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(420 - 250 * size, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    og.gain.setValueAtTime(0.09 * hard, t); og.gain.exponentialRampToValueAtTime(0.0005, t + 0.1); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.12);
  }
  // A Montessori bell: a small mushroom-shaped bell of bell metal on a stem, struck with a little wooden hammer. Its
  // partials, after a handbell's (the hum an octave down is faint, the fundamental strong, then 2.0, 2.76, 4.07,
  // 5.43 above), each dying away at its own rate; the higher go first. The damper lays felt on the rim: everything
  // stops within a tenth of a second.
  const PARTS = [[0.5, 0.05, 4.5], [1, 1, 5.5], [2.0, 0.32, 3.0], [2.76, 0.22, 1.8], [4.07, 0.12, 1.0], [5.43, 0.06, 0.6]];
  function bell(freq, o = {}) {
    if (!ac || muted) return { damp() {} };
    const t = ac.currentTime, out = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    out.gain.value = (o.gain ?? 0.5) * 0.45;
    if (pan) { pan.pan.value = o.pan ?? 0; out.connect(pan); pan.connect(master); } else out.connect(master);
    const oscs = [];
    for (const [k, a, life] of PARTS) {
      const os = ac.createOscillator(), g = ac.createGain();
      os.type = 'sine'; os.frequency.value = freq * k * (1 + (Math.random() - 0.5) * 0.0006);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0003, t + life * (o.ring ?? 1));
      os.connect(g); g.connect(out); os.start(t); os.stop(t + life * (o.ring ?? 1) + 0.05); oscs.push(g);
    }
    // the strike: a short bright tick of the hammer
    const tick = ac.createBufferSource(), tb = ac.createBuffer(1, 400, ac.sampleRate), td = tb.getChannelData(0);
    for (let i = 0; i < td.length; i++) td[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / td.length, 4);
    const hp = ac.createBiquadFilter(), tg = ac.createGain(); hp.type = 'highpass'; hp.frequency.value = 3000; tg.gain.value = 0.08;
    tick.buffer = tb; tick.connect(hp); hp.connect(tg); tg.connect(out); tick.start(t);
    return { damp() { const n = ac.currentTime; out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n); out.gain.exponentialRampToValueAtTime(0.0005, n + 0.09); } };
  }
  return {
    start, knock, bell,
    get ready() { return !!ac; },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.9; if (birds) birds.muted = muted; return muted; },
    update(dt, { light = 1 } = {}) {
      if (birds && !birds.paused) { const want = muted ? 0 : 0.05 * Math.max(0, Math.min(1, (light - 0.4) / 0.4)); birds.volume += (want - birds.volume) * Math.min(1, dt * 0.5); }
    },
  };
}
