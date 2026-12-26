// Three original tunes, played live by the browser: one for the village, one for the streets, a jig for the inn.
const hz = n => { const [, l, a, o] = n.match(/([A-G])(#?)(\d)/); return 440 * 2 ** (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[l] + (a ? 1 : 0) + 12 * (+o - 4) - 9) / 12); };
const bars = s => s.split('|').map(b => b.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n, +d]; }));
export const TUNES = {
  street: { beat: 60 / 92, len: 3, pluck: [0, 1, 1.5, 2], drum: [0, 2],
    tune: bars('D5:2 F5:1|E5:1.5 D5:.5 C5:1|A4:2 C5:1|D5:3|F5:1 G5:1 A5:1|G5:1.5 E5:.5 C5:1|D5:1 B4:1 C5:1|A4:3|A5:2 G5:1|F5:1 E5:1 G5:1|E5:2 C5:1|D5:1 E5:1 F5:1|G5:1.5 F5:.5 D5:1|C5:1 E5:1 B4:1|C5:1 A4:1 C5:1|D5:3'),
    chords: 'Dm C Am Dm F C G Am F C Am Dm G C Am Dm'.split(' ') },
  village: { beat: 60 / 104, len: 4, pluck: [0, 1, 2, 3], drum: [0, 2],
    tune: bars('E5:1 G5:.5 A5:.5 G5:2|D5:1 C5:.5 E5:.5 A4:2|C5:1.5 D5:.5 F5:1 A5:1|G5:3 E5:1|E5:1 A5:.5 G5:.5 C5:2|F5:1 D5:1 C5:.5 A4:.5 F4:1|G4:1 C5:1 D5:.5 F5:.5 B4:1|C5:4|A5:1.5 F5:.5 C5:2|G5:1.5 D5:.5 E5:2|F5:1 C5:.5 D5:.5 A4:1 C5:1|D5:3 G4:1|E5:.5 D5:.5 G5:1 A5:2|F5:.5 E5:.5 C5:1 D5:2|G4:.5 B4:.5 F5:1 D5:1 E5:1|C5:4'),
    chords: 'C Am F C C F G C F C F G Am F G C'.split(' ') },
  inn: { beat: 60 / 330, len: 6, pluck: [0, 2, 3, 5], drum: [0, 2, 3, 5],
    tune: bars('G4:1 B4:1 D5:1 C5:2 A4:1|B4:1 D5:1 G5:1 F5:2 D5:1|E5:1 C5:1 E5:1 D5:1 B4:1 G4:1|A4:2 C5:1 F4:3|G4:1 B4:1 D5:1 C5:2 A4:1|B4:1 D5:1 G5:1 F5:2 D5:1|E5:1 C5:1 E5:1 D5:1 B4:1 G4:1|A4:1 F4:1 A4:1 G4:3|D5:1 G5:1 F5:1 D5:2 B4:1|C5:1 E5:1 C5:1 A4:3|F5:1 A5:1 G5:1 E5:1 C5:1 D5:1|B4:1 A4:1 F4:1 G4:3'),
    chords: 'G G C F G G C G G Am F G'.split(' ') },
};
const CHORD = { Dm: ['D3', 'A3', 'D4', 'F4'], C: ['C3', 'G3', 'C4', 'E4'], Am: ['A2', 'E3', 'A3', 'C4'], F: ['F2', 'C3', 'A3', 'C4'], G: ['G2', 'D3', 'G3', 'B3'] };

export function band(ctx) {
  const out = ctx.createGain(), press = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain(), strings = {};
  out.gain.value = .5; wet.gain.value = .28; out.connect(press); out.connect(room); room.connect(wet); wet.connect(press); press.connect(ctx.destination);
  const R = ctx.sampleRate, ir = ctx.createBuffer(2, R * 1.6, R);
  for (const c of [0, 1]) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } room.buffer = ir;
  // a plucked string: a burst of noise going round a loop that dulls it
  const string = n => strings[n] ??= (() => {
    const f = hz(n), size = Math.round(R / f - .5), b = ctx.createBuffer(1, R * 1.8, R), d = b.getChannelData(0); let low = 0;
    for (let i = 0; i < size; i++) d[i] = low = low * .45 + (Math.random() * 2 - 1) * .55;
    for (let i = size; i < d.length; i++) d[i] = (d[i - size] + d[Math.max(0, i - size - 1)]) * .4985;
    for (let i = 0; i < 2000; i++) d[d.length - 1 - i] *= i / 2000;
    return b;
  })();
  const pluck = (bus, n, t, v) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = string(n); g.gain.value = v; s.connect(g).connect(bus); s.start(t); };
  const pipe = (bus, n, t, d, v) => {
    const g = ctx.createGain(), wob = ctx.createOscillator(), dep = ctx.createGain(); wob.frequency.value = 5.2; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(hz(n) * .006, t + Math.min(.5, d)); wob.connect(dep);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .035); g.gain.setValueAtTime(v * .85, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d * .98); g.connect(bus);
    for (const [k, a, type] of [[1, 1, 'triangle'], [2, .16, 'sine']]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = type; o.frequency.value = hz(n) * k; q.gain.value = a; dep.connect(o.frequency); o.connect(q).connect(g); o.start(t); o.stop(t + d); }
    wob.start(t); wob.stop(t + d);
  };
  const drum = (bus, t, v) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(62, t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(bus); o.start(t); o.stop(t + .25); };
  // each time round uses a different mix of players, so it does not wear out
  function bar(name, i, t, bus) {
    const T = TUNES[name], n = T.tune.length, k = i % n, pass = Math.floor(i / n) % 4, ch = CHORD[T.chords[k]], jig = name === 'inn'; let at = 0;
    for (const [note, d] of T.tune[k]) { const w = t + at * T.beat; if (pass % 2 === 0) pluck(bus, note, w, .5); if (pass > 0) pipe(bus, note, w, d * T.beat, .13); at += d; }
    T.pluck.forEach((b, j) => pluck(bus, ch[j % ch.length], t + b * T.beat, j ? .2 : .36));
    if (jig || pass > 1) T.drum.forEach((b, j) => drum(bus, t + b * T.beat, (j % 2 ? .1 : .24)));
    return t + T.len * T.beat;
  }
  return { out, bar };
}

let ctx, b, on = false, name = 'street', bus, next = 0, count = 0;
function fresh() { if (bus) { const old = bus; old.gain.setTargetAtTime(0, ctx.currentTime, .25); setTimeout(() => old.disconnect(), 1800); } bus = ctx.createGain(); bus.connect(b.out); next = ctx.currentTime + .15; count = 0; }
function tick() { if (!on || ctx.state !== 'running') return; if (next < ctx.currentTime) next = ctx.currentTime + .1; while (next < ctx.currentTime + .5) next = b.bar(name, count++, next, bus); }
export function play(v) {
  on = v; if (!v) { ctx?.suspend(); return; }
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); b = band(ctx); fresh(); setInterval(tick, 120); document.addEventListener('visibilitychange', () => { if (on) document.hidden ? ctx.suspend() : ctx.resume(); }); }
  ctx.resume().catch(() => {});
}
export function setTune(n) { if (n === name) return; name = n; if (ctx) fresh(); }
