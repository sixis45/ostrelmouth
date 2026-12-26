// Hasarock: the plan of the city, its geometry, and the grid people walk on.
// x runs east, z runs south, 1 unit = 1 metre.
import * as THREE from 'three';
import { buildVillage, fitManor, vacant, LANES, LAND_RECT, MANOR, POND } from './village.js';
import { BANK, ARMS, WARES, HOLD, inHold, fitBank, fitArms, fitWares, buildHold } from './rooms.js';

/* ---------- helpers ---------- */
let seed = 7411;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), v = smooth(0, 1, z - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

/* ---------- the plan ---------- */
export const riverX = z => -18 + 9 * Math.sin(z / 28);
export const HILL = { x: 64, z: -44, top: 12 };
export const SQUARE = { x: 22, z: 14, r: 18 };
const QUAY = 74, SEA = -1.5;
const WALL = [[-78, 82], [-78, -25], [-58, -62], [-32, -78], [-10, -78], [40, -84], [84, -80], [104, -45], [100, -5], [78, 30], [78, 82]];
const GATES = [{ x: 24, z: -82, ry: 0.12 }, { x: -78, z: 10, ry: Math.PI / 2 }, { x: 89, z: 12.5, ry: Math.PI / 2 - 0.56 }];
const BRIDGES = [{ z: 12, w: 7, rise: 1.7 }, { z: -47, w: 6, rise: 1.7 }, { z: 40, w: 5, rise: 1.5 }, { z: 67, w: 8, rise: 1.2 }, { z: -146, w: 4, rise: 1 }];
const ROADS = [
  { w: 6, p: [[-190, 26], [-110, 10], [-78, 10], [-45, 12], [-4, 12], [22, 14]] },
  { w: 6, p: [[22, 14], [55, 10], [89, 12.5], [125, 34], [190, 40]] },
  { w: 6, p: [[44, -270], [30, -192], [22, -150], [24, -118], [24, -82], [20, -50], [22, 14]] },
  { w: 6, p: [[22, 14], [24, 45], [26, 68]] },
  { w: 9, p: [[-73, 68], [74, 68]] },
  { w: 5, p: [[21, -28], [36, -29], [48, -38], [64, -44]] },
  { w: 5, p: [[-45, 12], [-47, -20], [-44, -47], [20, -47]] },
  { w: 5, p: [[-45, 12], [-48, 40], [-46, 67]] },
  { w: 5, p: [[55, 10], [57, 40], [54, 67]] },
  { w: 4, p: [[-48, 40], [24, 40], [57, 40]] },
  { w: 4, p: [[22, -8], [44, -4], [55, 10]] },
  ...LANES,
];
export const PLACES = [
  { id: 'village', name: 'Mallowreed', x: 16, z: -146, h: 13, far: 88, to: [23, -136], say: 'A farming village on the river. New arrivals start here.' },
  { id: 'thorn', name: 'The Thornwood', x: -108, z: -146, h: 10, far: 74, to: [-81, -146], say: 'Dangerous. Bramblehogs first, thieves deeper in, and something old at the back.' },
  { id: 'manor', name: 'Reed Manor', x: 60, z: -158, h: 17, to: [57, -158], say: 'Perrin the cook could use some help in the kitchen.' },
  { id: 'bell', name: 'Tidebell Tower', x: 22, z: 14, h: 37, to: [22, 23], say: 'The clock in the market square shows the hour you set.' },
  { id: 'bank', name: 'Hasarock Bank', x: 4, z: 30, h: 15, to: [7, 30], say: 'Coins and goods kept here are safe, whatever happens to you.' },
  { id: 'arms', name: 'The Arms Hall', x: 36, z: 53, h: 15, to: [34, 53], say: 'Dorrit sells blades and shields. Ulf sells coats that stop them.' },
  { id: 'wares', name: 'Bolt and Bottle', x: 8, z: 53, h: 15, to: [10, 53], say: 'Clothes on one side, charms and draughts on the other.' },
  { id: 'hold', name: 'Threehorn Hold', x: 64, z: -44, h: 48, to: [59.5, -42.5], say: 'Three towers around one courtyard. The keep door is open to visitors.' },
  { id: 'abbey', name: 'Lantern Abbey', x: -61, z: -47, h: 31, to: [-46, -44], say: 'Twin spires and a round window on the west bank.' },
  { id: 'guild', name: "Weavers' Hall", x: 1, z: -8, h: 19, to: [6, 1], say: 'The cloth traders meet under the long blue roof.' },
  { id: 'dome', name: 'The Star House', x: 41, z: -14, h: 17, to: [38, -5], say: 'A copper dome with a slot cut for the telescope.' },
  { id: 'mill', name: 'Gull Mill', x: -64, z: -8, h: 20, to: [-56, -8], say: 'Grinds flour whenever the sea wind blows.' },
  { id: 'glass', name: 'Glass Garden', x: -64, z: 32, h: 9, to: [-55, 30], say: 'Warm-country plants kept alive under glass.' },
  { id: 'forge', name: 'Ember Yard', x: -36, z: 25, h: 9, to: [-39, 19], say: 'The forge stays lit all night.' },
  { id: 'inn', name: 'The Gilded Eel', x: 46, z: 26, h: 14, to: [45, 26], say: 'The door is open. Eel pie, a warm hearth and a lute player.' },
  { id: 'light', name: 'Longmole Light', x: 60, z: 112, h: 31, to: [60, 103], say: 'Walk the mole to the lighthouse at its end.' },
];
export const spots = [];            // open places on the roads where townsfolk stroll to
export const villageSpots = [];
export const lamps = [];            // lamp heads, for glow at night
export const flames = [];
const canopy = [];                  // [x, z, radius, top] of trees, so the camera can rise over them
const solids = [];                  // things you cannot walk through
const keepClear = [
  [22, 14, 18], [64, -44, 24], [-63, -47, 18], [1, -8, 12], [41, -14, 8], [-64, -8, 10], [-65, 32, 13], [-36, 25, 8], [46, 26, 10.5], [BANK.x, BANK.z, 10.5], [ARMS.x, ARMS.z, 10.5], [WARES.x, WARES.z, 10.5],
  [24, -82, 9], [-78, 10, 9], [89, 12.5, 9],
];

const segDist = (x, z, [ax, az], [bx, bz]) => {
  const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
const lineDist = (x, z, p) => { let d = 1e9; for (let i = 1; i < p.length; i++) d = Math.min(d, segDist(x, z, p[i - 1], p[i])); return d; };
const roadEdge = (x, z) => { let d = Math.hypot(x - SQUARE.x, z - SQUARE.z) - SQUARE.r; for (const r of ROADS) d = Math.min(d, lineDist(x, z, r.p) - r.w / 2); return d; };
const inCity = (x, z) => {
  let c = false;
  for (let i = 0, j = WALL.length - 1; i < WALL.length; j = i++) {
    const [a, b] = WALL[i], [e, f] = WALL[j];
    if ((b > z) !== (f > z) && x < (e - a) * (z - b) / (f - b) + a) c = !c;
  }
  return c;
};
const wallDist = (x, z) => lineDist(x, z, WALL);

export function land(x, z) {
  const river = Math.abs(x - riverX(z));
  if (river < 6.4) return -4;
  if (Math.abs(x) < 77.5 && z > QUAY + .3) return -4.5;
  const pond = Math.hypot(x - POND.x, z - POND.z); if (pond < 10) return -3 * (1 - smooth(6, 10, pond));
  let h = HILL.top * (1 - smooth(19, 43, Math.hypot(x - HILL.x, z - HILL.z)));
  const out = Math.max(Math.abs(x) - 105, -z - 90, 0);
  if (out > 0) {
    const flat = smooth(9, 45, river) * smooth(4, 26, roadEdge(x, z));
    h += flat * (smooth(0, 60, out) * 7 * noise(x / 32, z / 32) + smooth(40, 330, out) * 62 * noise(x / 75 + 9, z / 75)) * smooth(60, 5, z) * smooth(2, 42, Math.hypot(Math.max(LAND_RECT[0] - x, 0, x - LAND_RECT[1]), Math.max(LAND_RECT[2] - z, 0, z - LAND_RECT[3])));
  }
  if (Math.abs(x) >= 77.5) h = h * smooth(78, 50, z) - 5 * smooth(64, 96, z);
  return h;
}
// Raised surfaces to walk on above water
// buildings you can walk into, both 11 m deep and 15 m wide with the door facing west, or east where face is 1
export const ROOMS = [{ x: 46, z: 26 }, MANOR, BANK, ARMS, WARES];
export const roomAt = (x, z) => inHold(x, z) ? ROOMS.length : ROOMS.findIndex(r => Math.abs(x - r.x) < 5.4 && Math.abs(z - r.z) < 7.4);
const decks = [
  ...ROOMS.map(r => ({ x0: r.x - 5.7, x1: r.x + 5.7, z0: r.z - 7.7, z1: r.z + 7.7, y: () => .14 })),
  { x0: HOLD.x0, x1: HOLD.x1, z0: HOLD.z0, z1: HOLD.z1, y: () => .14 },
  { x0: -7, x1: -1, z0: -130, z1: -126, y: () => .12 },
  ...BRIDGES.map(b => { const cx = riverX(b.z); return { x0: cx - 11, x1: cx + 11, z0: b.z - b.w / 2, z1: b.z + b.w / 2, y: x => .15 + b.rise * (1 - ((x - cx) / 11) ** 2) }; }),
  { x0: 57.2, x1: 62.8, z0: 73, z1: 118, y: () => .15 },
  { x0: 53, x1: 67, z0: 105, z1: 119, y: () => .15 },
  { x0: 8, x1: 12, z0: 73, z1: 98, y: () => .1 },
  { x0: -46, x1: -42, z0: 73, z1: 94, y: () => .1 },
];
export function ground(x, z) {
  for (const d of decks) if (x >= d.x0 && x <= d.x1 && z >= d.z0 && z <= d.z1) return Math.max(d.y(x), land(x, z));
  return Math.abs(x) < 77.5 && z > QUAY - 1.2 && z < QUAY + 1.6 ? .15 : land(x, z);
}

/* ---------- mesh builder: flat faces, one colour each ---------- */
const C = new THREE.Color();
// earthy: pull every colour part way to a warm grey
const muted = (c, k = .22) => { const l = c.r * .3 + c.g * .59 + c.b * .11; c.r += (l * 1.08 - c.r) * k; c.g += (l - c.g) * k; c.b += (l * .84 - c.b) * k; };
export class Mesher {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.at(0, 0, 0, 0); }
  at(x, y, z, ry = 0) { this.o = [x, y, z]; this.c = Math.cos(ry); this.s = Math.sin(ry); this.ry = ry; return this; }
  // faces turn themselves to point away from `mid`, so winding never matters
  tri(a, b, c, col, mid, shade = 1) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const l = Math.hypot(...n); if (l < 1e-6) return;
    const g = (a[0] + b[0] + c[0]) / 3 - mid[0], h = (a[1] + b[1] + c[1]) / 3 - mid[1], i = (a[2] + b[2] + c[2]) / 3 - mid[2];
    const k = n[0] * g + n[1] * h + n[2] * i < 0 ? -1 : 1;
    n = n.map(v => v * k / l);
    C.set(col); muted(C);
    for (const p of k > 0 ? [a, b, c] : [a, c, b]) {
      this.pos.push(this.o[0] + p[0] * this.c + p[2] * this.s, this.o[1] + p[1], this.o[2] - p[0] * this.s + p[2] * this.c);
      this.nor.push(n[0] * this.c + n[2] * this.s, n[1], -n[0] * this.s + n[2] * this.c);
      this.col.push(C.r * shade, C.g * shade, C.b * shade);
    }
  }
  quad(a, b, c, d, col, mid) { const s = .94 + rnd() * .12; this.tri(a, b, c, col, mid, s); this.tri(a, c, d, col, mid, s); }
  // box standing on y, optionally narrower at the top
  box(x, y, z, w, h, d, col, top = 1) {
    const a = w / 2, b = d / 2, m = [x, y + h / 2, z];
    const p = [[-a, -b], [a, -b], [a, b], [-a, b]], lo = p.map(q => [x + q[0], y, z + q[1]]), hi = p.map(q => [x + q[0] * top, y + h, z + q[1] * top]);
    for (let i = 0; i < 4; i++) this.quad(lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], col, m);
    this.quad(...hi, col, m); this.quad(...lo, col, m);
    return this;
  }
  cyl(x, y, z, r0, r1, h, n, col, turn = 0) {
    const m = [x, y + h * .4, z], q = (r, yy, i) => { const t = (i / n) * Math.PI * 2 + turn; return [x + Math.sin(t) * r, yy, z + Math.cos(t) * r]; };
    for (let i = 0; i < n; i++) {
      this.quad(q(r0, y, i), q(r0, y, i + 1), q(r1, y + h, i + 1), q(r1, y + h, i), col, m);
      if (r1 > .01) this.tri([x, y + h, z], q(r1, y + h, i), q(r1, y + h, i + 1), col, m);
    }
    return this;
  }
  // gable roof, ridge along x
  roof(x, y, z, w, h, d, col, end, over = .5) {
    const a = w / 2, b = d / 2 + over, A = a + over, drop = over * h / (d / 2), m = [x, y + h * .3, z];
    const L = [x - A, y + h, z], R = [x + A, y + h, z];
    for (const s of [-1, 1]) {
      this.quad(L, R, [x + A, y - drop, z + s * b], [x - A, y - drop, z + s * b], col, m);
      this.quad([x - A, y + h - .28, z], [x + A, y + h - .28, z], [x + A, y - drop - .28, z + s * b], [x - A, y - drop - .28, z + s * b], '#4b3a34', [x, y + h * 4, z]);
      this.quad([x - A, y - drop, z + s * b], [x + A, y - drop, z + s * b], [x + A, y - drop - .28, z + s * b], [x - A, y - drop - .28, z + s * b], '#4b3a34', m);
      this.tri([x + s * a, y, z - d / 2], [x + s * a, y, z + d / 2], [x + s * a, y + h, z], end, m);
      for (const t of [-1, 1]) this.quad([x + s * A, y + h, z], [x + s * A, y - drop, z + t * b], [x + s * A, y - drop - .28, z + t * b], [x + s * A, y + h - .28, z], '#4b3a34', m);
    }
    return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry(), f = a => new THREE.Float32BufferAttribute(a, 3);
    g.setAttribute('position', f(this.pos)); g.setAttribute('normal', f(this.nor)); g.setAttribute('color', f(this.col));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
}
const solid = (m, x, z, w, d, h) => solids.push({ x: m.o[0] + x * m.c + z * m.s, z: m.o[2] - x * m.s + z * m.c, w, d, ry: m.ry, top: m.o[1] + h });

