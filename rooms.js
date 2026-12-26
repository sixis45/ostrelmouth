// Inside the bank, the shops and Threehorn Hold.
// The Hold's rooms sit far out at sea on the grid and are shown on their own once you go in.
import * as THREE from 'three';

export const BANK = { x: 4, z: 30, face: 1 }, ARMS = { x: 36, z: 53, face: -1 }, WARES = { x: 8, z: 53, face: 1 };
export const HOLD = { x0: 98, x1: 138, z0: 102, z1: 138, door: [118, 135.5], outside: [59.5, -43.5] };
export const inHold = (x, z) => x > HOLD.x0 && x < HOLD.x1 && z > HOLD.z0 && z < HOLD.z1;
export const holdFlames = [];
const W = -Math.PI / 2, E = Math.PI / 2;
export const KEEPERS = [
  { x: 1.5, z: 30, ry: E, id: 'bank', name: 'Maud, bank teller', shirt: '#3f6f82' },
  { x: 39.4, z: 48.4, ry: W, id: 'blades', name: 'Dorrit, swordsmith', shirt: '#b4564a' },
  { x: 39.4, z: 57.6, ry: W, id: 'armour', name: 'Ulf, armourer', shirt: '#6d6257' },
  { x: 4.6, z: 57.6, ry: E, id: 'cloth', name: 'Fenna, clothier', shirt: '#d886b5' },
  { x: 4.6, z: 48.4, ry: E, id: 'charms', name: 'Quill, charm seller', shirt: '#7a5a9a' },
  { x: 118, z: 105.6, ry: 0, id: 'regent', name: 'Regent Isaura', shirt: '#7d2f45' },
  { x: 113.5, z: 107.5, ry: .4, id: 'guard', name: 'Hall guard', shirt: '#2f7f86', line: 'Stand up straight. The Regent notices shoulders.' },
  { x: 122.5, z: 107.5, ry: -.4, id: 'guard', name: 'Hall guard', shirt: '#2f7f86', line: 'Three towers, two hundred and six stairs. I have counted them all.' },
  { x: 115.5, z: 133.5, ry: E, id: 'guard', name: 'Door guard', shirt: '#2f7f86', line: 'Throne hall straight ahead. Kitchen is on the right, and no, you cannot have a snack.' },
  { x: 101.5, z: 108.5, ry: E, id: 'guard', name: 'Off-duty guard', shirt: '#8c8577', line: 'Thieves in the Thornwood hit hard. Get a coat from Ulf on South Street before you try them.' },
  { x: 133.5, z: 107, ry: W, id: 'guard', name: 'Bram, castle cook', shirt: '#e9e2cf', line: 'Use the big stove if you like. Just put things back where you found them.' },
  { x: 102.5, z: 128.5, ry: 0, id: 'guard', name: 'Nell, librarian', shirt: '#6d8a4a', line: 'This city was a fishing camp once. The first tower was only built to dry nets from.' },
];
export const DOORS = [
  { station: 'enter', label: 'Enter the Hold', x: 62, z: -44, y: 13.5, to: [60.3, -43.5] },
  { station: 'leave', label: 'Leave the Hold', x: 118, z: 137.5, y: 1.2, to: [118, 135.5] },
  { station: 'look', label: 'Climb the tower', x: 134, z: 132, y: 1.2, to: [131.5, 131.5] },
  { station: 'cook', label: 'Cook at the castle stove', x: 135.8, z: 111, y: 1.2, to: [133.5, 111.5] },
];
const WOOD = '#5b4032', PLANK = '#9a7450', DARK = '#6d6257', IRON = '#3b4046', GOLD = '#c99a3d';

