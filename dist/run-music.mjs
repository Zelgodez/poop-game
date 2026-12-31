// Music for Butt Survivors, played live note by note. All tunes are original.
// Every stage has a calm tune (A, then B), a busier version for crowds, and its own boss theme.
// The game says what is going on (set), and the band changes over at the next bar line:
//   calm -> fight -> boss, a secret boss theme in the stage's own key, and a low-health
//   version of all of them: a drum roll leads in, then the same tune turns minor, speeds up and gets
//   a driving beat, a busy pulse and a heartbeat. Bosses also move up a tone. It winds down again
//   at a bar line once you have healed.
//
// Tunes are strings, one character per half beat: 1-7 scale notes, 8 9 the next octave,
// a-g the octave below, - holds, . rests. | is only for reading.
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11], phryg: [0, 1, 4, 5, 7, 8, 10] };
export const TUNES = {
  // A slinky walk past things you should not touch.
  menu: { bpm: 112, root: 53, scale: 'mixo', swing: .16, lead: 'clarinet', comp: 'pluck', bass: 'tuba', chords: [1, 4, 1, 5], chordsB: [4, 1, 2, 5], groove: 'shuffle',
    A: '1.3.5-6-|5.3.1---|1.3.5-7-|6-5-2---', B: '6.6.8-6-|5.3.5---|4.4.6-4-|5-6-7---', X: '1-1-3-1-|5-4-3---|1-1-3-1-|7-6-5---' },
  // Bubbling glassware and somebody tiptoeing.
  lab: { vol: 1.2, bpm: 116, root: 48, scale: 'lydian', lead: 'glass', comp: 'pluck', bass: 'tuba', chords: [1, 2, 1, 5], chordsB: [6, 2, 4, 5], groove: 'tiptoe',
    A: '1.5.4.5.|2.6.4---|1.5.4.7.|5---..1.', B: '8.7.6.5.|6-4-2---|4.5.6.7.|9---5---', X: '1-1.7-6.|5-4.5---|1-1.7-8.|7-5.2---' },
  // Lift music for people with a corner office.
  office: { bpm: 104, root: 50, scale: 'major', lead: 'vibes', comp: 'epiano', bass: 'round', chords: [1, 6, 2, 5], chordsB: [4, 3, 2, 5], groove: 'bossa',
    A: '5-.3.5.6|-.5.3---|4-.2.4.6|-.5.7---', B: '8-.7.6.5|-.7.5---|6-.5.4.3|-.2.5---', X: '1.1.3-1.|5.4-3---|1.1.3-5.|2.5-4-7-' },
  // Half time show. The band is out of breath.
  locker: { bpm: 122, root: 45, scale: 'dorian', lead: 'brass', comp: 'clav', bass: 'slap', chords: [1, 1, 4, 1], chordsB: [4, 4, 1, 5], groove: 'funk',
    A: '1.13.4.5|..5.4.3.|4.46.5.4|..3.1---', B: '8.8.7.5.|7.5.4---|8.8.7.8.|9-7-5---', X: '1-3-4-5-|4.3.1---|1-3-4-5-|7.5.8---' },
  // Oompah on a muddy field.
  porta: { bpm: 144, root: 43, scale: 'major', lead: 'brass', comp: 'organ', bass: 'tuba', chords: [1, 5, 1, 4], chordsB: [4, 1, 5, 5], groove: 'ska',
    A: '5.5.6.5.|3-1-5---|5.5.6.8.|6-5-4---', B: '6.6.8.6.|5-3-1---|2.2.4.2.|5-6-7---', X: '1.1.1.3.|4-3-1---|1.1.1.5.|7-5-2---' },
  // Greasy rockabilly.
  diner: { bpm: 152, root: 52, scale: 'mixo', swing: .2, lead: 'twang', comp: 'piano', bass: 'round', chords: [1, 1, 4, 1], chordsB: [5, 4, 1, 5], groove: 'swing',
    A: '1.3.5.6.|7.6.5.3.|4.6.8.6.|5.3.1---', B: '5-5.7.5.|4-4.6.4.|1.3.5.6.|7---5---', X: '1.1.4.3.|1.1.6.5.|1.1.4.3.|7-5-2---' },
  // The store radio, on the same tape since 1984.
  store: { vol: .8, bpm: 118, root: 48, scale: 'major', lead: 'organ', comp: 'uke', bass: 'round', chords: [1, 6, 4, 5], chordsB: [2, 5, 3, 6], groove: 'bossa',
    A: '3-.5.3.1|8-.6.5--|6-.4.6.8|7-.5.2--', B: '4.4.6-4-|5.7.9-7-|5.5.7-5-|6.8.6---', X: '1.1.5.1.|4.3.1---|1.1.6.5.|7.5.2.5.' },
  // Something is dripping, and it has rhythm.
  sewer: { vol: 0.85, bpm: 94, root: 45, scale: 'minor', lead: 'reed', comp: 'dub', bass: 'sub', chords: [1, 1, 6, 5], chordsB: [4, 1, 6, 5], groove: 'dub',
    A: '1--.3--.|2-1-g---|1--.6--.|4-3-2---', B: '8--.7--.|5-4-3---|6--.8--.|4-2-5---', X: '1.1.2.1.|3.2.1---|1.1.6.4.|3-2-g---' },
  // Surf music from a radio with sand in it.
  beach: { bpm: 136, root: 47, scale: 'major', lead: 'steel', comp: 'uke', bass: 'round', chords: [1, 4, 5, 1], chordsB: [6, 4, 1, 5], groove: 'calypso',
    A: '3.5.5.6.|5.3-1---|4.5.6.5.|3-2-1---', B: '8.8.6.8.|6.5-4---|5.5.3.5.|4-2-5---', X: '1.1.1.2.|3.2.1.g.|1.1.1.5.|4.3.2---' },
  // Surf guitar, wet towel.
  pool: { bpm: 148, root: 52, scale: 'mixo', lead: 'twang', comp: 'organ', bass: 'round', chords: [1, 7, 4, 1], chordsB: [4, 1, 7, 5], groove: 'pop',
    A: '1.1.3.5.|7.5.4.2.|4.4.6.8.|5.3.1---', B: '8.8.6.4.|5.5.3.1.|7.7.9.7.|5-6-7---', X: '1.1.1.2.|3.2.1.e.|1.1.1.4.|5.4.2---' },
  // A music box somebody left out in the snow. Three beats to the bar.
  frozen: { bpm: 126, beats: 3, root: 50, scale: 'dorian', lead: 'box', comp: 'choir', bass: 'round', chords: [1, 4, 1, 5], chordsB: [6, 3, 4, 5], groove: 'waltz',
    A: '5-3-1-|6-4---|5-3-8-|7-5---', B: '8-7-6-|7-5-3-|6-5-4-|5-----', X: '1-1-3-|5---4-|1-1-3-|5---7-' },
  // The organist has been dead for years and has only got better.
  haunted: { vol: 0.62, bpm: 138, beats: 3, root: 49, scale: 'harm', lead: 'organ', comp: 'choir', bass: 'sub', chords: [1, 5, 1, 4], chordsB: [6, 4, 5, 5], groove: 'waltz',
    A: '1-3-5-|7-5---|8-5-3-|4-----', B: '6-5-4-|6-4-1-|5-4-3-|2---7-', X: '1.1.3.|5.5.7.|8.8.7.|5-----' },
  // Too much sugar.
  candy: { bpm: 160, root: 55, scale: 'major', lead: 'chip', comp: 'chiparp', bass: 'round', chords: [1, 5, 6, 4], chordsB: [4, 5, 3, 6], groove: 'pop',
    A: '3.3.5.8.|7.5.5---|6.6.8.6.|5.3.4---', B: '8.9.8.6.|7.5-7---|5.6.7.5.|6---8---', X: '1.1.3.1.|5.4.3.2.|1.1.3.5.|9.7.5---' },
  // Small hours at the hot table. The band is paid in chips.
  craps: { bpm: 140, root: 46, scale: 'dorian', swing: .2, lead: 'brass', comp: 'piano', bass: 'round', chords: [1, 4, 1, 5], chordsB: [4, 1, 2, 5], groove: 'swing',
    A: '1.3.5-7.|6.4.1---|5.5.3.1.|2-4-5---', B: '8.8.6.4.|5.7.5.3.|4.6.4.2.|5-7-9---', X: '1.1.3.1.|4.3.1---|1.1.5.3.|7.6.5---' },
  // A marble hall with carpet in it: a horn section, a harp, and somebody winning two aisles away.
  commodus: { bpm: 126, root: 48, scale: 'mixo', swing: .12, lead: 'brass', comp: 'pluck', bass: 'round', chords: [1, 7, 4, 1], chordsB: [6, 4, 7, 5], groove: 'funk',
    A: '1.3.5.8.|7.5.4---|4.6.8.6.|5.3.1---', B: '8.9.8.6.|7-4---5.|7.8.9.7.|5---5.7.', X: '1.1.5.1.|7.5.7.8.|1.1.5.8.|9.7.5---' },
  // Slow lights, very far from the nearest plumber.
  space: { vol: 0.82, bpm: 108, root: 50, scale: 'lydian', lead: 'theremin', comp: 'arp', bass: 'sub', chords: [1, 2, 6, 5], chordsB: [4, 1, 2, 3], groove: 'float',
    A: '5---8---|7--64---|5---9---|9--7----', B: '3-4-6---|2-3-5---|6-7-9---|5---7---', X: '1.1.1.4.|3.2.1---|1.1.1.7.|7.5.2---' },
  // Forty tabs open and one of them is playing music.
  web: { bpm: 132, root: 45, scale: 'minor', lead: 'chip', comp: 'arp', bass: 'sub', chords: [1, 6, 3, 7], chordsB: [4, 1, 6, 5], groove: 'pop',
    A: '1.1.5.3.|1.3.6-1.|5.5.7.5.|4.2.7---', B: '8.6.4.6.|5.3.1.3.|6.8.a.8.|7-5-2---', X: '1.1.3.1.|5.3.1---|6.8.6.3.|7.5.2.5.' },
  // Exactly what it sounds like.
  hell: { vol: 0.85, bpm: 146, root: 40, scale: 'phryg', lead: 'fuzz', comp: 'chug', bass: 'fuzzbass', chords: [1, 1, 2, 1], chordsB: [4, 1, 2, 5], groove: 'metal',
    A: '1.1.2.3.|2.1.e---|1.1.4.3.|2---1---', B: '8.7.5.4.|3.2.3---|5.4.3.2.|7---5---', X: '1.112.11|4.3.2.1.|1.112.11|5-4-3-2-' },
};
/** The same theme for every secret boss, moved into the key of the stage it hides in. */
// The 30:00 monsters share one: slow, low and far too sure of itself.
const MONSTER = { scale: 'harm', chords: [1, 1, 4, 5], lead: 'brass', groove: 'boss', bass: 'fuzzbass', comp: 'organ', X: '1-1-5---|6-5-3---|4-4-8---|7-6-7-5-', X3: '1-1-5-|6-5-3-|4-4-8-|7-6-5-' };
const SECRET = { scale: 'harm', chords: [1, 6, 4, 5], lead: 'theremin', groove: 'boss', bass: 'fuzzbass', comp: 'choir', X: '1---5--4|3-2-1---|6---8--7|5-4-7---', X3: '1---5-|3-1---|6---8-|7-5---' };
const GROOVES = { // k kick, s snare, h hat, c clap, w wood, t tom. One character per quarter beat, for a bar of four.
  shuffle: { k: 'x.......x.......', s: '....o.......o...', h: 'o...o..oo...o..o' }, tiptoe: { k: 'x.......x.......', w: '..x...x...x..xx.', h: '....o.......o...' },
  bossa: { k: 'x.....x.x.....x.', w: 'x..x..x...x..x..', h: 'o.o.o.o.o.o.o.o.' }, funk: { k: 'x..x..x...x..x..', s: '....x..o....x..o', h: 'o.ooo.o.o.ooo.oo' },
  ska: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' }, swing: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x..xx..xx..xx..x' },
  dub: { k: 'x.......x.......', s: '........x.......', h: '..o...o...o...oo', w: '......x.......x.' }, calypso: { k: 'x...x...x...x...', w: 'x..x..x.x..x.x..', h: '..o...o...o...o.' },
  waltz: { k: 'x...........', h: '....o...o...', w: '' }, pop: { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' },
  float: { k: 'x...............', h: '....o.......o...', w: '..........o.....' }, metal: { k: 'x.xx..x.x.xx..x.', s: '....x.......x...', h: 'x...x...x...x...' },
  // Layers added on top when things get busy.
  fight: { k: 'x...x...x...x...', s: '....x.......x..o', h: 'x.o.x.o.x.o.x.oo', t: '............o.oo' }, boss: { k: 'x.x...x.x.x...x.', s: '....x.......x...', h: 'x.o.x.o.x.o.x.o.', t: '......o.......oo' },
  fight3: { k: 'x...x...x...', s: '....x...x...', h: 'x.o.x.o.x.o.' }, boss3: { k: 'x.x.x.x.x.x.', s: '....x.....x.', h: 'x.o.x.o.x.o.', t: '........o.oo' },
  low: { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x.oo', h: 'xoxoxoxoxoxoxoxo' }, low3: { k: 'x.x.x.x.x.x.', s: '....x...x.oo', h: 'xoxoxoxoxoxo' },
};
const NOTE = m => 440 * 2 ** ((m - 69) / 12);
const degree = ch => ch >= '1' && ch <= '9' ? +ch : ch >= 'a' && ch <= 'g' ? ch.charCodeAt(0) - 103 : null;
export const bars = tune => tune.split('|');

/** Who plays the tune when a boss is around, by the boss's voice. */
export const LEADS = { engine: 'fuzz', metal: 'steel', glass: 'glass', buzz: 'reed', beast: 'tuba', choir: 'choir', chip: 'chip', whistle: 'vibes', bass: 'fuzz', wet: 'clarinet', squeak: 'clarinet', drum: 'brass', brass: 'brass', wind: 'reed', bell: 'box', ghost: 'theremin', theremin: 'theremin' }, TURNS = [[1, 1, 6, 5], [1, 6, 4, 5], [1, 4, 1, 5], [1, 3, 6, 5], [1, 2, 1, 5]];
/** The same boss always turns up with the same instrument, key and chords. */
export const starOf = (id, voice, n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0)) => ({ lead: LEADS[voice] || 'brass', shift: [0, 2, -2, 3, 5, -1][n % 6], chords: TURNS[n % TURNS.length], turn: n % 4 });
/** The instruments in use for a section, for anybody who wants to name them. */
export function lineup(id, sec, hot, boss) {
  const T = TUNES[id], own = { secret: SECRET, monster: MONSTER }[sec], heavy = own || sec === 'boss', K = own || T;
  return { lead: own ? own.lead : heavy ? boss?.lead || (['chip', 'fuzz'].includes(T.lead) ? T.lead : 'brass') : T.lead, comp: K.comp === 'organ' && T.beats === 3 ? 'choir' : K.comp, bass: heavy && T.bass === 'tuba' ? 'fuzzbass' : K.bass };
}
export class Music {
  constructor(sound) { this.sound = sound; this.on = true; this.id = null; this.want = 'calm'; this.now = 'calm'; this.danger = this.hot = this.rolling = false; this.heat = 0; this.soft = 0; this.level = .42; this.timer = null; this.bar = this.step = 0; this.parts = null; this.force = false; this.log = null; }
  /** The setting, unless the Audio Dump has the player open. */
  get live() { return this.on || this.force; }
  /** What the band is doing now, and whether a change is waiting. */
  get waiting() { return this.id && this.live ? this.want !== this.now || this.late ? 'bar' : this.danger !== this.hot ? this.danger ? 'roll' : 'bar' : '' : ''; }
  /** For pictures of the music: what sounded, and when. */
  mark(k, t, v = 1) { if (this.log && this.log.push({ k, t, v }) > 240) this.log.shift(); }
  has(k) { return !this.parts || this.parts[k] !== false; }
  /** Start a stage's tune, or 'menu'. Playing the same one again changes nothing. */
  play(id, section = 'calm', low = false) { if (this.id === id) return; this.id = id; this.want = this.now = section; this.danger = this.hot = low; this.rolling = false; this.heat = low ? 1 : 0; this.bar = this.step = 0; this.next = 0; this.clear(); this.timer ??= setInterval(() => this.tick(), 50); }
  stop() { clearInterval(this.timer); this.timer = null; this.id = null; this.clear(); }
  set(section, danger) { this.want = section; this.danger = danger; }
  /** Each boss leads the band in its own way: its instrument, its key and its chords. Null for nobody in particular. */
  star(b) { this.boss = b; this.late = false; }
  /** The same, from the next bar on. */
  guest(b) { if ((b?.id || '') === (this.boss?.id || '') && !this.late) return; this.soon = b; this.late = true; }
  /** 0 normal, 1 muffled behind a menu, 2 out of the way of an alarm. */
  hush(n) { if (n !== this.soft) { this.soft = n; this.mix(); } }
  toggle(on) { this.on = on; this.mix(); if (!on) this.clear(); else this.next = 0; }
  clear() { if (!this.bus) return; const old = this.bus, c = this.ctx; this.bus = null; try { old.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => old.disconnect(), 500); } catch {} }
  rig(c) {
    this.ctx = c; const t = c.currentTime; this.bus = c.createGain(); this.bus.gain.setValueAtTime(0, t); this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 9000; this.tone.connect(this.bus); this.bus.connect(this.sound.song || this.sound.master);
    // A short echo gives everything a tiled room to live in.
    const d = c.createDelay(1), f = c.createGain(), w = c.createGain(), lp = c.createBiquadFilter(); d.delayTime.value = .23; f.gain.value = .3; w.gain.value = .2; lp.type = 'lowpass'; lp.frequency.value = 2400; this.echo = w; w.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(this.tone);
    this.crash = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = this.crash.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; this.mix();
  }
  mix() { if (!this.bus) return; const t = this.ctx.currentTime, v = this.live ? this.level * (TUNES[this.id]?.vol || 1) * [1, .55, .22][this.soft] * (this.now === 'monster' ? .88 : 1) : 0; this.bus.gain.cancelScheduledValues(t); this.bus.gain.setTargetAtTime(v, t, .18); this.tone.frequency.setTargetAtTime(this.soft === 1 ? 800 : 9000, t, .25); }
  tick() {
    const c = this.sound.ctx; if (!c || !this.id || !this.live || c.state !== 'running' || document.hidden) return;
    if (!this.bus || this.ctx !== c) this.rig(c);
    if (this.next < c.currentTime - .15) this.next = c.currentTime + .06;
    while (this.next < c.currentTime + .22) this.schedule();
  }
  /** Plan one quarter beat. */
  schedule() {
    const T = TUNES[this.id], len = (T.beats || 4) * 4, s = this.step, t = this.next;
    if (s === 0 && this.late) { this.boss = this.soon; this.late = false; }
    if (s % 4 === 0) this.mark('beat', t, s / 4); if (s === 0 && this.want !== this.now) { const was = this.now; this.now = this.want; this.bar = 0; if (this.bus) this.mix(); if (this.now !== 'calm' || was !== 'fight') this.hit(t, this.now === 'calm' ? .1 : .28); }
    // Low health: one beat of drum roll, then straight in. Leaving waits for the bar line.
    if (this.danger && !this.hot) { if (s % 4 === 0) { if (this.rolling) { this.hot = true; this.rolling = false; this.hit(t, .3); } else this.rolling = true; } }
    else { this.rolling = false; if (!this.danger && this.hot && s === 0) this.hot = false; }
    this.heat += ((this.hot ? 1 : 0) - this.heat) * (this.hot ? .2 : .06); // the tempo leans in and eases off
    const beast = this.now === 'monster', heavy = beast || this.now === 'boss' || this.now === 'secret', bpm = (beast ? 138 : T.bpm) * (heavy ? 1.1 : this.now === 'fight' ? 1.04 : 1) * (1 + .2 * this.heat) * (heavy && this.boss ? 1 + .04 * (this.boss.phase - 1) : 1), q = 15 / Math.min(172 + 22 * this.heat, bpm);
    this.compose(T, t, s, q, len); this.next += q * (T.swing && !heavy && !this.hot ? (s % 4 < 2 ? 1 + T.swing : 1 - T.swing) : 1); if (++this.step >= len) { this.step = 0; this.bar++; }
  }
  compose(T, t, s, q, len) {
    const now = this.now, hot = this.hot, beast = now === 'monster', secret = beast || now === 'secret', own = beast ? MONSTER : SECRET, heavy = secret || now === 'boss', fight = now === 'fight', K = secret ? own : T, scale = SCALES[hot && !heavy ? (['major', 'lydian', 'mixo'].includes(K.scale) ? 'minor' : K.scale) : heavy && !secret ? (['major', 'lydian', 'mixo'].includes(T.scale) ? 'harm' : T.scale) : K.scale], three = T.beats === 3, busy = fight || hot, lift = hot && heavy ? 2 : 0;
    const phrase = heavy ? 'X' : Math.floor(this.bar / 4) % 4 === 2 || (fight && Math.floor(this.bar / 4) % 2) ? 'B' : 'A', tune = bars(secret ? (three ? own.X3 : own.X) : T[phrase]), chords = secret ? own.chords : heavy ? this.boss?.chords || [1, 1, 6, 5] : phrase === 'B' ? T.chordsB : T.chords, chord = chords[this.bar % 4];
    const pitch = (d, up = 0) => { const n = d - 1, o = Math.floor(n / 7); return NOTE(T.root + lift + (heavy && !beast && this.boss ? this.boss.shift : 0) + 12 * (o + up) + scale[(n % 7 + 7) % 7]); };
    // The tune. The first time round a boss theme, only the bass and drums play the odd bars.
    const line = tune[(this.bar + (heavy && !beast && this.boss ? this.boss.turn : 0)) % 4], i = s / 2;
    if (s % 2 === 0 && this.has('lead')) { const d = degree(line[i] || '.'); if (d !== null) { let n = 1; while (line[i + n] === '-') n++; const rest = !heavy && Math.floor(this.bar / 4) % 4 === 3 && !busy; if (!rest) { this.mark('lead', t, .55 + d * .05); const lead = heavy ? (secret ? own.lead : this.boss ? this.boss.lead : T.lead === 'chip' || T.lead === 'fuzz' ? T.lead : 'brass') : T.lead, up = T.root < 46 ? 2 : 1; this.voice(lead, t, pitch(d, up), n * q * 2, .17); if (heavy || busy) this.voice(lead, t, pitch(d - 2, up), n * q * 2, .07); if (hot) this.voice('chip', t, pitch(d, up + (up > 1 ? 0 : 1)), n * q * 1.6, .06); } } }
    if (beast && s === 0 && this.has('comp')) for (const f of [1, 3, 5]) this.voice('choir', t, pitch(chord + f - 1, 1), len * q * .98, .036); // a choir behind everything
    if (beast && s % 8 === 0 && this.has('drums')) this.thump(t, .4);
    // Chords.
    const comp = K.comp, triad = [0, 2, 4].map(k => pitch(chord + k, 1)), chime = (kind, ...a) => { this.mark('comp', t, kind === 'choir' ? 1 : .8); this.voice(kind, t, ...a); };
    if (!this.has('comp')); else if (comp === 'choir' || comp === 'organ' && three) { if (s === 0) for (const f of triad) chime('choir', f, len * q * .98, .045); }
    else if (comp === 'arp' || comp === 'chiparp') { if (s % (busy || heavy ? 1 : 2) === 0) chime(comp === 'arp' ? 'pluck' : 'chip', triad[(s / (busy || heavy ? 1 : 2)) % 3] * (s % 8 > 3 ? 2 : 1), q * 1.4, .045); }
    else if (comp === 'chug') { if ('x.xxx.x.x.xxx.xx'[s % 16] === 'x') for (const f of [triad[0] / 2, triad[2] / 2]) chime('fuzz', f, q * .8, .05); }
    else if (three ? s === 4 || s === 8 : { ska: s % 4 === 2, dub: s % 8 === 4, clav: [2, 3, 6, 10, 14].includes(s), uke: [2, 5, 8, 10, 13].includes(s), epiano: [0, 6, 10].includes(s), piano: s % 4 === 2 }[comp] ?? s % 8 === 4) for (const f of triad) chime(comp, f, comp === 'epiano' ? q * 4 : q * 1.6, .05);
    // Bass.
    const walk = heavy || hot ? (three ? 'r.r.o.r.5.o.' : 'r.r.o.r.r.r.5.o.') : fight ? (three ? 'r...5.r.o.5.' : 'r.r.5...r.o.5.r.') : three ? 'r...........' : { tuba: 'r.......5.......', slap: 'r..o..r...5..o..', round: 'r.....r.5.....5.', sub: 'r.........r.5...', fuzzbass: 'r.rr..r.r.rr..o.' }[T.bass], b = walk[s];
    if (b && b !== '.' && this.has('bass')) this.mark('bass', t, b === 'r' ? .85 : 1); if (b && b !== '.' && this.has('bass')) this.voice(heavy && T.bass === 'tuba' ? 'fuzzbass' : K.bass, t, pitch(chord, 0) * { r: 1, 5: 1.5, o: 2 }[b], q * (heavy || busy ? 1.8 : T.bass === 'sub' ? 5 : 3), .2);
    // Drums, with a roll into every new phrase.
    const fill = this.bar % 4 === 3 && s >= len - 4 && (heavy || busy || this.bar % 8 === 7) || this.want !== this.now && s >= len - 4 || this.rolling;
    if (this.has('drums')) { this.drum(heavy ? GROOVES[three ? 'boss3' : 'boss'] : GROOVES[T.groove], t, s, 1); if (hot) this.drum(GROOVES[three ? 'low3' : 'low'], t, s, .8); else if (fight) this.drum(GROOVES[three ? 'fight3' : 'fight'], t, s, .7); if (fill) this.beat('t', t, .55 + s % 4 * .12, 150 - s % 4 * 22); }
    if (hot) { // A heartbeat, and a restless pulse on every step.
      const u = s % 8; if ((u === 0 || u === 2) && this.has('drums')) this.thump(t, (u ? .5 : .75) * (beast ? .5 : 1)); if (!this.has('comp')); else if (s % 2) this.voice('chip', t, triad[(s >> 1) % 3] * 2, q * .9, .045); else if (s % 4 === 0) this.voice('chip', t, pitch(chord, 2), q * 1.2, .05); }
  }
  drum(g, t, s, k) { for (const d in g) { const x = g[d][s]; if (x && x !== '.') { if (d !== 'h') this.mark('drums', t, x === 'x' ? 1 : .6); this.beat(d, t, (x === 'x' ? 1 : .5) * k); } } }
  env(t, len, level, attack = .008, hold = .5) { const g = this.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(level, t + attack); g.gain.setTargetAtTime(level * hold, t + attack, len * .3); g.gain.setTargetAtTime(.0001, t + len * .85, Math.max(.02, len * .08)); return g; }
  osc(type, f, t, end, to, detune = 0) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(to); o.start(t); o.stop(end); return o; }
  voice(kind, t, f, len, level) {
    const c = this.ctx, out = this.tone; let g, last; const end = l => t + l + .25, wire = (cut, q = 1) => { const p = c.createBiquadFilter(); p.type = 'lowpass'; p.frequency.setValueAtTime(cut, t); p.Q.value = q; p.connect(g); return p; };
    const short = { pluck: .32, glass: .7, vibes: .9, box: 1.1, steel: .5, uke: .2, piano: .3, clav: .12, ska: .1, organ: len, epiano: .7, dub: .12 }[kind]; if (short && kind !== 'organ') len = Math.max(Math.min(len, short), .1);
    if (['pluck', 'uke', 'clav', 'dub', 'piano'].includes(kind)) { g = this.env(t, len, level * 1.5, .004, .12); const p = wire(kind === 'dub' ? 1200 : Math.min(7000, f * 7), kind === 'clav' ? 6 : 1); p.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.6), t + len); last = this.osc(kind === 'pluck' ? 'triangle' : kind === 'clav' ? 'square' : 'sawtooth', f, t, end(len), p); if (kind === 'dub' || kind === 'pluck') g.connect(this.echo); }
    else if (['glass', 'vibes', 'box', 'epiano', 'steel'].includes(kind)) { const [r, k] = { glass: [2.76, .35], vibes: [4, .18], box: [3.01, .4], epiano: [2, .25], steel: [2.01, .5] }[kind]; g = this.env(t, len, level * 1.2, .004, .3); const h = c.createGain(); h.gain.setValueAtTime(k, t); h.gain.exponentialRampToValueAtTime(.001, t + len * .6); h.connect(g); last = this.osc('sine', f, t, end(len), g); this.osc('sine', f * r, t, end(len), h); if (kind !== 'epiano') g.connect(this.echo); }
    else if (kind === 'organ' || kind === 'choir') { g = this.env(t, len, level, kind === 'choir' ? .12 : .012, .9); if (kind === 'organ') { last = this.osc('square', f, t, end(len), wire(1900)); this.osc('sine', f * 2, t, end(len), g); } else { last = this.osc('triangle', f, t, end(len), g, -6); this.osc('triangle', f, t, end(len), g, 7); } }
    else if (['brass', 'fuzz', 'fuzzbass', 'twang', 'reed', 'clarinet'].includes(kind)) { const soft = kind === 'clarinet' || kind === 'reed'; g = this.env(t, len, level * (kind === 'fuzzbass' ? 1.1 : soft ? 1.05 : .8), soft ? .025 : .012, .75); const p = wire(kind === 'fuzzbass' ? 900 : kind === 'clarinet' ? f * 4 : f * 2, kind === 'twang' ? 5 : 1.5); if (!soft) p.frequency.linearRampToValueAtTime(kind === 'fuzzbass' ? 420 : Math.min(6000, f * 6), t + .05); last = this.osc(soft ? 'square' : 'sawtooth', f, t, end(len), p); if (kind === 'brass' || kind === 'fuzz') this.osc('sawtooth', f, t, end(len), p, 12); if (soft || kind === 'twang') this.vibrato(last, t, len, 9); if (kind !== 'fuzzbass') g.connect(this.echo); }
    else if (kind === 'theremin') { g = this.env(t, Math.max(len, .2), level * 1.1, .06, .9); last = this.osc('sine', f * .97, t, end(len), g); last.frequency.exponentialRampToValueAtTime(f, t + .09); this.vibrato(last, t, len, 26); g.connect(this.echo); }
    else if (kind === 'chip' || kind === 'chiparp' || kind === 'alarm') { g = this.env(t, len, level * .75, .003, .55); last = this.osc('square', f, t, end(len), g); }
    // The tuba is not entirely a tuba.
    else if (kind === 'tuba') { g = this.env(t, len, level * .95, .02, .6); const p = wire(520, 3), fl = c.createGain(); fl.gain.value = .75; fl.connect(p); last = this.osc('sawtooth', f, t, end(len), fl); last.frequency.exponentialRampToValueAtTime(f * .985, t + len); const l = this.osc('triangle', 27, t, end(len), (() => { const m = c.createGain(); m.gain.value = .3; m.connect(fl.gain); return m; })()); void l; }
    else { g = this.env(t, len, level * 1.15, .01, kind === 'slap' ? .3 : .65); last = this.osc('triangle', f, t, end(len), g); if (kind !== 'round') this.osc(kind === 'slap' ? 'square' : 'sine', f * 2, t, end(len), (() => { const h = c.createGain(); h.gain.value = kind === 'slap' ? .18 : .35; h.connect(g); return h; })()); }
    g.connect(out); last.onended = () => g.disconnect();
  }
  vibrato(o, t, len, depth) { if (len < .25) return; const l = this.ctx.createOscillator(), g = this.ctx.createGain(); l.frequency.value = 5.6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + .25); l.connect(g); g.connect(o.detune); l.start(t); l.stop(t + len + .2); }
  thump(t, level) { const g = this.env(t, .16, level * .55, .004, .1); this.osc('sine', 120, t, t + .3, g).frequency.exponentialRampToValueAtTime(48, t + .12); this.osc('triangle', 190, t, t + .2, g).frequency.exponentialRampToValueAtTime(70, t + .1); g.connect(this.bus); }
  puff(t, len, level, type, f, q = 1) { const c = this.ctx, n = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.crash; p.type = type; p.frequency.value = f; p.Q.value = q; g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(p); p.connect(g); g.connect(this.tone); n.start(t, Math.random() * .5, len + .02); n.onended = () => g.disconnect(); }
  hit(t, level) { if (!this.has('drums')) return; this.puff(t, 1.1, level, 'highpass', 3500); this.beat('k', t, 1); }
  beat(d, t, k, f = 130) {
    if (d === 'k') { const g = this.env(t, .13, .34 * k, .003, .1); this.osc('sine', 150, t, t + .25, g).frequency.exponentialRampToValueAtTime(46, t + .1); g.connect(this.tone); }
    if (d === 't') { const g = this.env(t, .15, .26 * k, .003, .1); this.osc('sine', f * 1.5, t, t + .3, g).frequency.exponentialRampToValueAtTime(f * .7, t + .15); g.connect(this.tone); }
    if (d === 's') { this.puff(t, .13, .17 * k, 'bandpass', 1900, .7); const g = this.env(t, .07, .12 * k, .002, .1); this.osc('triangle', 210, t, t + .15, g); g.connect(this.tone); }
    if (d === 'c') { this.puff(t, .02, .16 * k, 'bandpass', 1500, 1.5); this.puff(t + .018, .12, .18 * k, 'bandpass', 1500, 1.2); }
    if (d === 'h') this.puff(t, .045, .07 * k, 'highpass', 7000);
    if (d === 'w') { const g = this.env(t, .05, .1 * k, .002, .1); this.osc('sine', 980, t, t + .12, g).frequency.exponentialRampToValueAtTime(760, t + .04); g.connect(this.tone); }
  }
  /** Short closing phrases: 'win' after a boss, 'over' when the run ends. */
  jingle(kind) { if (!this.on || !this.bus || !this.sound.ctx) return; const t = this.ctx.currentTime + .03, r = (TUNES[this.id] || TUNES.menu).root + (kind === 'win' ? 24 : 12), list = kind === 'win' ? [[0, 0, .14], [.14, 4, .14], [.28, 7, .14], [.42, 12, .3], [.74, 9, .14], [.88, 12, .7]] : [[0, 7, .3], [.32, 6, .3], [.64, 5, .3], [.96, 4, 1.1]]; for (const [at, n, l] of list) { this.voice('brass', t + at, NOTE(r + n), l, .2); this.voice('brass', t + at, NOTE(r + n - (kind === 'win' ? 5 : 12)), l, .1); } if (kind === 'over') this.voice('tuba', t + 1.9, NOTE(r - 12), .5, .3); }
}