/* ---------- colours ---------- */
const STONE = '#c9b48f', STONE2 = '#a99676', DARK = '#6d6257', WOOD = '#5b4032', PLANK = '#9a7450', COPPER = '#4fa08a', RED = '#b4564a';
const PLASTER = ['#f0dfb8', '#e9c98f', '#e3a988', '#d9dcc8', '#b9cfd0', '#efd9cf', '#e6bd6e'];
const SLATE = ['#3f6f82', '#35586f', '#5d4a6e', '#4a7f86', '#6e4258', '#46637f'];
const LEAF = ['#4f8a3c', '#639a3f', '#3f7a45', '#7aa444'];

/* ---------- build ---------- */
export function buildCity() {
  const M = new Mesher(), G = new Mesher(), group = new THREE.Group(), moving = {};

  const win = (x, y, z, w = .8, h = 1.1, side = false) => {
    M.box(x, y - .1, z, side ? .14 : w + .24, h + .2, side ? w + .24 : .14, WOOD);
    G.box(x, y, z, side ? .22 : w, h, side ? w : .22, '#ffd58a');
  };
  function house(x, z, ry, w, d, floors, o = {}) {
    const y = ground(x + Math.sin(ry) * d / 2, z + Math.cos(ry) * d / 2);
    M.at(x, y, z, ry); G.at(x, y, z, ry);
    const wall = o.wall || pick(PLASTER), tile = o.roof || pick(SLATE), up = o.up ?? .45, H = 3 + (floors - 1) * 2.7;
    M.box(0, -5, 0, w, 8, d, rnd() < .6 ? STONE : wall);
    M.box(0, 0, 0, w + .25, .5, d + .25, STONE2);
    const W = w + up * 2, D = d + up * 2;
    if (floors > 1) {
      M.box(0, 3, 0, W, H - 3, D, wall); M.box(0, 2.85, 0, W + .16, .28, D + .16, WOOD);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(sx * W / 2, 3, sz * D / 2, .3, H - 3, .3, WOOD);
      for (let f = 1; f < floors; f++) {
        const fy = 3 + (f - 1) * 2.7, n = Math.max(2, Math.floor(W / 2.3));
        M.box(0, fy + 2.55, 0, W + .12, .2, D + .12, WOOD);
        for (let i = 0; i < n; i++) { const wx = (i + .5) * W / n - W / 2; win(wx, fy + .8, D / 2); win(wx, fy + .8, -D / 2); if (i) M.box(wx - W / n / 2, fy, D / 2, .18, 2.6, .12, WOOD); }
        win(W / 2, fy + .8, 0, .8, 1.1, true); win(-W / 2, fy + .8, 0, .8, 1.1, true);
      }
    }
    const rw = floors > 1 ? W : w, rd = floors > 1 ? D : d, side = o.side ?? (rnd() < .35 && Math.abs(w - d) < 3);
    const rh = (side ? rw : rd) * (.5 + rnd() * .14);
    if (side) { M.at(x, y, z, ry + Math.PI / 2); M.roof(0, H, 0, rd, rh, rw, tile, wall); M.at(x, y, z, ry); win(0, H + .5, rd / 2, .7, .9); }
    else M.roof(0, H, 0, rw, rh, rd, tile, wall);
    M.box(w * .28, H, -d * .16, .9, rh + .9, .9, STONE2); M.box(w * .28, H + rh + .9, -d * .16, 1.15, .22, 1.15, DARK);
    const dx = o.door ?? (rnd() < .5 ? -w * .22 : w * .22);
    M.box(dx, 0, d / 2, 1.5, 2.45, .24, WOOD); M.box(dx, 0, d / 2 + .05, 1.15, 2.2, .24, o.doorCol || pick([RED, '#3f6f82', '#6d8a4a', '#8a5a34'])); M.box(dx, 0, d / 2 + .5, 1.7, .18, .9, STONE2);
    win(-dx, 1, d / 2, 1.3, 1.1); if (rnd() < .5) M.box(-dx, .65, d / 2 + .25, 1.6, .28, .4, WOOD).box(-dx, .9, d / 2 + .25, 1.4, .22, .3, pick(['#e8615a', '#f3c04d', '#d886b5']));
    solid(M, 0, 0, w + .3, d + .3, H + rh * .6);
  }
  const cren = (r, y, n) => { for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; M.box(Math.sin(t) * r, y, Math.cos(t) * r, .9, .9, .9, STONE); } };
  function roundTower(x, z, r, h, cap, y = ground(x, z), col = STONE) {
    M.at(x, y, z); G.at(x, y, z);
    M.cyl(0, -6, 0, r * 1.12, r, h + 6, 12, col).cyl(0, h - .4, 0, r, r + .6, .8, 12, STONE2).cyl(0, h + .4, 0, r + .6, r + .6, .5, 12, STONE);
    if (cap) M.cyl(0, h + .9, 0, r + .8, 0, cap, 12, COPPER).cyl(0, h + cap + .5, 0, .08, .08, 2, 5, DARK).box(.75, h + cap + 1.7, 0, 1.4, .8, .06, RED);
    else cren(r + .2, h + .9, 8);
    for (let yy = 4; yy < h - 1; yy += 5) for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + yy, q = r * (1.12 - .12 * (yy + 6) / (h + 6)); G.cyl(Math.sin(t) * (q - .12), yy, Math.cos(t) * (q - .12), .28, .28, 1.5, 6, '#ffd58a'); }
    solid(M, 0, 0, r * 2, r * 2, h);
  }
  function tree(x, z, big = 1) {
    const y = land(x, z), c = pick(LEAF), s = (.8 + rnd() * .5) * big;
    M.at(x, y, z, rnd() * 6);
    if (rnd() < .3) { M.cyl(0, 0, 0, .25 * s, .2 * s, 1.6 * s, 5, WOOD); for (let i = 0; i < 3; i++) M.cyl(0, (1.2 + i * 1.5) * s, 0, (2 - i * .5) * s, .1, 2.4 * s, 7, '#38704a'); }
    else { M.cyl(0, 0, 0, .32 * s, .22 * s, 2.4 * s, 5, WOOD); M.cyl(0, 1.9 * s, 0, 1 * s, 2 * s, 1.1 * s, 7, c).cyl(0, 3 * s, 0, 2 * s, 1.5 * s, 1.2 * s, 7, c).cyl(0, 4.2 * s, 0, 1.5 * s, .3 * s, 1 * s, 7, c); }
  }

  /* terrain */
  {
    const line = [0]; let st = 1.25;
    while (line[line.length - 1] < 560) { const v = line[line.length - 1]; if (v > 124) st *= 1.16; line.push(v + st); }
    const north = [0]; st = 1.25; while (north[north.length - 1] < 560) { const v = north[north.length - 1]; if (v > 198) st *= 1.2; north.push(v + st); }
    const ax = [...line.slice(1).reverse().map(v => -v), ...line], az = [...north.slice(1).reverse().map(v => -v), ...line], n = ax.length, nz = az.length, pos = [], col = [], idx = [];
    const paint = (c, k) => C.lerp(new THREE.Color(c), k);
    for (const z of az) for (const x of ax) {
      const y = land(x, z), e = roadEdge(x, z), town = inCity(x, z), nn = noise(x / 9, z / 9), far = Math.abs(x) > 135 || Math.abs(z) > 135;
      C.set('#7fa650'); paint('#5f8f45', nn);
      if (town) paint('#a89a6a', .35 + .25 * nn);
      else if (!far && z > -60 && z < 50 && Math.abs(x) > 108) { const f = Math.floor((x + 500) / 17) * 7 + Math.floor((z + 500) / 21) * 3; paint(['#d9b95c', '#8aa84a', '#a57c4c', '#c9c266'][f % 4], .75); }
      if (Math.hypot(x - 23, z + 143) < 10) paint('#b99a6c', .85);
      if (x > -72 && x < -57 && z > -139 && z < -117) paint('#c9a95a', .7);
      if (y > 14) paint('#8c8577', smooth(16, 42, y) * .8);
      if (Math.abs(x) > 77 && z > 52) paint('#e6d3a0', smooth(54, 68, z));
      if (y < SEA) C.set(y < -3 ? '#6e8a73' : '#c5b88a');
      else if (e < .9) paint(town ? '#b5a88f' : '#b99a6c', (e < 0 ? 1 : .55));
      if (Math.hypot(x - SQUARE.x, z - SQUARE.z) < SQUARE.r) paint('#cbb792', 1);
      if (town && Math.hypot(x - HILL.x, z - HILL.z) < 20) paint('#b5a88f', .9);
      muted(C, .3); const j = .93 + hash(x, z) * .14;
      pos.push(x, y, z); col.push(C.r * j, C.g * j, C.b * j);
    }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.receiveShadow = true; group.add(m);
  }

  /* river banks, quay, bridges, mole and piers */
  for (let z = -240; z < QUAY; z += 4) for (const s of [-1, 1]) {
    const a = riverX(z), b = riverX(z + 4), t = Math.atan2(b - a, 4);
    M.at((a + b) / 2 + s * 6.7, 0, z + 2, t).box(0, -5, 0, 2.3, 5.14, 4.3, z % 8 ? STONE2 : STONE);
  }
  M.at(0, 0, 0);
  for (let x = -77; x < 77; x += 5.5) if (Math.abs(x + 2.75 - riverX(QUAY)) > 8) { M.box(x + 2.75, -6, QUAY + .2, 5.5, 6.15, 2.7, STONE2); M.box(x + 1, .1, QUAY + 1, .4, .8, .4, DARK); }
  for (const b of BRIDGES) {
    const cx = riverX(b.z), y = x => .15 + b.rise * (1 - ((x - cx) / 11) ** 2);
    for (let i = 0; i < 22; i += 1) {
      const x = cx - 11 + i + .5, yy = Math.min(y(x - .5), y(x + .5)), th = Math.abs(i - 10.5) < 4 ? .7 : 5;
      M.box(x, yy - th, b.z, 1.02, th, b.w, i % 2 ? STONE : '#bda883');
      for (const s of [-1, 1]) M.box(x, yy, b.z + s * (b.w / 2 + .1), 1.02, .95, .5, STONE2);
    }
    for (const s of [-1, 1]) solids.push({ x: cx, z: b.z + s * (b.w / 2 + .1), w: 22, d: .5, ry: 0, top: 1 });
  }
  for (let z = 76; z < 110; z += 3) M.box(60, -6, z, 5.8, 6.12, 3.05, z % 2 ? STONE : STONE2);
  M.cyl(60, -6, 112, 8.6, 7.6, 6.13, 14, STONE2);
  for (const [px, end] of [[10, 98], [-44, 94]]) for (let z = 75.5; z < end; z++) { M.box(px, -.15, z, 4, .25, .92, z % 2 ? PLANK : '#8b6846'); if (z % 4 < 1) for (const s of [-1, 1]) M.cyl(px + s * 1.9, -5, z, .2, .2, 6, 6, WOOD); }

  /* city wall */
  for (let i = 1; i < WALL.length; i++) {
    const [ax, az] = WALL[i - 1], [bx, bz] = WALL[i], len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 4), ry = Math.atan2(-(bz - az), bx - ax);
    for (let k = 0; k < n; k++) {
      const t = (k + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      if (GATES.some(g => Math.hypot(g.x - x, g.z - z) < 6)) continue;
      const over = Math.abs(x - riverX(z)) < 7.5, y = over ? 0 : Math.max(-1, land(x, z)), l = len / n;
      M.at(x, y, z, ry);
      M.box(0, over ? 2.4 : -6, 0, l + .05, over ? 5.6 : 14, 2.4, k % 2 ? STONE : '#c2ad88').box(0, 7.6, 0, l + .05, .5, 3, STONE2);
      for (const s of [-1, 1]) M.box(s * l / 4, 8.1, 1.2, l / 4, 1, .5, STONE).box(s * l / 4, 8.1, -1.2, l / 4, 1, .5, STONE);
      if (over) for (const s of [-1, 0, 1]) M.box(s * 1.2, -2, 0, .2, 4.6, .2, DARK);
      solid(M, 0, 0, l + .1, 2.6, 8);
    }
  }
  WALL.forEach(([x, z], i) => roundTower(x, z, 3.4, 12, i % 2 ? 6 : 0, Math.max(-1, land(x, z))));
  for (const g of GATES) {
    const c = Math.cos(g.ry), s = Math.sin(g.ry);
    for (const k of [-1, 1]) roundTower(g.x + c * 5.6 * k, g.z - s * 5.6 * k, 2.7, 13, 6);
    M.at(g.x, land(g.x, g.z), g.z, g.ry).box(0, 5, 0, 8, 5, 4, STONE).box(0, 4.6, 0, 6.6, .5, 4.3, STONE2);
    for (const k of [-1, 1]) { M.box(k * 2.9, 0, 0, 1, 5, 4, STONE2); for (let q = -1; q < 2; q++) M.box(q * 2.6, 10, k * 1.7, 1.3, 1, .5, STONE); M.box(0, 5.8, k * 2.05, 1.7, 3, .1, '#2f7f86'); M.box(0, 7, k * 2.1, .9, .9, .1, '#f2d27a'); }
  }

  /* Tidebell Tower */
  {
    const { x, z } = SQUARE; M.at(x, 0, z); G.at(x, 0, z);
    M.cyl(0, -1, 0, 7, 7, 1.35, 8, STONE2).box(0, 0, 0, 7.4, 6, 7.4, STONE, .95).box(0, 6, 0, 6.6, 13, 6.6, '#e3a988').box(0, 11.8, 0, 7.1, .5, 7.1, STONE2).box(0, 19, 0, 8, .7, 8, STONE2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) M.box(a * 3.2, 6, b * 3.2, .8, 13, .8, STONE).box(a * 2.9, 19.7, b * 2.9, 1, 4.5, 1, STONE).cyl(a * 3.5, 24.8, b * 3.5, .7, 0, 2.6, 6, COPPER);
    M.box(0, 24.2, 0, 7.8, .7, 7.8, STONE2).cyl(0, 24.9, 0, 5.2, 1.5, 4, 4, COPPER, Math.PI / 4).cyl(0, 28.9, 0, 1.5, 0, 6.5, 4, COPPER, Math.PI / 4).cyl(0, 20.8, 0, 1.4, .7, 1.9, 10, '#c99a3d');
    moving.hands = [];
    for (let i = 0; i < 4; i++) {
      const ry = i * Math.PI / 2; M.at(x, 0, z, ry); G.at(x, 0, z, ry);
      M.box(0, 13, 3.35, 4.9, 4.9, .3, COPPER); G.box(0, 13.3, 3.5, 4.3, 4.3, .12, '#fff1cf');
      for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; M.box(Math.sin(t) * 1.8, 15.33 + Math.cos(t) * 1.8, 3.6, .22, .22, .1, WOOD); }
      win(0, 8, 3.3, 1, 2); M.box(0, .3, 3.65, 2, 3, .2, WOOD);
      for (const [len, w] of [[1.25, .26], [1.75, .17]]) {
        const geo = new THREE.BoxGeometry(w, len, .08); geo.translate(0, len / 2, 0);
        const h = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#33262a' })), p = new THREE.Group();
        p.add(h); h.position.set(0, 15.45, 3.68); p.position.set(x, 0, z); p.rotation.y = ry; group.add(p); moving.hands.push({ h, hour: len < 1.5 });
      }
    }
    M.at(x, 0, z); solid(M, 0, 0, 8, 8, 24);
    const goods = ['#e8615a', '#f3c04d', '#7aa444', '#d98a3d', '#8d6fb0', '#e6e0cf'];
    for (let i = 0; i < 12; i++) {
      const t = i / 12 * Math.PI * 2 + .26; if (i % 3 === 2) continue;
      const sx = x + Math.sin(t) * 13, sz = z + Math.cos(t) * 13, tint = pick(['#e8615a', '#2f8f96', '#f3b23f', '#7a5a9a']);
      M.at(sx, 0, sz, t + Math.PI);
      for (const a of [-1, 1]) for (const b of [-1, 1]) M.box(a * 1.7, 0, b * .9, .14, b > 0 ? 2.3 : 2.9, .14, WOOD);
      M.box(0, 0, 0, 3.4, 1, 1.7, PLANK);
      for (let k = 0; k < 6; k++) { const a = -1.95 + k * .65; M.quad([a, 2.95, -1.2], [a + .65, 2.95, -1.2], [a + .65, 2.2, 1.35], [a, 2.2, 1.35], k % 2 ? '#f6ecd4' : tint, [0, 0, 0]); M.quad([a, 2.9, -1.2], [a + .65, 2.9, -1.2], [a + .65, 2.15, 1.35], [a, 2.15, 1.35], k % 2 ? '#cfc4aa' : tint, [0, 9, 0]); }
      for (let k = 0; k < 8; k++) M.cyl(-1.35 + (k % 4) * .9, 1, k < 4 ? -.35 : .35, .3, .2, .3, 6, goods[(k + i) % 6]);
      solid(M, 0, 0, 3.6, 1.9, 2.4);
    }
  }

  /* Threehorn Hold */
  {
    const { x, z } = HILL, y = HILL.top, tw = [0, 1, 2].map(i => { const t = -Math.PI / 2 + Math.PI + i * Math.PI * 2 / 3; return [x + Math.sin(t) * 16, z + Math.cos(t) * 16]; });
    tw.forEach(([a, b], i) => roundTower(a, b, 4.4, [27, 22, 19][i], 11, y, '#c08a74'));
    for (let i = 0; i < 3; i++) {
      const [ax, az] = tw[i], [bx, bz] = tw[(i + 1) % 3], len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(-(bz - az), bx - ax), n = 8;
      for (let k = 0; k < n; k++) {
        const t = (k + .5) / n, gate = i === 1 && (k === 3 || k === 4); M.at(ax + (bx - ax) * t, y, az + (bz - az) * t, ry);
        M.box(0, gate ? 5 : -6, 0, len / n + .05, gate ? 5 : 16, 2.4, k % 2 ? '#c08a74' : '#b88370').box(0, 9.7, 0, len / n + .05, .5, 3, STONE2);
        for (const s of [-1, 1]) M.box(len / n / 4, 10.2, s * 1.2, len / n / 2, 1, .5, '#c08a74');
        if (!gate) solid(M, 0, 0, len / n + .1, 2.6, 10); else M.box(0, 5.5, i ? 1.3 : -1.3, 1.5, 3.6, .1, '#2f7f86').box(0, 5.5, -1.3, 1.5, 3.6, .1, '#2f7f86');
      }
    }
    M.at(x + 3, y, z, Math.PI / 6); G.at(x + 3, y, z, Math.PI / 6);
    M.cyl(0, -2, 0, 5.2, 4.8, 26, 6, '#d2a088').cyl(0, 24, 0, 5.6, 5.6, .9, 6, STONE2).cyl(0, 24.9, 0, 5.7, 0, 10, 6, COPPER).cyl(0, 34.5, 0, .1, .1, 3, 5, DARK).box(1.1, 36, 0, 2.1, 1.2, .06, RED);
    for (let i = 0; i < 6; i++) { const t = (i + .5) * Math.PI / 3; for (const yy of [5, 11, 17]) G.cyl(Math.sin(t) * 4.25, yy, Math.cos(t) * 4.25, .55, .55, 2.6, 6, '#ffd58a'); M.cyl(Math.sin(t) * 4.5, 0, Math.cos(t) * 4.5, .7, .4, 9, 5, STONE2); }
    solid(M, 0, 0, 9.4, 9.4, 25);
    M.at(62.35, y, -44, -Math.PI / 2); M.box(0, 0, -.6, 3, 4, 1.6, STONE2).box(0, 0, .25, 2, 3, .2, WOOD).box(.6, 1.3, .38, .2, .2, .1, '#c99a3d').box(0, 0, .8, 3, .15, 1.4, STONE);
  }

  /* Lantern Abbey, front to the east */
  {
    M.at(-62, 0, -47, Math.PI / 2); G.at(-62, 0, -47, Math.PI / 2);
    const w = 9, wall = '#dcd2bc', tile = '#5d4a6e';
    M.box(0, -1, -1, w, 12, 20, wall).box(0, -1, -4, w + 8, 6, 14, wall);
    M.at(-62, 0, -47, Math.PI); M.roof(-1, 11, 0, 20, 6, w, tile, wall); M.at(-62, 0, -47, Math.PI / 2);
    for (const s of [-1, 1]) {
      M.quad([s * 4.4, 8, -11.2], [s * 4.4, 8, 3.2], [s * 9, 4.8, 3.2], [s * 9, 4.8, -11.2], tile, [0, 0, -4]);
      for (let k = 0; k < 5; k++) { win(s * 8.5, 1.4, -9.6 + k * 2.8, .9, 2.4, true); win(s * 4.5, 8.3, -9.6 + k * 2.8, .9, 1.9, true); M.box(s * 8.7, 0, -11 + k * 2.8, .9, 5, .6, STONE2); }
      M.box(s * 5, -1, 8.6, 4.4, 18, 4.4, wall).box(s * 5, 16.6, 8.6, 5, .6, 5, STONE2).cyl(s * 5, 17.2, 8.6, 3.2, 0, 11.5, 8, tile, Math.PI / 8);
      for (const yy of [5, 11.5]) { win(s * 5, yy, 10.8, 1, 3); win(s * 7.2, yy, 8.6, 1, 3, true); }
    }
    M.box(0, 0, 9, 6, 11, 2.6, wall).box(0, 0, 10.3, 2.8, 4.2, .3, WOOD).box(0, 0, 11, 5, .25, 2.2, STONE2);
    // round window
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, b = a + Math.PI / 5; G.tri([0, 7.6, 10.36], [Math.sin(a) * 2, 7.6 + Math.cos(a) * 2, 10.36], [Math.sin(b) * 2, 7.6 + Math.cos(b) * 2, 10.36], ['#ff9d6b', '#ffe08a', '#7fd0d6'][i % 3], [0, 7.6, 0]); }
    solid(M, 0, -1, 17, 20, 11); solid(M, 0, 8.8, 14.4, 4.4, 17);
  }

  /* Weavers' Hall */
  {
    M.at(1, 0, -8, .75); G.at(1, 0, -8, .75);
    M.box(0, -1, 0, 18, 9, 9, '#e6bd6e').box(0, 3.8, 0, 18.5, .35, 9.5, STONE2).roof(0, 8, 0, 18, 6.5, 9, '#35586f', '#e6bd6e', .7);
    for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; M.box(x - 1.5, 0, 4.9, .7, 3.6, .7, STONE); win(x, 4.8, 4.5, 1.1, 2.1); win(x, 4.8, -4.5, 1.1, 2.1); M.box(x, .1, 4.55, 1.6, 2.7, .15, WOOD); if (i % 2) M.box(x + 1.5, 4.6, 4.75, .8, 3, .08, RED); }
    M.box(9, 0, 4.9, .7, 3.6, .7, STONE).box(0, 11, 0, 2.6, 5.5, 2.6, STONE).cyl(0, 16.5, 0, 2.2, 0, 4, 8, COPPER);
    solid(M, 0, .3, 18.6, 10, 12);
  }

  /* The Star House */
  {
    const y = ground(38, -6); M.at(41, y, -14, -.4); G.at(41, y, -14, -.4);
    M.cyl(0, -5, 0, 6, 5.6, 12.5, 16, '#d9dcc8').cyl(0, 7.4, 0, 6.1, 6.1, .6, 16, STONE2);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI / 10, b = (i + 1) * Math.PI / 10; M.cyl(0, 8 + Math.sin(a) * 5.6, 0, Math.cos(a) * 5.6, Math.max(.05, Math.cos(b) * 5.6), (Math.sin(b) - Math.sin(a)) * 5.6, 16, COPPER); }
    M.box(0, 9.4, 4.2, 1.7, 3.2, 1.9, '#26343c'); 
    for (let i = 0; i < 6; i++) M.box(0, 10.4 + i * .5, 4.6 + i * .55, .9, .9, .9, '#c99a3d');
    for (let i = 1; i < 8; i++) { const t = i * Math.PI / 4; G.cyl(Math.sin(t) * 5.45, 3.4, Math.cos(t) * 5.45, .5, .5, 2, 6, '#ffd58a'); }
    M.box(0, 0, 5.7, 2, 3, .5, WOOD).box(0, -.3, 6.4, 3, .5, 1.6, STONE2); solid(M, 0, 0, 10.6, 10.6, 12);
  }

  /* Gull Mill */
  {
    M.at(-64, 0, -8, Math.PI / 2); G.at(-64, 0, -8, Math.PI / 2);
    M.cyl(0, -1, 0, 4.6, 2.9, 14, 8, '#efe3c6').cyl(0, 13, 0, 3.4, .3, 3.4, 8, '#6e4258').box(0, 0, 4.2, 1.6, 2.6, .8, WOOD); win(0, 6, 3.6); win(0, 9.6, 3.2);
    M.cyl(0, 3.6, 0, 5.6, 5.6, .3, 8, PLANK); solid(M, 0, 0, 8.4, 8.4, 13);
    const S = new Mesher(); S.box(0, -.3, -1.6, .5, .6, 3, WOOD);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), r = (x, y, z) => [x * c - y * s, x * s + y * c, z];
      const slab = (x0, x1, y0, y1, zz, col) => { for (const m of [-9, 9]) S.quad(r(x0, y0, zz), r(x1, y0, zz), r(x1, y1, zz), r(x0, y1, zz), col, [0, 0, m]); };
      slab(-.14, .14, 0, 8.6, .06, WOOD); slab(.14, 1.7, 1.6, 8.4, .02, '#f6ecd4'); for (let k = 0; k < 5; k++) slab(0, 1.75, 1.6 + k * 1.7, 1.75 + k * 1.7, .08, WOOD);
    }
    const m = S.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })), p = new THREE.Group(); p.position.set(-59.6, 13, -8); p.rotation.y = Math.PI / 2; p.add(m); group.add(p); moving.sails = m;
  }

  /* Glass Garden */
  {
    const S = new Mesher(); S.at(-66, 0, 32, Math.PI / 2); M.at(-66, 0, 32, Math.PI / 2);
    S.box(0, .8, 0, 12, 3.6, 7, '#bfe6e0').roof(0, 4.4, 0, 12, 2.6, 7, '#bfe6e0', '#bfe6e0', .02);
    M.box(0, 0, 0, 12.2, .8, 7.2, STONE2);
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) M.box(-6 + i * 2, .8, s * 3.5, .16, 3.7, .16, '#f4efe0');
    for (let i = 0; i < 9; i++) M.cyl(-5 + i * 1.25, .8, (i % 3 - 1) * 1.8, .5, 1.1, 1.4 + rnd() * 1.4, 6, pick(LEAF)).cyl(-5 + i * 1.25, 2.4, (i % 3 - 1) * 1.8, .4, .1, .6, 5, pick(['#e8615a', '#f3c04d', '#d886b5']));
    solid(M, 0, 0, 12.4, 7.4, 5);
    const m = S.mesh(new THREE.MeshLambertMaterial({ color: '#cdeee9', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })); m.castShadow = false; group.add(m);
    for (const [bx, bz] of [[-60, 24], [-60, 28.5], [-60, 35.5], [-60, 40]]) { M.at(bx, 0, bz); M.box(0, 0, 0, 4, .45, 2.6, STONE2).box(0, .45, 0, 3.6, .1, 2.2, '#6b4a34'); const c = pick(['#e8615a', '#f3c04d', '#d886b5', '#8d6fb0']); for (let i = 0; i < 12; i++) M.cyl(-1.5 + (i % 6) * .6, .5, i < 6 ? -.55 : .55, .1, .28, .55, 5, i % 3 ? c : '#639a3f'); solid(M, 0, 0, 4, 2.6, .5); }
  }

  /* Ember Yard */
  {
    M.at(-36, 0, 25, Math.PI + .1); G.at(-36, 0, 25, Math.PI + .1);
    for (const a of [-1, 0, 1]) for (const b of [-1, 1]) M.box(a * 4.4, 0, b * 2.8, .4, 3.4, .4, WOOD);
    M.box(0, 0, -2.9, 9, 3.4, .5, STONE2).roof(0, 3.4, 0, 9.4, 3, 6.2, '#6e4258', PLANK, .5).box(-2.6, 0, -1.6, 3, 1.3, 2, DARK).box(-2.6, 1.3, -2, 2.4, 6.6, 1.3, DARK);
    G.box(-2.6, 1.3, -1.1, 1.8, .25, .7, '#ff7a35'); flames.push([-36 + 2.7, 2, 26.2]);
    M.box(1.4, 0, .2, .7, .7, .7, WOOD).box(1.4, .7, .2, 1.5, .45, .6, '#3b4046').cyl(3.6, 0, -1.4, .7, .7, 1.1, 8, PLANK);
    solid(M, 0, -1.6, 9.4, 3, 6); solid(M, 1.4, .2, 1.5, .8, 1);
  }

  /* The Gilded Eel */
  // Ground floor is cut at 1.3 m: everything above sits in a `lid` that is hidden while you are inside.
  const lids = [], F = new Mesher();
  function shell({ x: X, z: Z, face = -1 }, { wall, stone, tile, sign, thick = STONE2 }) {
    const U = new Mesher(), V = new Mesher(), R = face * Math.PI / 2; [M, G, U, V, F].forEach(m => m.at(X, 0, Z, R)); lids[ROOMS.findIndex(r => r.x === X)] = [U, V];
    M.box(0, -1, 0, 15.4, 1.12, 11.4, thick);
    for (let i = 0; i < 15; i++) M.box(-7 + i, .1, 0, .96, .04, 10.8, i % 2 ? PLANK : '#8b6846');
    // [centre x, centre z, width, depth] of each wall; the door is a 2 m gap in the front
    for (const [x, z, w, d] of [[-4.25, 5.5, 6.5, .4], [4.25, 5.5, 6.5, .4], [0, -5.5, 15, .4], [-7.5, 0, .4, 11.2], [7.5, 0, .4, 11.2]]) { M.box(x, 0, z, w, 1.3, d, stone).box(x, 1.3, z, w + .04, .04, d + .04, WOOD); U.box(x, 1.3, z, w, 1.75, d, wall); solid(M, x, z, w, d, 1.3); }
    U.box(0, 2.5, 5.5, 2.1, .5, .5, WOOD); for (const k of [-1, 1]) { M.box(k * 1.05, 0, 5.5, .22, 1.3, .55, WOOD); U.box(k * 1.05, 1.3, 5.5, .22, 1.4, .55, WOOD); }
    M.box(-1.15, .1, 6.5, .14, 2.3, 1.7, '#c99a3d').box(0, -.2, 6.3, 3, .3, 1.6, STONE2);
    const pane = (x, y, z, side) => { U.box(x, y - .1, z, side ? .16 : 1.2, 1.4, side ? 1.2 : .16, WOOD); V.box(x, y, z, side ? .5 : .95, 1.15, side ? .95 : .5, '#ffd58a'); };
    for (const x of [-5.4, -3, 3, 5.4]) pane(x, 1.5, 5.5);
    U.box(0, 3, 0, 16, 5.4, 12, wall); for (const y of [2.9, 5.6, 8.3]) U.box(0, y, 0, 16.2, .26, 12.2, sign ? WOOD : stone);
    for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { const x = -6.6 + i * 2.64, y = 3.9 + f * 2.7; pane(x, y, 5.95); pane(x, y, -5.95); if (sign) U.box(x - 1.32, 3 + f * 2.7, 6, .2, 2.7, .2, WOOD); if (i < 3) for (const k of [-1, 1]) pane(k * 7.95, y, -3.4 + i * 3.4, true); }
    U.roof(0, 8.4, 0, 16, 6, 12, tile, wall, .6).box(-6.9, 8.4, 0, 1.6, 7, 1.8, STONE2).box(-6.9, 15.4, 0, 2, .3, 2.2, DARK);
    if (sign) U.box(3, 3.3, 7, .14, .14, 2.2, DARK).box(3, 1.9, 7.3, .12, 1.4, 1.4, sign === true ? '#2f7f86' : sign).box(3, 2.4, 7.3, .2, .35, 1, '#f2d27a');
    else { // porch and ivy
      for (const k of [-1, 1]) U.box(k * 1.9, 1.3, 7.2, .35, 1.6, .35, stone), M.box(k * 1.9, 0, 7.2, .35, 1.3, .35, stone), solid(M, k * 1.9, 7.2, .3, .3, .1); U.roof(0, 2.9, 6.7, 4.6, 1.4, 2.4, tile, wall, .2);
      for (let i = 0; i < 26; i++) U.box(-7.4 + (i % 5) * .7 + (i % 3) * .2, 3 + Math.floor(i / 5) * .95, 6.05, .75, .85, .14, i % 2 ? '#4f8a3c' : '#639a3f');
    }
  }
  fitManor((shell(MANOR, { wall: '#d8c3a0', stone: '#b9b3a3', tile: '#7d4a3e' }), { M, F, solid, flames, room: MANOR }));
  shell(BANK, { wall: '#d9dcc8', stone: STONE, tile: '#35586f', sign: '#c99a3d' }); fitBank({ M, F, solid });
  shell(ARMS, { wall: '#c9b48f', stone: STONE2, tile: '#5a4038', sign: '#b4564a' }); fitArms({ M, F, solid });
  shell(WARES, { wall: '#efd9cf', stone: STONE, tile: '#5d4a6e', sign: '#7a5a9a' }); fitWares({ M, F, solid });
  /* the inn */
  {
    const X = 46, Z = 26; shell(ROOMS[0], { wall: '#e3a988', stone: STONE, tile: '#46637f', sign: true });
    // hearth
    M.box(-6.9, .1, 0, 1, 1.2, 3.4, STONE2).box(-6.9, 1.3, 0, 1, .2, 3.6, DARK).box(-6.3, .12, 0, .6, .12, 2.6, DARK); solid(M, -6.8, 0, 1.4, 3.6, 1.4);
    M.box(-6.36, .15, 0, .1, .95, 1.9, '#26201d').box(-6.2, .24, 0, .4, .22, 1.3, WOOD);
    for (const [z, h] of [[-.4, .55], [0, .85], [.4, .5]]) { F.cyl(-6.2, .4, z, .24, 0, h, 5, '#ff7a35'); F.cyl(-6.05, .4, z, .13, 0, h * .6, 5, '#ffd15c'); }
    // bar, shelves, barrels
    M.box(4, .1, -1.6, .8, 1.05, 5, WOOD).box(4, 1.15, -1.6, 1.1, .12, 5.3, PLANK); solid(M, 4, -1.6, .8, 5, 1.2);
    M.box(6.9, .1, -1.6, .6, 1.9, 5.4, WOOD); for (const y of [.7, 1.3]) for (let i = 0; i < 9; i++) M.cyl(6.52, y, -4 + i * .6, .12, .07, .34, 6, pick(['#6d8a4a', '#3f6f82', '#b4564a', '#c99a3d']));
    solid(M, 6.7, -1.6, 1, 5.4, 2);
    for (const z of [-3, -1.8, .2]) M.cyl(4, 1.27, z, .13, .13, .28, 7, '#c99a3d');
    for (const z of [2.4, 3.6, 4.7]) M.cyl(6.6, .1, z, .5, .5, 1.1, 9, PLANK).cyl(6.6, .55, z, .54, .54, .14, 9, DARK); solid(M, 6.6, 3.6, 1.2, 3.4, 1.2);
    // stairs along the back wall
    for (let i = 0; i < 9; i++) M.box(-3.6 + i * .5, .1, -4.6, .52, .16 + i * .2, 1.3, i % 2 ? PLANK : '#8b6846'); solid(M, -1.6, -4.6, 4.8, 1.4, 1.9);
    // rug, tables, stools, pies
    M.box(-3.4, .14, 0, 3, .03, 3.4, RED).box(-3.4, .16, 0, 2.4, .03, 2.8, '#c99a3d');
    for (const [x, z] of [[-4.6, 3.6], [3.8, 3.6], [.6, -2.2]]) {
      M.cyl(x, .1, z, .16, .16, .8, 6, WOOD).cyl(x, .88, z, .85, .85, .1, 9, PLANK).cyl(x + .3, .98, z + .2, .28, .24, .12, 8, '#d9a441').cyl(x - .35, .98, z + .2, .11, .11, .26, 6, '#c99a3d').cyl(x, .98, z - .3, .06, .06, .2, 5, '#f6ecd4');
      F.cyl(x, 1.18, z - .3, .06, 0, .17, 5, '#ffd15c'); flames.push([X - (z - .3), 1.3, Z + x]);
      for (const k of [-1, 1]) M.cyl(x + k * 1.25, .1, z, .26, .26, .48, 7, WOOD); solid(M, x, z, 2.6, 1.2, 1);
    }
    flames.push([X, 1.1, Z - 5.7]);
    M.at(43.6, .14, 20.6, -.5).box(.05, 1.02, .42, .46, .5, .2, '#c98a45', .6).box(.05, 1.18, .53, .14, .14, .02, '#3a2a22').box(.05, 1.5, .44, .09, .62, .08, WOOD).box(.05, 2.1, .4, .16, .16, .1, WOOD);
    for (let k = -2; k < 3; k++) spots.push([44, 26 + k * .5]);
  }

  /* Longmole Light */
  M.at(60, .1, 113); G.at(60, .1, 113);
  for (let i = 0; i < 5; i++) M.cyl(0, i * 4.2, 0, 3.6 - i * .32, 3.28 - i * .32, 4.2, 12, i % 2 ? '#e8705f' : '#f6ecd4');
  M.cyl(0, 21, 0, 3.1, 3.1, .5, 12, DARK).cyl(0, 24.4, 0, 2.3, 0, 2.6, 12, COPPER).box(0, 0, -3.5, 1.5, 2.6, .5, WOOD); G.cyl(0, 21.5, 0, 1.5, 1.5, 2.9, 10, '#fff1b0');
  solid(M, 0, 0, 7, 7, 21);

  /* houses along the roads */
  const homes = [];
  const free = (x, z, ry, w, d) => {
    const c = Math.cos(ry), s = Math.sin(ry); let lo = 99, hi = -99;
    for (let a = -1; a <= 1; a += .5) for (let b = -1; b <= 1; b += .5) {
      const px = x + a * w / 2 * c + b * d / 2 * s, pz = z - a * w / 2 * s + b * d / 2 * c, y = land(px, pz); lo = Math.min(lo, y); hi = Math.max(hi, y);
      if (!inCity(px, pz) || wallDist(px, pz) < 3.5 || pz > QUAY - 2 || roadEdge(px, pz) < .5 || Math.abs(px - riverX(pz)) < 8.6 || keepClear.some(k => Math.hypot(px - k[0], pz - k[1]) < k[2])) return false;
      if (homes.some(h => { const dx = px - h.x, dz = pz - h.z, u = dx * h.c - dz * h.s, v = dx * h.s + dz * h.c; return Math.abs(u) < h.w / 2 + 1.1 && Math.abs(v) < h.d / 2 + 1.1; })) return false;
    }
    return hi - lo < 4;
  };
  const tryHome = (x, z, ry, w, d, f) => { if (!free(x, z, ry, w, d)) return false; homes.push({ x, z, w, d, c: Math.cos(ry), s: Math.sin(ry) }); house(x, z, ry, w, d, f); return true; };
  // ring facing the market first, then every street, then the gaps behind
  for (let t = 0; t < 6.28; t += .1) { const w = 6 + rnd() * 2, d = 7, R = SQUARE.r + d / 2 + 1.1; tryHome(SQUARE.x + Math.sin(t) * R, SQUARE.z + Math.cos(t) * R, t + Math.PI, w, d, 3); }
  for (const row of [0, 9.5]) for (const r of ROADS) for (let i = 1; i < r.p.length; i++) {
    const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    for (const s of [-1, 1]) for (let t = 1; t < len;) {
      const w = 5 + rnd() * 3.4, d = 5.5 + rnd() * 2, off = r.w / 2 + d / 2 + 1 + row;
      const x = ax + ux * (t + w / 2) - uz * s * off, z = az + uz * (t + w / 2) + ux * s * off;
      t += tryHome(x, z, Math.atan2(uz * s, -ux * s), w, d, rnd() < .25 ? 3 : 2) ? w + 1.5 : 1;
    }
  }
  /* two farms outside */
  for (const [x, z, ry] of [[-118, -2, .3], [122, 12, -.6]]) house(x, z, ry, 9, 6.5, 2, { roof: '#6e4258' });

  buildVillage({ M, G, house, win, solid, Mesher, group, moving, lamps, riverX, flame(x, y, z) { F.at(x, y, z); for (const [a, b, h] of [[0, 0, 1], [.25, .1, .6], [-.2, .2, .7]]) F.cyl(a, 0, b, .26, 0, h, 5, '#ff7a35').cyl(a, 0, b + .12, .13, 0, h * .6, 5, '#ffd15c'); flames.push([x, y + .8, z]); } });

  /* lamps, crates, trees */
  const crowded = (x, z, r) => solids.some(s => { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.ry), n = Math.sin(s.ry); return Math.abs(dx * c - dz * n) < s.w / 2 + r && Math.abs(dx * n + dz * c) < s.d / 2 + r; });
  for (const r of ROADS) for (let i = 1, k = 0; i < r.p.length; i++) {
    const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], len = Math.hypot(bx - ax, bz - az);
    for (let t = 5; t < len; t += 6) {
      const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len; if (!inCity(x, z)) { if (z < -100 && z > -186) villageSpots.push([x, z]); continue; }
      spots.push([x, z]);
      if (k++ % 2) continue;
      const s = k % 4 < 2 ? 1 : -1, lx = x - (bz - az) / len * s * (r.w / 2 + .15), lz = z + (bx - ax) / len * s * (r.w / 2 + .15);
      if (crowded(lx, lz, .5) || roadEdge(lx, lz) < 0 || land(lx, lz) < -.5 || Math.abs(lx - riverX(lz)) < 11 || lamps.some(l => Math.hypot(l[0] - lx, l[2] - lz) < 8)) continue;
      const y = land(lx, lz); M.at(lx, y, lz); G.at(lx, y, lz);
      M.cyl(0, 0, 0, .22, .1, 3, 6, DARK).cyl(0, 3.6, 0, .38, 0, .4, 6, DARK); G.cyl(0, 3, 0, .18, .28, .6, 6, '#ffd58a'); lamps.push([lx, y + 3.3, lz]); solid(M, 0, 0, .3, .3, .1);
    }
  }
  for (let i = 0; i < 46; i++) {
    const x = -70 + rnd() * 142, z = 71 + rnd() * 1.6; if (Math.abs(x - riverX(z)) < 10 || [10, -44, 60].some(p => Math.abs(x - p) < 4.5) || crowded(x, z, .8)) continue;
    M.at(x, .05, z, rnd()); if (rnd() < .5) M.cyl(0, 0, 0, .5, .5, 1.2, 8, PLANK).cyl(0, .5, 0, .54, .54, .15, 8, DARK); else { M.box(0, 0, 0, 1.2, 1.2, 1.2, PLANK); if (rnd() < .5) M.box(.1, 1.2, 0, .9, .8, .9, '#8b6846'); } solid(M, 0, 0, 1.3, 1.3, 1.2);
  }
  for (const [x, ry] of [[-4 + 6, .5], [-52, -.3], [36, .2]]) { // cranes
    M.at(x, 0, 71.6, ry).box(0, 0, 0, 2, 1, 2, WOOD).box(0, 1, 0, .6, 6, .6, WOOD); for (let i = 0; i < 9; i++) M.box(0, 5 + i * .42, i * .7 - .6, .35, .5, .8, PLANK); M.box(0, 3.4, 5, .06, 5, .06, DARK).box(0, 2.4, 5, 1, 1, 1, PLANK); solid(M, 0, 0, 2.2, 2.2, 3);
  }
  for (let i = 0, n = 0; i < 6000 && n < 620; i++) {
    const inside = n < 110, x = inside ? -76 + rnd() * 176 : -240 + rnd() * 480, z = inside ? -80 + rnd() * 150 : -240 + rnd() * 300;
    if (inside !== inCity(x, z) || roadEdge(x, z) < 1.8 || Math.abs(x - riverX(z)) < 9.5 || land(x, z) < -.2 || wallDist(x, z) < 5 || crowded(x, z, 2) || (inside && keepClear.some(k => Math.hypot(x - k[0], z - k[1]) < k[2] * .85))) continue;
    if (!inside && (!vacant(x, z) || (z > 48) || (Math.abs(x) > 108 && Math.abs(x) < 136 && z > -60 && z < 50) || noise(x / 28, z / 28) < .45)) continue;
    n++; tree(x, z, inside ? .85 : 1.3); canopy.push([x, z, inside ? 2 : 3, land(x, z) + (inside ? 6 : 9)]); solid(M, 0, 0, .7, .7, .1);
  }

  for (let i = 0, n = 0; i < 2500 && n < 170; i++) { // the Thornwood: close-set pines and briars
    const x = -145 + rnd() * 63, z = -190 + rnd() * 92; if (!vacant(x, z) || roadEdge(x, z) < 2 || crowded(x, z, 1.4)) continue; n++;
    if (n % 4) { const s = 1.1 + rnd() * .7; canopy.push([x, z, 2.2 * s, land(x, z) + 7.4 * s]); M.at(x, land(x, z), z, rnd() * 6); M.cyl(0, 0, 0, .3 * s, .2 * s, 1.8 * s, 5, '#46352c'); for (let k = 0; k < 3; k++) M.cyl(0, (1.3 + k * 1.6) * s, 0, (2 - k * .5) * s, .1, 2.6 * s, 7, k % 2 ? '#2f5f48' : '#2a5240'); }
    else { M.at(x, land(x, z), z, rnd() * 6); for (let k = 0; k < 7; k++) M.cyl(Math.sin(k) * .7, 0, Math.cos(k) * .7, .4, 0, 1 + (k % 3) * .4, 4, k % 2 ? '#4a5a34' : '#5f4a3a'); }
    solid(M, 0, 0, .8, .8, .1);
  }

  /* ships */
  moving.ships ??= [];
  const ship = (x, z, ry, s, sail) => {
    const S = new Mesher(), hull = '#7a4b38', secs = [[-7, 1.6, 2.6], [-4, 2.3, 1.7], [0, 2.5, 1.4], [4, 1.9, 1.7], [7.6, .1, 2.6]], m = [0, 1, 0];
    for (let i = 1; i < 5; i++) { const [a, w, h] = secs[i - 1], [b, v, k] = secs[i]; for (const q of [-1, 1]) { S.quad([a, -1.4, q * w * .5], [b, -1.4, q * v * .5], [b, k, q * v], [a, h, q * w], hull, m); S.quad([a, h - .1, q * w * 1.02], [b, k - .1, q * v * 1.02], [b, k + .35, q * v * 1.02], [a, h + .35, q * w * 1.02], '#e6bd6e', m); } S.quad([a, 1, -w * .9], [b, 1, -v * .9], [b, 1, v * .9], [a, 1, w * .9], PLANK, [0, 0, 0]); }
    S.quad([-7, -1.4, -.8], [-7, -1.4, .8], [-7, 2.9, 1.6], [-7, 2.9, -1.6], hull, m);
    S.box(-5.4, 1, 0, 2.8, 2, 2.9, PLANK);
    for (const [mx, h] of [[-2, 10], [3, 11.5]]) { S.cyl(mx, 1, 0, .2, .12, h, 6, WOOD); for (const [y, w] of [[3.2, 3.4], [h - 3.2, 2.5]]) { S.box(mx, y + 3, 0, .15, .15, w * 2 + .5, WOOD); for (const f of [-99, 99]) { S.quad([mx + .15, y + 3, -w], [mx + .15, y + 3, w], [mx + .9, y + 1.5, w], [mx + .9, y + 1.5, -w], sail, [f, y, 0]); S.quad([mx + .9, y + 1.5, -w], [mx + .9, y + 1.5, w], [mx + .3, y, w], [mx + .3, y, -w], sail, [f, y, 0]); } } }
    const o = S.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })); o.position.set(x, SEA + .6, z); o.rotation.y = ry; o.scale.setScalar(s); group.add(o); moving.ships.push(o);
  };
  ship(17.5, 88, Math.PI / 2, 1.1, '#f6ecd4'); ship(-37.5, 86, -Math.PI / 2, 1, '#e8a08e'); ship(-8, 128, .4, 1.4, '#f6ecd4'); ship(100, 150, 2.6, 1.3, '#9fd0cf');

  const city = M.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })); group.add(city);
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true }), glow = G.mesh(glowMat); glow.castShadow = glow.receiveShadow = false; group.add(glow);
  const covers = lids.map(([U, V]) => { const g = new THREE.Group(), glass = V.mesh(glowMat); glass.castShadow = false; g.add(U.mesh(city.material), glass); group.add(g); return g; });
  moving.fire = F.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })); moving.fire.castShadow = false; group.add(moving.fire);
  const hold = buildHold({ Mesher, solid, material: city.material, fireMat: moving.fire.material });
  return { group, hold, lids: covers, moving, glowMat, homes: homes.length, tris: M.pos.length / 9 };
}