const counter = (M, solid, x, z, w) => { M.box(x, .1, z, w, 1, .8, WOOD).box(x, 1.1, z, w + .3, .12, 1.1, PLANK); solid(M, x, z, w, .9, 1.2); };
export function fitBank({ M, solid }) {
  counter(M, solid, 0, -1.4, 11);
  for (let i = 0; i <= 11; i++) M.box(-5.5 + i, 1.22, -1.4, .07, .8, .07, GOLD); M.box(0, 2, -1.4, 11.1, .08, .1, GOLD);
  for (const x of [-3, 0, 3]) M.cyl(x + .5, 1.22, -1.1, .2, .2, .12, 8, '#e6bd4e').cyl(x + .72, 1.22, -1.2, .16, .16, .2, 8, '#e6bd4e');
  // strongroom: iron door and rows of deposit boxes
  M.box(0, .1, -5.1, 3.2, 2.3, .5, IRON).box(0, .3, -4.85, 2.2, 1.9, .2, '#7d8a90').box(0, 1.05, -4.7, .2, .7, .15, GOLD).box(0, 1.3, -4.7, .7, .2, .15, GOLD); solid(M, 0, -5, 3.4, .8, 2);
  for (const s of [-1, 1]) { M.box(s * 4.6, .1, -5, 5, 1.9, .6, DARK); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) M.box(s * 4.6 - 2 + i * .8, .25 + j * .6, -4.68, .66, .48, .1, (i + j) % 2 ? '#8d979b' : '#a3adb0').box(s * 4.6 - 2 + i * .8, .45 + j * .6, -4.6, .1, .1, .08, GOLD); solid(M, s * 4.6, -5, 5, .8, 1.9); }
  M.box(0, .14, 2.6, 4, .03, 3.6, '#3f6f82').box(0, .16, 2.6, 3.2, .03, 2.8, '#d9b95c');
  for (const s of [-1, 1]) { M.box(s * 5.6, .1, 3, .8, .5, 3, PLANK); solid(M, s * 5.6, 3, .8, 3, .6); M.cyl(s * 6.6, .1, .4, .4, .3, .5, 7, '#b4564a').cyl(s * 6.6, .6, .4, .2, .7, 1, 7, '#4f8a3c'); solid(M, s * 6.6, .4, .8, .8, .3); }
}
export function fitArms({ M, F, solid }) {
  for (const s of [-1, 1]) counter(M, solid, s * 4.6, -1.9, 4.2);
  M.box(0, .1, -3.6, .25, 1.2, 3.6, WOOD); solid(M, 0, -3.6, .25, 3.6, 1.3);
  // swords in a rack, shields on the wall, two armour stands
  M.box(-4.6, .1, -5, 4.6, .3, .5, WOOD).box(-4.6, 1, -5.1, 4.6, .15, .2, WOOD); for (let i = 0; i < 7; i++) M.box(-6.4 + i * .6, .4, -4.95, .12, 1.5, .05, i % 2 ? '#d08a55' : '#a9bcc4').box(-6.4 + i * .6, .75, -4.95, .4, .08, .1, GOLD); solid(M, -4.6, -5, 4.6, .8, 1.5);
  for (const x of [2.6, 4.6, 6.4]) { M.cyl(x, .1, -4.8, .1, .1, .9, 5, WOOD).box(x, .85, -4.8, .75, .85, .45, x === 4.6 ? '#7fa3a8' : '#9a7450', 1.1).cyl(x, 1.75, -4.8, .2, .1, .3, 7, '#a9bcc4'); solid(M, x, -4.8, .8, .8, 1.5); }
  for (const s of [-1, 1]) { M.cyl(s * 6.5, .1, 2.6, .5, .5, .8, 8, PLANK); for (let i = 0; i < 5; i++) M.cyl(s * 6.5 + Math.sin(i * 1.3) * .25, .6, 2.6 + Math.cos(i * 1.3) * .25, .04, .04, 1.4, 4, i % 2 ? '#7a5a3c' : '#a9bcc4'); solid(M, s * 6.5, 2.6, 1, 1, 1.2); }
  M.box(0, .1, 1, .8, .7, .8, WOOD).box(0, .8, 1, 1.6, .45, .65, IRON); solid(M, 0, 1, 1.4, .8, 1.2);
  M.box(-4.6, 1.22, -1.9, 1.6, .06, .2, '#a9bcc4').box(4.6, 1.22, -1.9, .9, .1, .7, '#c9793f');
}
export function fitWares({ M, F, solid }) {
  for (const s of [-1, 1]) counter(M, solid, s * 4.6, -1.9, 4.2);
  M.box(0, .1, -3.6, .25, 1.2, 3.6, WOOD); solid(M, 0, -3.6, .25, 3.6, 1.3);
  const dye = ['#6d8a4a', '#7a5a9a', '#5fa0c8', '#e0a83a', '#d9643f', '#f0e6d0'];
  M.box(-4.6, .1, -5, 4.8, 1.8, .7, WOOD); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) M.box(-6.6 + i * .8, .25 + j * .58, -4.62, .66, .4, .3, dye[(i + j) % 6]); solid(M, -4.6, -5, 4.8, .9, 1.9);
  M.box(4.6, .1, -5, 4.8, 1.8, .6, WOOD); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) M.cyl(2.6 + i * .57, .6 + j * .65, -4.62, .17, .08, .36, 6, ['#d9643f', '#7fd0d6', '#8f7db0', '#e6bd4e'][(i * 3 + j) % 4]); solid(M, 4.6, -5, 4.8, .9, 1.9);
  M.box(-5.2, 1.22, -1.9, .9, .3, .5, dye[1]).box(-4, 1.22, -1.9, .9, .3, .5, dye[3]).cyl(5.2, 1.22, -1.9, .22, .1, .4, 7, '#7fd0d6'); F.cyl(3.9, 1.22, -1.9, .09, 0, .25, 5, '#ffd15c');
  for (const [x, c] of [[-6.2, dye[0]], [-4.4, dye[4]], [6, dye[1]]]) { M.cyl(x, .1, 3, .08, .08, .9, 5, WOOD).box(x, .9, 3, .7, .85, .4, c, .85).box(x, .55, 3, .85, .4, .5, c); solid(M, x, 3, .8, .8, 1.2); }
  M.box(0, .14, 2, 5, .03, 4.4, '#7a5a9a').box(0, .16, 2, 4.2, .03, 3.6, '#e6cfa4');
}

