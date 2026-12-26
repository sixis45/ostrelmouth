// Mallowreed: the farming village upriver. Places, things to gather, and its geometry.
import * as THREE from 'three';
import { DOORS, KEEPERS } from './rooms.js';

export const MANOR = { x: 60, z: -158 }, POND = { x: -44, z: -118 };
export const LANES = [{ w: 3, p: [[-52, -146], [-84, -146], [-100, -145], [-131, -143]] }, { w: 2.5, p: [[-104, -145], [-111, -126]] }, { w: 2.5, p: [[-108, -145], [-116, -160]] }, { w: 3, p: [[24, -133], [50, -132], [62, -125]] }, { w: 4, p: [[22, -146], [-52, -146]] }, { w: 4, p: [[22, -150], [42, -157], [53, -158]] }, { w: 3.5, p: [[23, -128], [-1, -128]] }, { w: 3, p: [[-30, -146], [-30, -128]] }];
export const LAND_RECT = [-146, 84, -194, -96];
const clear = [[22, -144, 15], [12, -155, 8], [12, -136, 8], [38, -142, 8], [12, -169, 8], [37, -172, 8], [36, -126, 8], [60, -158, 15], [-3, -166, 10], [-60, -152, 10], [-59, -168, 10], [-38, -136, 13], [-38, -163, 15], [-44, -118, 14], [-64, -128, 13], [-4, -128, 9], [66, -124, 12], [31, -147, 4], [-92, -143, 10], [-112, -122, 10], [-117, -164, 10], [-135, -143, 9], [-67, -142, 4]];
export const vacant = (x, z) => !clear.some(c => Math.hypot(x - c[0], z - c[1]) < c[2]) && !NODES.some(n => Math.hypot(x - n.x, z - n.z) < 4);
const tree = (x, z) => ({ kind: 'log', x, z, to: [x + 1.3, z + 1.3], y: 1.5 }), leek = (x, z) => ({ kind: 'leek', x, z, to: [x, z + 1], y: .4 }), ore = (x, z) => ({ kind: 'ore', x, z, to: [x - 1.6, z + .6], y: .7 });
export const NODES = [
  { kind: 'trout', x: -8.6, z: -124.6, to: [-5.5, -126.5], y: -1.3 }, { kind: 'trout', x: -8.6, z: -131.4, to: [-5.5, -129.5], y: -1.3 }, { kind: 'trout', x: -38, z: -118, to: [-34.5, -118.5], y: -1.3 },
  tree(2, -116), tree(7, -110), tree(-33, -111), tree(-34, -125), tree(-56, -112), tree(5, -181), tree(-28, -182), tree(-1, -186),
  ore(66, -119), ore(70, -122), ore(69, -127), ore(65, -130), ore(73, -126),
  ...[0, 1, 2, 3, 4].flatMap(i => [leek(-44.5 + i * 2.6, -138.5), leek(-44.5 + i * 2.6, -134.5)]),
];
// places to make things
export const STATIONS = [
  ...DOORS,
  { station: 'cook', label: 'Cook at the stove', x: 64.6, z: -153.6, y: 1.2, to: [62.8, -153.6] },
  { station: 'cook', label: 'Cook at the hearth', x: 46, z: 19.6, y: .8, to: [46.5, 21.5] },
  { station: 'smith', label: 'Use the anvil', x: -37.4, z: 24.9, y: 1, to: [-37.5, 23.4] },
];
export const VILLAGERS = [
  ...KEEPERS,
  { x: -67.5, z: -142.5, ry: 1.2, id: 'warden', name: 'Sefa, wood warden', shirt: '#4f7f78' },
  { x: 31.5, z: -147.5, ry: -1.2, id: 'trade', name: 'Mab, trader', shirt: '#d9a441' },
  { x: 19.5, z: 27.5, ry: 2.8, id: 'trade', name: 'Corin, trader', shirt: '#7a5a9a' },
  { x: 60.5, z: -122.5, ry: 1.5, id: 'mine', name: 'Una, quarrier', shirt: '#8c8577', line: 'Green flecks mean copper. Hit the rock, not your foot. Ember Yard in the city has an anvil anyone can use.' },
  { x: 61.5, z: -152.5, ry: -Math.PI / 2, id: 'cook', name: 'Perrin, manor cook', shirt: '#e9e2cf' },
  { x: -2.5, z: -126.5, ry: 0, id: 'ferry', name: 'Wilda, ferrykeeper', shirt: '#3f6f82' },
  { x: -42.5, z: 78.5, ry: 0, id: 'ferry2', name: 'Osric, ferry hand', shirt: '#3f6f82' },
  { x: -31.5, z: -141.5, ry: 0, id: 'farmer', name: 'Tansy, farmer', shirt: '#6d8a4a', line: 'Take the leeks that stand up straight. They grow back faster than I can eat them.' },
  { x: 5.5, z: -119.5, ry: -1, id: 'wood', name: 'Hale, woodcutter', shirt: '#b4564a', line: 'Willow is soft and grows like gossip. Cut it down and it is back before you have turned round.' },
  { x: -34.5, z: -121.5, ry: -1.6, id: 'fish', name: 'Brock, angler', shirt: '#7a5a9a', line: 'See the rings on the water? That is trout. Stand still and let them be curious.' },
];