/* ---------- walking grid ---------- */
export const N = 400, HALF = 200;
export const shut = new Uint8Array(N * N), tops = new Float32Array(N * N).fill(-99), leaves = new Float32Array(N * N).fill(-99);
export const cell = (x, z) => { const i = Math.floor(x + HALF), j = Math.floor(z + HALF); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
export const mid = c => [c % N - HALF + .5, Math.floor(c / N) - HALF + .5];
export function buildGrid() {
  for (let c = 0; c < N * N; c++) { const [x, z] = mid(c); if (ground(x, z) < -.6 || Math.abs(x) > 146 || z > 146 || z < -192) shut[c] = 1; }
  for (const s of solids) {
    const R = Math.hypot(s.w, s.d) / 2 + 1, co = Math.cos(s.ry), si = Math.sin(s.ry);
    for (let z = Math.floor(s.z - R) + .5; z < s.z + R; z++) for (let x = Math.floor(s.x - R) + .5; x < s.x + R; x++) {
      const c = cell(x, z); if (c < 0) continue; const dx = x - s.x, dz = z - s.z;
      if (Math.abs(dx * co - dz * si) < s.w / 2 + .35 && Math.abs(dx * si + dz * co) < s.d / 2 + .35) { shut[c] = 1; tops[c] = Math.max(tops[c], s.top); }
    }
  }
  for (const [x, z, r, top] of canopy) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const c = cell(x + i, z + j); if (c >= 0 && i * i + j * j <= r * r) leaves[c] = Math.max(leaves[c], top); }
  // close every pocket that cannot be reached from the market
  const seen = new Uint8Array(N * N), q = [cell(22, 24), cell(...HOLD.door)]; for (const c of q) seen[c] = 1;
  for (let i = 0; i < q.length; i++) for (const d of [1, -1, N, -N]) { const c = q[i] + d; if (!seen[c] && !shut[c]) { seen[c] = 1; q.push(c); } }
  for (let c = 0; c < N * N; c++) if (!seen[c]) shut[c] = 1;
}
// Inside a building the roof is gone, so the camera and clicks must ignore it too
const roomTops = ROOMS.map(() => []);
export function openRoom(open) {
  ROOMS.forEach((r, i) => {
    const list = roomTops[i];
    if (!list.length) for (let z = r.z - 7.5; z < r.z + 8; z++) for (let x = r.x - 5.5; x < r.x + 6; x++) { const c = cell(x, z); list.push([c, tops[c]]); }
    for (const [c, t] of list) tops[c] = i === open ? t : 10;
  });
}
export function nearestOpen(x, z) {
  let best = -1, bd = 1e9; const c = cell(clamp(x, -145, 145), clamp(z, -191, 145)); if (!shut[c]) return c;
  for (let r = 1; r < 60 && best < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const k = cell(x + i, z + j); if (k >= 0 && !shut[k] && i * i + j * j < bd) { bd = i * i + j * j; best = k; }
  }
  return best;
}
const gs = new Float32Array(N * N), from = new Int32Array(N * N);
export function route(x, z, tx, tz) {
  const a = nearestOpen(x, z), b = nearestOpen(tx, tz); if (a < 0 || b < 0) return [];
  gs.fill(1e9); from.fill(-1); gs[a] = 0;
  const bi = b % N, bj = Math.floor(b / N), est = c => { const i = Math.abs(c % N - bi), j = Math.abs(Math.floor(c / N) - bj); return Math.max(i, j) + .414 * Math.min(i, j); };
  const heap = [[est(a), a]];
  const push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
  const pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= e[0]) break; heap[i] = heap[k]; i = k; } heap[i] = e; } return t; };
  while (heap.length) {
    const [f, c] = pop(); if (c === b) break; if (f > gs[c] + est(c) + .01) continue;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue; const k = c + j * N + i; if (shut[k] || (i && j && (shut[c + i] || shut[c + j * N]))) continue;
      const g = gs[c] + (i && j ? 1.414 : 1); if (g < gs[k] - .001) { gs[k] = g; from[k] = c; push([g + est(k), k]); }
    }
  }
  if (from[b] < 0) return [];
  const p = []; for (let c = b; c !== a; c = from[c]) p.push(mid(c)); p.reverse();
  // cut corners where the straight line is open
  const out = []; let at = [x, z];
  for (let i = 0; i < p.length;) { let k = i; while (k + 1 < p.length && k - i < 25 && clear(at, p[k + 1])) k++; out.push(p[k]); at = p[k]; i = k + 1; }
  return out;
}
function clear(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l * 3), nx = (b[1] - a[1]) / l * .35, nz = -(b[0] - a[0]) / l * .35; for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (shut[cell(x + nx, z + nz)] || shut[cell(x - nx, z - nz)]) return false; } return true; }