export function buildHold({ Mesher, solid, material, fireMat }) {
  const M = new Mesher(), F = new Mesher(), group = new THREE.Group(), A = '#c08a74', B = '#b88370', STONE = '#c9b48f';
  M.at(0, .14, 0); F.at(0, .14, 0);
  for (let x = 98; x < 138; x += 2) for (let z = 102; z < 138; z += 2) { const hall = x >= 108 && x < 128; M.box(x + 1, -.3, z + 1, 1.98, .3, 1.98, hall ? ((x + z) / 2 % 2 ? '#d8c8a4' : '#b7a582') : (z / 2 % 2 ? PLANK : '#8b6846')); }
  const wall = (x0, z0, x1, z1) => { const w = Math.abs(x1 - x0) || .5, d = Math.abs(z1 - z0) || .5, x = (x0 + x1) / 2, z = (z0 + z1) / 2; M.box(x, 0, z, w + (w > .5 ? .5 : 0), 1.3, d + (d > .5 ? .5 : 0), (x0 + z1) % 2 < 1 ? A : B).box(x, 1.3, z, w + .55, .08, d + .55, STONE); solid(M, x, z, w, d, 1.3); };
  wall(98.5, 102.5, 137.5, 102.5); wall(98.5, 102.5, 98.5, 137.5); wall(137.5, 102.5, 137.5, 137.5); wall(98.5, 137.5, 116, 137.5); wall(120, 137.5, 137.5, 137.5);
  for (const x of [108.5, 127.5]) { wall(x, 102.5, x, 112); wall(x, 116, x, 129); wall(x, 133, x, 137.5); }
  wall(108.5, 124.5, 116, 124.5); wall(120, 124.5, 127.5, 124.5); wall(98.5, 122.5, 108.5, 122.5); wall(127.5, 122.5, 137.5, 122.5);
  // front door
  M.box(118, 0, 137.6, 4, 1.3, .3, WOOD).box(118, 0, 137.4, .12, 1.3, .3, GOLD); solid(M, 118, 137.6, 4, .3, 1.3);
  // throne hall: carpet, dais, three-horned throne, pillars, banners, braziers
  M.box(118, 0, 121.5, 3.4, .04, 32, '#7d2f45').box(118, .02, 121.5, 2.6, .04, 32, '#a34356').box(118, 0, 104.4, 8, .12, 3.6, STONE);
  M.box(118, .1, 103.7, 1.7, .7, 1.3, GOLD).box(118, .1, 103.2, 1.7, 2.1, .4, '#7d2f45'); for (const s of [-1, 0, 1]) M.cyl(118 + s * .65, 2.2, 103.2, .22, 0, s ? .8 : 1.3, 6, '#4fa08a'); solid(M, 118, 103.6, 1.8, 1.4, 1.3);
  for (const x of [112, 124]) for (const z of [111, 116, 121]) { M.cyl(x, 0, z, .75, .6, 1.3, 8, STONE).cyl(x, 1.3, z, .75, .75, .1, 8, DARK); solid(M, x, z, 1.2, 1.2, 1.3); }
  const fire = (x, z) => { M.cyl(x, 0, z, .3, .15, .8, 6, IRON).cyl(x, .8, z, .25, .5, .3, 8, IRON); F.cyl(x, 1.05, z, .32, 0, .8, 5, '#ff7a35').cyl(x, 1.05, z + .1, .16, 0, .5, 5, '#ffd15c'); holdFlames.push([x, 2, z]); solid(M, x, z, .8, .8, 1); };
  for (const [x, z] of [[110.2, 104.5], [125.8, 104.5], [110.5, 122.8], [125.5, 122.8], [110.5, 135.8], [125.5, 135.8], [99.8, 120.8], [99.8, 136.2], [129, 104], [129, 136]]) fire(x, z);
  for (const x of [112.5, 123.5]) M.box(x, .1, 102.85, 1.6, 1.9, .1, '#2f7f86').box(x, .9, 102.95, .7, .7, .1, '#f2d27a');
  // guardroom, west: bunks, table, shield rack
  for (const z of [105, 112, 117.5]) { M.box(100.2, 0, z, 2.4, .5, 1.3, WOOD).box(100.2, .5, z, 2.2, .16, 1.1, '#6d8a4a').box(99.4, .66, z, .5, .14, .9, '#f0e6d0'); solid(M, 100.2, z, 2.6, 1.4, .7); }
  M.box(105, 0, 107, 2.6, .85, 1.4, WOOD).box(105, .85, 107, 2.9, .1, 1.7, PLANK).cyl(104.4, .95, 107, .14, .14, .3, 6, GOLD).cyl(105.6, .95, 107.2, .3, .3, .06, 8, '#f6ecd4'); solid(M, 105, 107, 2.8, 1.6, 1); for (const z of [105.6, 108.4]) M.cyl(105, 0, z, .3, .3, .5, 7, WOOD);
  M.box(104.5, 0, 121.6, 4.5, .25, .6, WOOD); for (let i = 0; i < 4; i++) M.box(103 + i, .25, 121.7, .75, .95, .12, i % 2 ? '#c9793f' : '#2f7f86'); solid(M, 104.5, 121.7, 4.6, .8, 1.2);
  // library, west: shelves and a reading table
  const spines = ['#7d2f45', '#3f6f82', '#6d8a4a', '#c99a3d', '#5d4a6e'];
  for (const [x, z, w] of [[103.5, 123.5, 8], [103, 136.6, 7]]) { M.box(x, 0, z, w, 1.9, .7, WOOD); const s = z < 130 ? 1 : -1; for (let i = 0; i < w * 3; i++) for (let j = 0; j < 3; j++) M.box(x - w / 2 + .3 + i * .32, .15 + j * .6, z + s * .3, .24, .32 + (i * 7 + j) % 4 * .04, .22, spines[(i * 3 + j) % 5]); solid(M, x, z, w, .8, 1.9); }
  M.box(104, 0, 131.6, 2.8, .85, 1.5, WOOD).box(104, .85, 131.6, 3.1, .1, 1.8, PLANK).box(103.5, .95, 131.6, .9, .08, .6, '#f6ecd4').cyl(105, .95, 131.4, .07, .07, .25, 5, '#f6ecd4'); F.cyl(105, 1.2, 131.4, .07, 0, .2, 5, '#ffd15c'); solid(M, 104, 131.6, 3, 1.7, 1);
  // kitchen, east: long stove, table, barrels
  M.box(136.2, 0, 109, 1.4, 1.1, 7, IRON).box(136.2, 1.1, 109, 1.5, .1, 7.1, DARK); for (const z of [106.8, 109, 111]) { M.box(135.45, .25, z, .1, .5, 1, '#26201d').cyl(136.2, 1.2, z, .4, .45, .45, 8, z === 109 ? IRON : '#b87a4a'); F.cyl(135.4, .3, z, .16, 0, .42, 5, '#ff7a35'); } holdFlames.push([134.6, 1.3, 109]); solid(M, 136.2, 109, 1.5, 7, 1.2);
  M.box(131.5, 0, 117, 5, .85, 1.5, WOOD).box(131.5, .85, 117, 5.3, .1, 1.8, PLANK); ['#d9a441', '#b4564a', '#6d8a4a', '#f6ecd4', '#c9793f'].forEach((c, i) => M.cyl(129.6 + i * .95, .95, 117 + (i % 2) * .3, .28, .2, .22, 7, c)); solid(M, 131.5, 117, 5.2, 1.7, 1);
  for (const z of [119.4, 121]) { M.cyl(136.2, 0, z, .6, .6, 1.2, 9, PLANK).cyl(136.2, .5, z, .64, .64, .15, 9, IRON); solid(M, 136.2, z, 1.2, 1.2, 1.2); }
  // stair room, east: steps winding up round a post
  M.cyl(134, 0, 131.5, .45, .45, 3.4, 8, STONE); for (let i = 0; i < 13; i++) { const t = -1.6 - i * .42; M.at(134 + Math.sin(t) * 1.35, .14, 131.5 + Math.cos(t) * 1.35, t); M.box(0, 0, 0, .95, .22 + i * .24, 1.9, i % 2 ? STONE : '#bda883'); } M.at(134, .14, 131.5); solid(M, .3, 0, 3.6, 4.4, 1.3);
  M.at(0, .14, 0); M.box(129.6, 0, 125, 1.8, .9, 1, PLANK).box(129.6, .9, 125, 1.9, .12, 1.1, GOLD); solid(M, 129.6, 125, 1.9, 1.1, 1);
  group.add(M.mesh(material)); const f = F.mesh(fireMat); f.castShadow = false; group.add(f); group.visible = false; return group;
}