export function buildVillage({ M, G, house, win, solid, Mesher, group, moving, lamps, riverX, flame }) {
  const WOOD = '#5b4032', PLANK = '#9a7450', STONE = '#b9b3a3', THATCH = ['#c2a052', '#b8954a', '#cdae66'], WHITE = '#efe6cf';
  const cot = (x, z, ry, w, d, f, i, o = {}) => house(x, z, ry, w, d, f, { roof: THATCH[i % 3], wall: i % 2 ? WHITE : '#e6cfa4', up: .2, ...o });
  cot(12, -136, Math.PI / 2, 7, 6, 1, 0); cot(12, -155.5, Math.PI / 2, 8, 6.4, 2, 1); cot(36, -126, -Math.PI / 2, 7, 6, 1, 2); cot(39, -142, -Math.PI / 2, 8.5, 6.5, 2, 1);
  cot(12, -169, Math.PI / 2, 7, 6, 1, 2); cot(37, -172, -Math.PI / 2, 7.5, 6, 2, 0);
  cot(-60, -152, Math.PI / 2, 9, 7, 2, 1); cot(-59, -168, Math.PI / 2, 10, 8, 2, 1, { wall: '#9c5a45', roof: '#6b5a4a', side: true });
  // watermill, wheel dipping into the river
  cot(-3.2, -166, 0, 8.4, 7, 2, 0, { wall: STONE, side: false });
  {
    const W = new Mesher(); W.box(0, -.2, 0, 2.6, .4, .4, WOOD);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, p = (r, t, x) => [x, Math.cos(t) * r, Math.sin(t) * r]; for (const x of [-.7, .7]) { W.quad(p(2.9, a, x), p(2.9, b, x), p(2.5, b, x), p(2.5, a, x), PLANK, [x * .5, 0, 0]); W.quad(p(2.6, a, x), p(2.6, a + .06, x), [x, 0, .1], [x, 0, 0], WOOD, [x * .5, 0, 0]); } W.quad(p(3.2, a, -.7), p(3.2, a, .7), p(2.3, a, .7), p(2.3, a, -.7), PLANK, [0, Math.cos(a - .3) * 3, Math.sin(a - .3) * 3]); }
    const m = W.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.set(-9.2, .6, -166); group.add(m); moving.wheel = m;
  }
  // well in the middle
  M.at(28.5, 0, -143); M.cyl(0, -.2, 0, 1.3, 1.25, 1.1, 10, STONE).cyl(0, .8, 0, .95, .95, .12, 10, '#26404a'); for (const s of [-1, 1]) M.box(s * 1.1, 0, 0, .18, 2.7, .18, WOOD); M.roof(0, 2.6, 0, 2.8, .9, 1.9, THATCH[0], WOOD, .15).cyl(0, 1.3, 0, .22, .26, .4, 7, PLANK); solid(M, 0, 0, 2.6, 2.6, 2);
  // signpost
  M.at(20, 0, -122.5, 0); M.box(0, 0, 0, .2, 2.8, .2, WOOD).box(.7, 2.1, 0, 1.6, .42, .12, PLANK).box(-.7, 1.5, 0, 1.6, .42, .12, PLANK); solid(M, 0, 0, .3, .3, .1);
  // fences
  const fence = (x0, z0, x1, z1) => {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 2.4)), ry = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i <= n; i++) M.at(x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, ry).box(0, 0, 0, .18, 1.15, .18, WOOD);
    M.at((x0 + x1) / 2, 0, (z0 + z1) / 2, ry); for (const y of [.4, .82]) M.box(0, y, 0, l, .13, .08, PLANK); solid(M, 0, 0, l, .2, .9);
  };
  const pen = (a, b, c, d) => { fence(a, c, b, c); fence(a, d, b, d); fence(a, c, a, d); fence(b, c, b, d); };
  pen(-48, -28, -172, -154); fence(-47, -140.8, -34, -140.8); fence(-47, -131.5, -31, -131.5); fence(-47, -140.8, -47, -131.5);
  M.at(-38, 0, -169); M.box(0, 0, 0, 3, .5, .8, WOOD).box(0, .45, 0, 2.7, .1, .55, '#5fa0a8'); // trough
  M.at(-44, 0, -140); for (let i = 0; i < 5; i++) for (const z of [1.5, 5.5]) M.box(-.5 + i * 2.6, -.05, z, 2, .16, 1.5, '#6b4a34');
  // wheat
  for (let i = 0; i < 190; i++) { const c = i % 14, r = Math.floor(i / 14); M.at(-71 + c + (r % 2) * .4, 0, -137 + r * 1.35, i); M.cyl(0, 0, 0, .05, .3, .95, 5, i % 3 ? '#d9b95c' : '#c9a548').cyl(0, .95, 0, .3, .05, .35, 5, '#e6cb78'); }
  for (const [x, z] of [[-52, -160], [-51.6, -162], [-52.5, -164]]) { M.at(x, 0, z, x); M.cyl(0, 0, 0, .8, .8, 1.3, 9, '#d9b95c'); solid(M, 0, 0, 1.4, 1.4, 1); }
  M.at(-66.5, 0, -115); M.box(0, 0, 0, .15, 2.4, .15, WOOD).box(0, 1.5, 0, 2, .15, .15, WOOD).box(0, 1.05, 0, .8, .8, .35, '#7a5a9a').cyl(0, 1.95, 0, .28, .28, .45, 7, '#e6cb78').cyl(0, 2.4, 0, .55, .1, .4, 8, '#8b6846'); // scarecrow
  // ferry landings: planks and a flat boat at each end
  for (let x = -6.5; x < -1; x++) M.at(0, 0, 0).box(x, -.15, -128, .92, .27, 4, x % 2 ? PLANK : '#8b6846');
  for (const x of [-6.4, -3]) for (const s of [-1, 1]) M.at(0, 0, 0).cyl(x, -5, -128 + s * 1.9, .18, .18, 6, 6, WOOD);
  const boat = (x, z, ry) => {
    const B = new Mesher(); B.box(0, -.5, 0, 2.6, .6, 6, '#7a4b38', 1.12).box(0, .1, 0, 2.6, .06, 5.8, PLANK); for (const s of [-1, 1]) B.box(s * 1.35, .1, 0, .16, .45, 6.3, WOOD).box(0, .1, s * 1.6, 2.4, .4, .5, PLANK); B.cyl(1.1, .1, 2.4, .07, .07, 3.4, 5, WOOD).box(1.1, 2.7, 2.75, .28, .4, .28, '#ffd15c');
    const m = B.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.set(x, -.95, z); m.rotation.y = ry; group.add(m); moving.ships.push(m);
  };
  moving.ships ??= []; boat(-9.3, -128, 0); boat(-48.2, 84, 0);
  // Thornwood: warning post, thieves' camp, Mossjaw's hollow
  M.at(-79, 0, -148.6, .3); M.box(0, 0, 0, .2, 2.2, .2, WOOD).box(0, 1.5, .12, 1.5, .7, .1, '#b4564a').cyl(0, 2.2, 0, .3, 0, .5, 4, '#f0e4c4'); solid(M, 0, 0, .3, .3, .1);
  for (const [x, z, r] of [[-122, -167, .6], [-113, -169, -.5]]) { M.at(x, 0, z, r); M.roof(0, 0, 0, 3.6, 2.2, 3.2, '#6b6a4a', '#4a4a36', .1); solid(M, 0, 0, 3.6, 3.2, 2); }
  M.at(-117, 0, -164); for (let i = 0; i < 8; i++) M.cyl(Math.sin(i * .785) * .8, 0, Math.cos(i * .785) * .8, .22, .16, .25, 5, STONE); flame(-117, .1, -164); solid(M, 0, 0, 1.6, 1.6, .4);
  M.at(-114.2, 0, -161); M.box(0, 0, 0, 1.2, .8, .8, PLANK).box(0, .8, 0, 1.25, .1, .85, WOOD); solid(M, 0, 0, 1.2, .8, .9);
  for (let i = 0; i < 11; i++) { const t = -2.1 + i * .42 - 1.57; M.at(-135 + Math.cos(t + 1.57 + Math.PI / 2) * 8, 0, -143 + Math.sin(t + 1.57 + Math.PI / 2) * 8, i); if (-135 + 0 < 0 && M.o[0] > -130) continue; M.cyl(0, -.3, 0, 1.3, .6, 2 + (i % 3) * .8, 6, i % 2 ? '#7d7a68' : '#6d6a5a').cyl(0, 1.7 + (i % 3) * .8, 0, .62, .4, .2, 6, '#5f7a45'); solid(M, 0, 0, 2, 2, 2); }
  // reeds and flowers
  for (let i = 0; i < 60; i++) { const t = i * 2.4, r = 9.1 + (i % 5) * .35; if (Math.abs(Math.sin(t / 2)) > .97) continue; const x = POND.x + Math.cos(t) * r, z = POND.z + Math.sin(t) * r; if (x > -36.5 && Math.abs(z + 118) < 3) continue; M.at(x, -.5, z); M.cyl(0, 0, 0, .09, .04, 1.5 + (i % 3) * .3, 4, '#6f8f4a'); if (i % 3 === 0) M.cyl(0, 1.5, 0, .1, .1, .35, 5, '#6e4a34'); }
  for (let i = 0; i < 70; i++) { const x = 14 + (i * 37 % 60), z = -190 + (i * 53 % 90); if (!vacant(x, z)) continue; M.at(x, 0, z); M.cyl(0, 0, 0, .04, .16, .4, 5, ['#e8615a', '#f3c04d', '#d886b5', '#f6ecd4'][i % 4]); }
  for (const [x, z] of [[25.5, -134], [18.5, -149], [44, -154], [1, -130.6], [-14, -143.4 - 5], [-28, -143.4], [25.5, -118], [27, -104]]) { M.at(x, 0, z); G.at(x, 0, z); M.cyl(0, 0, 0, .16, .1, 2.4, 5, WOOD).cyl(0, 2.95, 0, .36, 0, .35, 6, WOOD); G.cyl(0, 2.4, 0, .17, .26, .55, 6, '#ffd58a'); lamps.push([x, 2.7, z]); solid(M, 0, 0, .3, .3, .1); }

  // things to gather, each its own mesh so it can vanish and grow back
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const n of NODES) {
    if (n.kind === 'trout') { const g = new THREE.Group(); for (const r of [.35, .8]) g.add(new THREE.Mesh(new THREE.RingGeometry(r, r + .1, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d9f0ea', transparent: true, opacity: .8 }))); g.position.set(n.x, -1.12, n.z); group.add(g); n.mesh = g; continue; }
    const B = new Mesher();
    if (n.kind === 'log') { M.at(n.x, 0, n.z); M.cyl(0, 0, 0, .5, .42, .55, 7, WOOD).cyl(0, .55, 0, .4, .4, .03, 7, '#d9b98a'); solid(M, 0, 0, .9, .9, .1); B.cyl(0, .5, 0, .42, .3, 2.6, 7, WOOD).cyl(0, 2.7, 0, 1.1, 2.1, 1, 8, '#8fa85a').cyl(0, 3.7, 0, 2.1, .5, 1.3, 8, '#9db566'); for (let i = 0; i < 11; i++) { const t = i * Math.PI * 2 / 11; B.cyl(Math.cos(t) * 1.95, 1.1 + (i % 3) * .3, Math.sin(t) * 1.95, .12, .42, 2.5 - (i % 3) * .3, 5, i % 2 ? '#8fa85a' : '#7f9a50'); } }
    else if (n.kind === 'ore') { M.at(n.x, 0, n.z, n.x); M.cyl(0, -.2, 0, 1.15, .9, .45, 7, '#7d786c'); solid(M, 0, 0, 1.6, 1.6, .3); B.cyl(0, .1, 0, 1.05, .55, 1.25, 7, '#8c8577', n.x); for (let i = 0; i < 6; i++) { const t = i * 1.05 + n.x; B.cyl(Math.cos(t) * .72, .45 + (i % 3) * .25, Math.sin(t) * .72, .17, .1, .22, 5, i % 2 ? '#4fa08a' : '#c98a4a'); } }
    else B.cyl(0, 0, 0, .12, .12, .3, 6, '#f6f0dc').cyl(0, .3, 0, .12, .34, .5, 5, '#5f9a5a');
    const m = B.mesh(mat); m.position.set(n.x, n.kind === 'leek' ? .1 : 0, n.z); group.add(m); n.mesh = m;
  }

  // animals
  const make = f => { const B = new Mesher(); f(B); return B.mesh(mat); }, beasts = moving.beasts = [];
  const sheep = make(B => { B.box(0, .5, 0, .85, .75, 1.25, '#f0e9d8', .85).box(0, .85, .8, .4, .45, .45, '#4b3f3a').box(0, 1.25, .75, .42, .14, .3, '#f0e9d8'); for (const x of [-.26, .26]) for (const z of [-.4, .4]) B.box(x, 0, z, .15, .52, .15, '#4b3f3a'); });
  const hen = make(B => B.box(0, .22, 0, .3, .32, .45, '#c97f4a', .8).box(0, .5, .2, .17, .26, .17, '#c97f4a').box(0, .74, .2, .06, .1, .15, '#c0392b').box(0, .58, .32, .07, .07, .1, '#f3c04d').box(-.08, 0, 0, .05, .24, .05, '#d9a441').box(.08, 0, 0, .05, .24, .05, '#d9a441'));
  const duck = make(B => B.box(0, 0, 0, .34, .26, .6, '#e8e2d0', .8).box(0, .22, .24, .2, .3, .2, '#3f7a5a').box(0, .33, .4, .12, .07, .16, '#e0a03a'));
  const herd = (proto, n, x0, x1, z0, z1, y, pace) => { for (let i = 0; i < n; i++) { const m = proto.clone(); m.position.set(x0 + (x1 - x0) * ((i * .37 + .2) % 1), y, z0 + (z1 - z0) * ((i * .61 + .1) % 1)); m.rotation.y = i * 2; group.add(m); beasts.push({ m, box: [x0, x1, z0, z1], pace, wait: i, y }); } };
  herd(sheep, 7, -46.5, -29.5, -167.5, -155.5, 0, .7); herd(hen, 7, -52.5, -48.5, -158, -149.5, 0, 1.2); herd(duck, 4, -47, -41, -121, -115, -1.45, .6);
}
export function fitManor({ M, F, solid, flames, room: { x: X, z: Z } }) {
  const WOOD = '#5b4032', PLANK = '#9a7450', DARK = '#6d6257', IRON = '#3b4046';
  // kitchen on the right, dining hall on the left
  M.box(1, .1, -3.2, .25, 1.2, 4.2, WOOD); solid(M, 1, -3.2, .25, 4.2, 1.3);
  M.box(4.4, .1, -4.8, 2.6, 1.1, 1, IRON).box(4.4, 1.2, -4.8, 2.7, .1, 1.1, DARK).box(4.4, .3, -4.28, .9, .5, .08, '#26201d').cyl(3.8, 1.3, -4.8, .34, .38, .4, 8, '#b87a4a').cyl(5, 1.3, -4.8, .28, .28, .25, 8, IRON); solid(M, 4.4, -4.8, 2.6, 1.2, 1.4);
  for (const x of [4.15, 4.4, 4.65]) F.cyl(x, .32, -4.2, .1, 0, .36, 5, '#ff7a35');
  M.box(3.4, .1, 1.6, 3.4, .85, 1.3, WOOD).box(3.4, .95, 1.6, 3.7, .12, 1.6, PLANK).cyl(2.4, 1.07, 1.5, .3, .22, .16, 8, '#f6ecd4').cyl(3.3, 1.07, 1.8, .2, .28, .24, 7, '#b4564a').box(4.4, 1.07, 1.5, .8, .06, .5, '#c9a24e'); solid(M, 3.4, 1.6, 3.6, 1.5, 1.1);
  M.box(7, .1, -1.6, .5, 1.8, 3, WOOD); for (let i = 0; i < 5; i++) M.cyl(6.65, i % 2 ? .7 : 1.3, -2.7 + i * .55, .18, .15, .32, 7, ['#c9b48f', '#b4564a', '#6d8a4a'][i % 3]); solid(M, 7, -1.6, .8, 3, 1.8);
  M.box(-3.6, .15, .2, 6, .03, 3.6, '#4a6f82').box(-3.6, .1, .2, 4.4, .8, 1.3, WOOD).box(-3.6, .9, .2, 4.8, .12, 1.6, PLANK); solid(M, -3.6, .2, 4.8, 1.6, 1.1);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) M.box(-5.3 + i * 1.15, .1, .2 + s * 1.5, .5, .5, .5, WOOD).cyl(-5.3 + i * 1.15, 1.02, .2 + s * .5, .22, .24, .04, 8, '#f6ecd4');
  for (const x of [-4.6, -2.6]) { M.cyl(x, 1.02, .2, .07, .07, .25, 5, '#f6ecd4'); F.cyl(x, 1.27, .2, .06, 0, .17, 5, '#ffd15c'); flames.push([X - .2, 1.4, Z + x]); }
  M.box(-4, .1, -5, 3, 1.1, .6, WOOD).box(-4, 1.2, -5, 3.1, .08, .7, PLANK); solid(M, -4, -5, 3, .8, 1.2); flames.push([X + 4.2, 1.1, Z + 4.4]);
}
