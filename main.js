// Hasarock: light, townsfolk, camera and controls.
import * as THREE from 'three';
import { buildCity, buildGrid, ground, route, nearestOpen, mid, cell, shut, tops, leaves, PLACES, spots, lamps, flames, rnd, N, HALF, Mesher, openRoom, roomAt, villageSpots } from './city.js';
import { NODES, VILLAGERS, STATIONS } from './village.js';
import { HOLD, inHold, holdFlames } from './rooms.js';
import { startGame } from './quest.js';
import { startFight } from './fight.js';
import { play, setTune } from './music.js';

const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('load').textContent = 'This page needs WebGL, and this browser has it turned off.'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .5, 1400);
scene.fog = new THREE.Fog('#ffffff', 160, 640);

const { group, hold, lids, moving, glowMat } = buildCity(); scene.add(group, hold); buildGrid(); renderer.setClearColor('#1d1916'); openRoom(-1);

/* ---------- sky, water, light ---------- */
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { hi: { value: new THREE.Color() }, lo: { value: new THREE.Color() }, night: { value: 0 } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 hi,lo;uniform float night;
    void main(){vec3 d=normalize(p);vec3 c=mix(lo,hi,smoothstep(0.,.5,d.y));vec3 g=floor(d*150.);float s=fract(sin(dot(g,vec3(12.9,78.2,37.7)))*43758.5);
    c+=step(.9975,s)*night*smoothstep(.05,.3,d.y)*.8;gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); scene.add(sky);
const waterGeo = new THREE.PlaneGeometry(1500, 1500, 150, 150); waterGeo.rotateX(-Math.PI / 2);
const tide = { value: 0 }, waterMat = new THREE.MeshPhongMaterial({ color: '#2f93a0', transparent: true, opacity: .86, flatShading: true, shininess: 60, specular: '#7a8a80' });
waterMat.onBeforeCompile = s => { s.uniforms.tide = tide; s.vertexShader = 'uniform float tide;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.y+=sin(position.x*.35+tide)*.12+sin(position.z*.27+position.x*.13+tide*1.3)*.13;'); };
const water = new THREE.Mesh(waterGeo, waterMat); water.position.y = -1.5; water.receiveShadow = true; scene.add(water);

const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#fff', '#8a7a58', 1); scene.add(sun, sun.target, hemi);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0012; sun.shadow.normalBias = .12;
const bulbs = Array.from({ length: 4 }, () => { const l = new THREE.PointLight('#ffb35c', 0, 17, 1.4); scene.add(l); return l; });
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,205,120,.9)'); r.addColorStop(.25, 'rgba(255,175,85,.35)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const geo = new THREE.BufferGeometry().setFromPoints([...lamps, ...flames].map(p => new THREE.Vector3(...p)));
  const m = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false });
  m.points = new THREE.Points(geo, m); scene.add(m.points); return m;
})();
const beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, 9, 90, 12, 1, true).translate(0, -45, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
beam.position.set(60, 23, 113); scene.add(beam);

const KEYS = [ // hour, sky top, horizon, sun colour, sun strength, ambient strength
  [0, '#0b1a3a', '#27406a', '#8fb0ff', .7, .75], [5, '#17294f', '#4d5a82', '#8fb0ff', .6, .8], [6.5, '#5b86b8', '#f5b48c', '#ffb27a', 1.8, 1.2], [9, '#4f9bd0', '#cfe6e6', '#fff0d2', 3, 1.7],
  [15, '#4696cf', '#d3e8e4', '#fff1d6', 3.1, 1.7], [18, '#5a86b5', '#f8c48c', '#ffb66e', 2.6, 1.35], [19.5, '#3b4a7d', '#e98a72', '#ff8a5c', 1.2, 1], [21, '#14244a', '#3a4b78', '#8fb0ff', .65, .8], [24, '#0b1a3a', '#27406a', '#8fb0ff', .7, .75]];
let hour = 16.8, night = 0; const A = new THREE.Color(), B = new THREE.Color(), sunDir = new THREE.Vector3();
function setHour(h) {
  hour = h; let i = 1; while (KEYS[i][0] < h) i++;
  const a = KEYS[i - 1], b = KEYS[i], t = (h - a[0]) / (b[0] - a[0]), col = k => A.set(a[k]).lerp(B.set(b[k]), t);
  sky.material.uniforms.hi.value.copy(col(1)); sky.material.uniforms.lo.value.copy(col(2)); scene.fog.color.copy(A);
  hemi.color.set('#ffffff').lerp(A, .35); sun.color.copy(col(3)); sun.intensity = mix(a[4], b[4], t); hemi.intensity = mix(a[5], b[5], t);
  night = h < 12 ? clamp((7 - h) / 1.5, 0, 1) : clamp((h - 18) / 1.8, 0, 1); sky.material.uniforms.night.value = night;
  const day = h > 5.8 && h < 20, s = day ? (h - 5.8) / 14.2 * Math.PI : 1.1;
  sunDir.set(Math.cos(s) * .9, Math.max(.22, Math.sin(s)), .5).normalize();
  waterMat.color.set('#2f93a0').lerp(B.set('#1d4a68'), night);
  glowMat.color.setScalar(1).lerp(B.set('#5b7580'), 1 - Math.max(night, .12)); halo.opacity = night; beam.material.opacity = night * .16;
  const m = Math.floor(h * 60 + .01) % 1440, hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0');
  $('clock').textContent = `${hh}:${mm}`; $('time').value = h; $('time').setAttribute('aria-valuetext', `${hh}:${mm}`);
  for (const q of moving.hands) q.h.rotation.z = -(q.hour ? h / 12 : h % 1) * Math.PI * 2;
}

/* ---------- people: one set of boxes, instanced ---------- */
const NAMES = ['Osk', 'Merrin', 'Tolly', 'Bexa', 'Harl', 'Junip', 'Sorrel', 'Wend', 'Pim', 'Dagna', 'Ives', 'Rook'];
const LINES = ['The mill is loud when the wind turns.', 'Eel pie today. Eel pie every day.', 'Walk the mole at dusk, the lamps come on one by one.', 'My cousin fell in the river again.', 'Three towers up there and not one has a decent chair.', 'The clock runs on whatever hour you tell it.', 'Mind the crates by the crane.', 'They say the dome opens on clear nights.', 'Best cloth on the coast, right by the bridge.', 'The abbey bells and the market bell never agree.', "I'm only here for the pears.", 'A ship from the south came in this morning.'];
// people who stay put in the inn: place, facing, seated or not
const REGULARS = [
  { x: 47.6, z: 31.4, ry: -Math.PI / 2, name: 'Hobb, innkeeper', line: 'Welcome to the Eel. Pie is hot, ale is not. Sit anywhere.' },
  { x: 43.6, z: 20.6, ry: -.5, name: 'Linnet, lute player', line: 'I know two tunes. You are hearing the fast one.', lute: true },
  { x: 42.4, z: 22.65, ry: -Math.PI / 2 + 1.57, sit: true, name: 'Garrick', line: 'I only came in to get out of the rain. That was in spring.' },
  { x: 42.4, z: 31.05, ry: Math.PI, sit: true, name: 'Odda', line: 'The stairs creak, the beds creak, and so do I.' },
  { x: 48.2, z: 25.35, ry: 0, sit: true, name: 'Fenn', line: 'Never ask what is in the eel pie. It is eel.' },
];
VILLAGERS.forEach(v => { v.fixed = v.greets = true; REGULARS.push(v); });
REGULARS[0].greets = true;
const FOLK = 10, COUNT = 56 + FOLK + REGULARS.length, people = [];
const PARTS = { leg: [.2, .75, .24], torso: [.62, .8, .36], arm: [.17, .72, .2], head: [.4, .42, .4], hair: [.46, .2, .46], hem: [.68, .34, .44] };
const rig = {}, dummy = new THREE.Object3D(), root = new THREE.Matrix4(), out = new THREE.Matrix4();
for (const [k, s] of Object.entries(PARTS)) {
  const g = new THREE.BoxGeometry(...s); if (k === 'leg' || k === 'arm') g.translate(0, -s[1] / 2, 0);
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), COUNT * (k === 'leg' || k === 'arm' ? 2 : 1)); m.castShadow = true; m.frustumCulled = false; scene.add(m); rig[k] = m;
}
const choose = a => a[Math.floor(rnd() * a.length)];
for (let i = 0; i < COUNT; i++) {
  const home = i > 55 ? villageSpots : spots, s = i ? choose(home) : [23, -132], c = mid(nearestOpen(...s));
  people.push({ home, x: c[0], z: c[1], y: 0, ry: rnd() * 6, path: [], wait: rnd() * 6, step: 0, pace: i ? 1.5 + rnd() * .8 : 6.5, going: 0, name: NAMES[i % 12], line: LINES[i % 12], size: i ? .92 + rnd() * .16 : 1.05 });
  const top = i ? choose(['#b4564a', '#3f6f82', '#6d8a4a', '#d9a441', '#7a5a9a', '#c9b48f', '#4f7f78']) : '#ff6f52', trousers = i ? choose(['#4b3a34', '#5a5648', '#3b4a5c']) : '#26404a', skin = choose(['#f0c39c', '#c98d62', '#8a5a3c', '#e3ac82', '#6b4430']);
  const set = (k, j, c) => rig[k].setColorAt(j, A.set(c));
  set('torso', i, top); set('hem', i, i ? top : '#ffcf5c'); set('head', i, skin); set('hair', i, i ? choose(['#2f2420', '#6b4226', '#c99a3d', '#a8553a', '#8c8577', '#2f7f86']) : '#1f6f78');
  for (const q of [0, 1]) { set('leg', i * 2 + q, trousers); set('arm', i * 2 + q, top); }
}
REGULARS.forEach((r, i) => Object.assign(people[COUNT - REGULARS.length + i], r, { fixed: true }));
for (const p of people) if (p.shirt) { const i = people.indexOf(p); for (const [k, j] of [['torso', i], ['hem', i], ['arm', i * 2], ['arm', i * 2 + 1]]) rig[k].setColorAt(j, A.set(p.shirt)); }
const me = people[0];
function put(k, j, x, y, z, rx = 0) { dummy.position.set(x, y, z); dummy.rotation.set(rx, 0, 0); dummy.updateMatrix(); rig[k].setMatrixAt(j, out.multiplyMatrices(root, dummy.matrix)); }
// what you carry once you have forged it
const gear = f => { const B = new Mesher(); f(B); const m = B.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; m.frustumCulled = m.visible = false; scene.add(m); return m; };
const blade = gear(B => B.box(0, -.76, .1, .1, .1, .3, '#5b4032').box(0, -.82, .28, .34, .22, .08, '#c99a3d').box(0, -.77, .85, .05, .13, 1.1, '#d08a55')), blade2 = gear(B => B.box(0, -.76, .1, .1, .1, .3, '#3f6f82').box(0, -.82, .28, .42, .22, .08, '#e6bd4e').box(0, -.78, .95, .05, .16, 1.3, '#b9d2dc')), guard2 = gear(B => B.box(.16, -1, 0, .1, 1, .85, '#8fa8b2').box(.22, -.7, 0, .06, .5, .16, '#3f6f82')), guard = gear(B => B.box(.16, -.95, 0, .09, .85, .75, '#c9793f').box(.21, -.65, 0, .06, .22, .22, '#f2d27a'));
function pose(p, i) {
  const s = Math.sin(p.step) * .75 * p.going, bob = Math.abs(Math.cos(p.step)) * .06 * p.going, S = p.size;
  root.makeRotationY(p.ry).scale(dummy.scale.set(S, S, S)); dummy.scale.set(1, 1, 1); root.setPosition(p.x, p.y + bob, p.z);
  const l = p.sit ? -1.5 : s, a = p.work ? -1.3 + Math.sin(p.step * 1.6) * .55 : p.lute ? -1.05 - Math.sin(p.step * 2) * .16 : p.sit ? -.75 : 0;
  put('leg', i * 2, -.16, .76, 0, l); put('leg', i * 2 + 1, .16, .76, 0, p.sit ? l : -s); put('arm', i * 2, -.4, 1.5, 0, a || -s); if (!i) { blade.matrix.copy(out); blade2.matrix.copy(out); } put('arm', i * 2 + 1, .4, 1.5, 0, p.lute ? -1.2 : p.guard ? -.9 : a || s); if (!i) { guard.matrix.copy(out); guard2.matrix.copy(out); }
  put('torso', i, 0, 1.13, 0); put('hem', i, 0, .78, 0); put('head', i, 0, 1.76, 0); put('hair', i, 0, 1.99, -.03);
}
function turn(p, a, dt, k = 10) { const d = Math.atan2(Math.sin(a - p.ry), Math.cos(a - p.ry)); p.ry += d * Math.min(1, dt * k); }
function follow(p, dt) {
  let left = p.pace * dt, moved = false;
  while (left > 0 && p.path.length) {
    const [tx, tz] = p.path[0], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (d <= left) { p.x = tx; p.z = tz; left -= d; p.path.shift(); } else { p.x += dx / d * left; p.z += dz / d * left; left = 0; turn(p, Math.atan2(dx, dz), dt); }
    moved = true;
  }
  return moved;
}

/* ---------- camera ---------- */
let indoors = -1, outside = [17, .42], mode = 'view', hintTimer, walked = false;
const goal = { x: 8, y: 6, z: 2, yaw: .55, pitch: .52, dist: 185 }, eye = { ...goal };
const FAR = { x: 8, y: 6, z: 2, dist: 185, pitch: .52 };
let boom = 1, lift = 0, idle = !still;
function setMode(m) {
  mode = m; document.body.dataset.mode = m; $('walk').textContent = m === 'walk' ? 'See the whole city' : 'Start walking';
  $('hint').textContent = m === 'walk' ? (matchMedia('(pointer:coarse)').matches ? 'Tap to walk. Tap people, trees and ripples to use them. Drag to look around.' : 'Click or WASD to walk. Click people, trees and ripples to use them, or press E. Drag to look around.') : 'Drag to turn the city. Scroll or pinch to zoom. Pick a place to go closer.';
  $('hint').hidden = false; clearTimeout(hintTimer); hintTimer = setTimeout(() => $('hint').hidden = true, 12000);
  if (m === 'walk') { Object.assign(goal, { dist: 17, pitch: .42 }); if (!walked) goal.yaw = Math.round(goal.yaw / 6.2832) * 6.2832; walked = true; } else { Object.assign(goal, FAR); goal.dist = fit(); }
}
const fit = () => 185 * Math.max(1, Math.min(1.7, 1.15 / cam.aspect));
function goTo(p) {
  idle = false; tell(p.name, p.say);
  if (mode === 'walk') { arrive = null; fight.stop(); if (inHold(me.x, me.z)) { tell('Threehorn Hold', 'Go out through the front door first.'); return; } me.path = route(me.x, me.z, ...p.to); marker(...(me.path.at(-1) || [me.x, me.z])); }
  else Object.assign(goal, { x: p.x, z: p.z, y: ground(...p.to) + p.h * .4, dist: p.far || 34 + p.h * 1.1, pitch: .38 });
}
let tellTimer; function tell(who, what) { $('who').textContent = who; $('what').textContent = what; $('note').hidden = false; clearTimeout(tellTimer); tellTimer = setTimeout(() => $('note').hidden = true, 7000); }

const ring = new THREE.Mesh(new THREE.RingGeometry(.45, .7, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff6f52', transparent: true, depthWrite: false })); ring.visible = false; scene.add(ring);
const keys = new Set();
// walk somewhere, then do something on arrival
const P = new THREE.Vector3(); let arrive = null;
function walkTo([x, z], then) { me.path = route(me.x, me.z, x, z); arrive = then; if (me.path.length) marker(...me.path.at(-1)); }
let fight = null;
const project = (x, y, z) => { P.set(x, y, z).project(cam); return [(P.x + 1) / 2 * innerWidth, (1 - P.y) / 2 * innerHeight, P.z < 1 && Math.abs(P.x) < 1.1 && Math.abs(P.y) < 1.1]; };
const fade = then => { $('fade').classList.add('on'); setTimeout(() => { then(); me.path = []; arrive = null; Object.assign(eye, { x: me.x, y: 1.7, z: me.z }); $('fade').classList.remove('on'); }, still ? 0 : 700); };
function dress(c) { for (const [k, j] of [['torso', 0], ['arm', 0], ['arm', 1]]) { rig[k].setColorAt(j, A.set(c)); rig[k].instanceColor.needsUpdate = true; } }
function door(kind) {
  if (kind === 'look') { setMode('view'); Object.assign(goal, { x: 67, y: 44, z: -44, dist: 30, pitch: .3, yaw: -2.3 + Math.PI * 2 * Math.round((eye.yaw + 2.3) / 6.2832) }); Object.assign(eye, goal, { dist: 60 }); idle = !still; tell('The high tower', 'The whole city, from the top step. Press Start walking to go back down.'); return; }
  const [x, z] = kind === 'enter' ? HOLD.door : HOLD.outside;
  fade(() => { me.x = x; me.z = z; me.ry = kind === 'enter' ? Math.PI : -Math.PI / 2; goal.yaw = eye.yaw = kind === 'enter' ? 0 : Math.PI / 2; tell(kind === 'enter' ? 'Threehorn Hold' : 'The courtyard', kind === 'enter' ? 'Throne hall ahead, guards and books to the left, kitchen and tower stairs to the right.' : 'The city lies down the hill.'); });
}
const game = startGame({
  dress, door,
  calm: () => fight?.stop(), foe: () => fight?.near(), eat: k => fight?.use(k),
  walkTo, focus: () => canvas.focus({ preventScroll: true }), cheer: () => { ring.userData.cheer = 1; },
  swing: n => turn(me, Math.atan2(n.x - me.x, n.z - me.z), .02),
  sail(x, z, where) { $('fade').classList.add('on'); setTimeout(() => { const c = mid(nearestOpen(x, z)); me.x = c[0]; me.z = c[1]; me.path = []; arrive = null; Object.assign(eye, { x: me.x, y: 1.7, z: me.z }); goal.yaw = eye.yaw = z > 0 ? 0 : 1.57 * -1; $('fade').classList.remove('on'); tell(where, 'You step off the ferry.'); }, still ? 0 : 700); },
});
fight = startFight({ scene, me, game, project, fade, stopWalk: () => { me.path = []; arrive = null; }, walking: () => me.path.length > 0 || keys.size > 0, look: (x, z, dt) => turn(me, Math.atan2(x - me.x, z - me.z), dt) });
function marker(x, z) { ring.position.set(x, ground(x, z) + .12, z); ring.visible = true; ring.userData.t = 0; }

/* ---------- input ---------- */
const touches = new Map(); let travel = 0, pinch = 0;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 1) travel = 0; else travel = 99; pinch = 0; idle = false; canvas.focus({ preventScroll: true }); });
canvas.addEventListener('pointermove', e => {
  const t = touches.get(e.pointerId); if (!t) return; const dx = e.clientX - t[0], dy = e.clientY - t[1]; touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (touches.size === 1) { travel += Math.abs(dx) + Math.abs(dy); if (travel > 6) { goal.yaw -= dx * .006; goal.pitch = clamp(goal.pitch + dy * .005, .12, 1.45); } }
  else { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; }
});
const end = e => { if (touches.delete(e.pointerId) && e.type === 'pointerup' && travel <= 6 && !touches.size) tap(e.clientX, e.clientY); };
canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
const zoom = k => { goal.dist = clamp(goal.dist * k, mode === 'walk' ? 5 : 22, mode === 'walk' ? 45 : 330); };
canvas.addEventListener('wheel', e => { e.preventDefault(); idle = false; zoom(Math.exp(clamp(e.deltaY, -120, 120) * .0014)); }, { passive: false });
const MOVE = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /SELECT|INPUT/.test(e.target.tagName)) return; if (e.code === 'Escape' && game.talking) { game.close(); return; } if (e.code === 'KeyE' && mode === 'walk' && !e.repeat) { game.use(); return; } if (MOVE[e.code] || e.code.startsWith('Arrow')) { e.preventDefault(); keys.add(e.code); idle = false; if (MOVE[e.code] && mode === 'view') setMode('walk'); } });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tap(cx, cy) {
  if (mode !== 'walk') return;
  const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); ray.setFromCamera(ndc, cam);
  let who = null, best = 1.1;
  for (const p of people.slice(1)) { if (roomAt(p.x, p.z) !== indoors) continue; const d = ray.ray.distanceToPoint(P.set(p.x, p.y + 1.1, p.z)); if (d < best && Math.hypot(p.x - me.x, p.z - me.z) < 40) { best = d; who = p; } }
  if (who) {
    if (!who.fixed) { who.path = []; who.wait = 6; who.face = 6; }
    const speak = () => who.id ? game.talk(who) : tell(who.name, who.line), path = route(me.x, me.z, who.x, who.z);
    if (Math.hypot(who.x - me.x, who.z - me.z) < 3) { me.path = []; speak(); } else { path.length > 1 && path.pop(); me.path = path; arrive = speak; } return;
  }
  const foe = fight.pick(ray.ray, P); if (foe) { arrive = null; fight.attack(foe); return; }
  let thing = null, reach = 1.7; for (const n of [...NODES, ...STATIONS]) { const d = ray.ray.distanceToPoint(P.set(n.x, n.y, n.z)) / (n.kind === 'leek' ? .5 : 1); if (d < reach && Math.hypot(n.x - me.x, n.z - me.z) < 45) { reach = d; thing = n; } }
  if (thing) { game.work(thing); return; }
  arrive = null; game.stop(); fight.stop();
  for (let t = 1; t < 320; t += .4) { ray.ray.at(t, P); const c = cell(P.x, P.z); if (P.y < ground(P.x, P.z) || (c >= 0 && P.y < tops[c])) { me.path = route(me.x, me.z, P.x, P.z); if (me.path.length) marker(...me.path.at(-1)); return; } }
}

/* ---------- panel, labels, map ---------- */
let music = true; try { music = localStorage.getItem('ostrelmouth-music') !== 'off'; } catch {}
const showMusic = () => { $('music').setAttribute('aria-pressed', music); $('music').textContent = music ? 'Music on' : 'Music off'; }; showMusic();
$('music').onclick = () => { music = !music; showMusic(); play(music); try { localStorage.setItem('ostrelmouth-music', music ? 'on' : 'off'); } catch {} };
// browsers allow sound only after a click or key press
const wake = e => { if (e.target.id === 'music') return; removeEventListener('pointerup', wake); removeEventListener('keydown', wake); if (music) play(true); };
addEventListener('pointerup', wake); addEventListener('keydown', wake);
$('walk').onclick = () => { idle = false; setMode(mode === 'walk' ? 'view' : 'walk'); };
$('time').oninput = e => setHour(+e.target.value);
$('place').append(...PLACES.map(p => new Option(p.name, p.id)));
$('place').onchange = e => { const p = PLACES.find(q => q.id === e.target.value); if (p) goTo(p); e.target.value = ''; };
const tags = PLACES.map(p => { const b = document.createElement('button'); b.className = 'tag'; b.textContent = p.name; b.tabIndex = -1; b.onclick = () => goTo(p); $('tags').append(b); return b; });
$('act').hidden = true;
const map = $('map'), mg = map.getContext('2d'), base = document.createElement('canvas');
let MX = -92, MZ = -92, MS = 212; // metres shown
{
  base.width = base.height = N; const g = base.getContext('2d'), im = g.createImageData(N, N);
  for (let c = 0; c < N * N; c++) { const [x, z] = mid(c), wet = ground(x, z) < -.6, q = wet ? [47, 143, 156] : tops[c] > 3 || (inHold(x, z) && shut[c]) ? [94, 62, 74] : shut[c] ? [150, 168, 110] : [233, 217, 176]; im.data.set([...q, 255], c * 4); }
  g.putImageData(im, 0, 0);
}
map.onclick = e => { const r = map.getBoundingClientRect(), x = MX + (e.clientX - r.left) / r.width * MS, z = MZ + (e.clientY - r.top) / r.height * MS; if (mode !== 'walk') setMode('walk'); idle = false; arrive = null; fight.stop(); me.path = route(me.x, me.z, x, z); if (me.path.length) marker(...me.path.at(-1)); };
function drawMap() {
  [MX, MZ, MS] = mode === 'walk' && inHold(me.x, me.z) ? [97, 99, 42] : mode === 'walk' && me.z < -92 ? me.x < -78 ? [-150, -196, 104] : [-78, -198, 158] : [-92, -92, 212];
  const s = map.width, k = s / MS; mg.imageSmoothingEnabled = false; mg.drawImage(base, MX + HALF, MZ + HALF, MS, MS, 0, 0, s, s);
  if (MS > 100) { mg.fillStyle = 'rgb(47,143,156)'; mg.fillRect((HOLD.x0 - MX - 1) * k, (HOLD.z0 - MZ - 1) * k, 42 * k, 38 * k); }
  mg.fillStyle = '#1d3f47'; for (const p of PLACES) mg.fillRect((p.x - MX) * k - 4, (p.z - MZ) * k - 4, 8, 8);
  const x = (me.x - MX) * k, y = (me.z - MZ) * k; mg.save(); mg.translate(x, y); mg.rotate(-me.ry); mg.fillStyle = '#ff5a3c'; mg.strokeStyle = '#fff'; mg.lineWidth = 3; mg.beginPath(); mg.moveTo(0, 13); mg.lineTo(9, -9); mg.lineTo(-9, -9); mg.closePath(); mg.stroke(); mg.fill(); mg.restore();
}

/* ---------- loop ---------- */
function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (mode === 'view' && idle) goal.dist = eye.dist = fit(); }
addEventListener('resize', size);
function step(dt, now) {
  /* you */
  let mx = 0, mz = 0; for (const k of keys) if (MOVE[k]) { mx += MOVE[k][0]; mz += MOVE[k][1]; }
  if (keys.has('ArrowLeft')) goal.yaw -= dt * 1.9; if (keys.has('ArrowRight')) goal.yaw += dt * 1.9;
  if (keys.has('ArrowUp')) goal.pitch = clamp(goal.pitch + dt, .12, 1.45); if (keys.has('ArrowDown')) goal.pitch = clamp(goal.pitch - dt, .12, 1.45);
  let moved;
  if (mx || mz) {
    me.path = []; const l = Math.hypot(mx, mz), c = Math.cos(eye.yaw), s = Math.sin(eye.yaw), dx = (mx * c + mz * s) / l, dz = (mz * c - mx * s) / l, d = me.pace * dt;
    const ok = (x, z) => [[.3, 0], [-.3, 0], [0, .3], [0, -.3]].every(o => { const q = cell(x + o[0], z + o[1]); return q >= 0 && !shut[q]; });
    if (ok(me.x + dx * d, me.z)) me.x += dx * d; if (ok(me.x, me.z + dz * d)) me.z += dz * d; turn(me, Math.atan2(dx, dz), dt); moved = true;
    arrive = null; fight.stop();
  } else moved = follow(me, dt);
  if (moved && game.talking) game.close();
  if (arrive && !me.path.length && !mx && !mz) { const f = arrive; arrive = null; f(); moved = false; }
  me.going = mix(me.going, moved ? 1 : 0, Math.min(1, dt * 12)); me.step += dt * 11;
  /* townsfolk, at most one new route a frame */
  let planned = false;
  const inside = mode === 'walk' ? roomAt(me.x, me.z) : -1;
  if (inside !== indoors) {
    const was = indoors; indoors = inside; lids.forEach((l, i) => l.visible = i !== inside); openRoom(inside);
    if (inside >= 0) { if (was < 0) outside = [goal.dist, goal.pitch]; goal.dist = Math.min(goal.dist, 13); goal.pitch = Math.max(goal.pitch, .85); } else if (mode === 'walk') [goal.dist, goal.pitch] = outside;
  }
  const within = mode === 'walk' && inHold(me.x, me.z);
  if (hold.visible !== within) { hold.visible = within; group.visible = sky.visible = water.visible = halo.points.visible = beam.visible = !within; }
  setTune(inside === 0 ? 'inn' : mode === 'walk' && me.z < -92 ? 'village' : 'street');
  fight.update(dt, mode === 'walk'); const has = game.state.pack; blade2.visible = !!has.steel; blade.visible = !!has.sword && !has.steel; guard2.visible = !!has.bulwark; guard.visible = !!has.shield && !has.bulwark; me.guard = (guard.visible || guard2.visible) && fight.striking; me.pace = has.boots ? 8.1 : 6.5;
  me.work = game.acting || fight.striking; if (me.work) me.step += dt * 2; game.update(dt, me, moved);
  people.forEach((p, i) => {
    if (p.fixed) { p.step += dt * 5; if (p.greets && Math.hypot(me.x - p.x, me.z - p.z) < 9) turn(p, Math.atan2(me.x - p.x, me.z - p.z), dt, 4); }
    else if (i) {
      const w = p.path.length > 0; if (w) follow(p, dt); else { p.wait -= dt; if (p.face > 0) { p.face -= dt; turn(p, Math.atan2(me.x - p.x, me.z - p.z), dt, 5); } else if (p.wait < 0 && !planned) { planned = true; const near = p.home.filter(s => Math.hypot(s[0] - p.x, s[1] - p.z) < 45), [a, b] = choose(near.length ? near : p.home); p.path = route(p.x, p.z, a + rnd() * 3 - 1.5, b + rnd() * 3 - 1.5); p.wait = 1 + rnd() * 7; } }
      p.going = mix(p.going, w ? 1 : 0, Math.min(1, dt * 10)); p.step += dt * p.pace * 3.6;
    }
    p.y = ground(p.x, p.z) - (p.sit ? .12 : 0); pose(p, i);
  });
  for (const m of Object.values(rig)) m.instanceMatrix.needsUpdate = true;
  /* things that move */
  for (const b of moving.beasts) {
    b.wait -= dt; if (b.wait < 0) { b.wait = 2 + rnd() * 6; b.to = rnd() < .7 ? [mix(b.box[0], b.box[1], rnd()), mix(b.box[2], b.box[3], rnd())] : null; }
    if (b.to && !still) { const q = b.m.position, dx = b.to[0] - q.x, dz = b.to[1] - q.z, d = Math.hypot(dx, dz); if (d < .2) b.to = null; else { q.x += dx / d * b.pace * dt; q.z += dz / d * b.pace * dt; const t = Math.atan2(dx, dz) - b.m.rotation.y; b.m.rotation.y += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 5); q.y = b.y + Math.abs(Math.sin(now * 8 * b.pace)) * .05; } }
  }
  if (!still) { moving.wheel.rotation.x = now * .7; for (const n of NODES) if (n.kind === 'trout') n.mesh.scale.setScalar(.7 + ((now * .5 - n.z) % 1) * .7); moving.fire.material.color.setScalar(.88 + Math.sin(now * 11) * .07 + Math.sin(now * 17.3) * .05); tide.value = now; moving.sails.rotation.z = now * .55; moving.ships.forEach((s, i) => { s.position.y = -.9 + Math.sin(now * .8 + i) * .14; s.rotation.x = Math.sin(now * .6 + i * 2) * .025; }); beam.rotation.y = now * .5; }
  if (ring.visible) { ring.userData.t += dt; ring.scale.setScalar(1 + Math.sin(now * 7) * .12); if (!me.path.length && ring.userData.t > .4) ring.visible = false; }
  /* camera */
  if (idle && mode === 'view') goal.yaw += dt * .035;
  if (mode === 'walk') { goal.x = me.x; goal.y = me.y + 1.7; goal.z = me.z; }
  const k = still ? 1 : 1 - Math.exp(-dt * 6), near = mode === 'walk' && eye.dist < 50 ? 1 - Math.exp(-dt * 14) : k * .6;
  for (const a of ['x', 'y', 'z']) eye[a] = mix(eye[a], goal[a], still ? 1 : near); for (const a of ['yaw', 'pitch']) eye[a] = mix(eye[a], goal[a], still ? 1 : 1 - Math.exp(-dt * 14)); eye.dist = mix(eye.dist, goal.dist, k * .7);
  // when a building is in the way, rise over it; only then move closer
  const aim = pitch => [Math.sin(eye.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(eye.yaw) * Math.cos(pitch)];
  const reach = d => { for (let t = 1; t < eye.dist; t += .4) { const x = eye.x + d[0] * t, y = eye.y + d[1] * t, z = eye.z + d[2] * t, c = cell(x, z); if ((c >= 0 && (y < tops[c] + .3 || (t > 2.5 && y < leaves[c]))) || y < ground(x, z) + .4) return Math.max(1.8, t - .7) / eye.dist; } return 1; };
  let open = 1, want = 0;
  if (mode === 'walk' && eye.dist < 50) { let best = 0; for (let l = 0; eye.pitch + l <= 1.4; l += .08) { const r = reach(aim(eye.pitch + l)); if (r > best + .02) { best = r; want = l; } if (r === 1) break; } }
  lift = mix(lift, want, still ? 1 : Math.min(1, dt * 6));
  const dir = aim(Math.min(1.45, eye.pitch + lift));
  if (mode === 'walk' && eye.dist < 50) open = Math.max(reach(dir), Math.min(1, 6 / eye.dist));
  boom = open < boom ? mix(boom, open, Math.min(1, dt * 18)) : mix(boom, open, Math.min(1, dt * 3));
  const D = eye.dist * boom; cam.position.set(eye.x + dir[0] * D, Math.max(eye.y + dir[1] * D, ground(eye.x + dir[0] * D, eye.z + dir[2] * D) + .5), eye.z + dir[2] * D); cam.lookAt(eye.x, eye.y, eye.z);
  sky.position.copy(cam.position);
  // close fog on the streets, clear air from above
  scene.fog.near = Math.max(38, eye.dist * 1.15); scene.fog.far = scene.fog.near + 62 + eye.dist * 2.6;
  /* shadows cover what is on screen */
  const R = clamp(eye.dist * 1.6, 45, 135), sc = sun.shadow.camera; if (Math.abs(sc.right - R) > 2) { sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 10; sc.far = 520; sc.updateProjectionMatrix(); }
  const g = R * 2 / 256, tx = Math.round(eye.x / g) * g, tz = Math.round(eye.z / g) * g; sun.target.position.set(tx, 0, tz); sun.position.set(tx, 0, tz).addScaledVector(sunDir, 260);
  /* the four lamps nearest you give real light */
  const lit = hold.visible ? 1 : night; if (lit > 0) { const by = (hold.visible ? holdFlames : [...lamps, ...flames]).map(l => [Math.hypot(l[0] - eye.x, l[2] - eye.z), l]).sort((a, b) => a[0] - b[0]); bulbs.forEach((b, i) => { b.position.set(...by[i][1]); b.intensity = (indoors >= 0 ? 13 : 34) * lit * clamp((46 - by[i][0]) / 12, 0, 1); }); } else bulbs.forEach(b => b.intensity = 0);
}
function label() {
  const show = mode === 'view', W = innerWidth, H = innerHeight, used = [];
  tags.forEach((b, i) => {
    const p = PLACES[i]; P.set(p.x, ground(...p.to) + p.h, p.z).project(cam); const x = (P.x + 1) / 2 * W, y = (1 - P.y) / 2 * H, w = b.offsetWidth / 2 + 4;
    const ok = show && P.z < 1 && x > w && x < W - w && y > 110 && y < H - 150 && !(x + w > W - map.offsetWidth - 24 && y < map.offsetHeight + 60) && !used.some(u => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - y) < 34);
    if (ok) used.push([x, y, w]); b.style.visibility = ok ? 'visible' : 'hidden'; b.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  });
}
let last = 0, frame = 0;
function loop(t) { const now = t / 1000, dt = Math.min(.05, now - last || .016); last = now; step(dt, now); renderer.render(scene, cam); if (frame++ % 2 === 0) { label(); drawMap(); } requestAnimationFrame(loop); }

function start(d = {}) {
  size(); setHour(d.hour ?? hour); setMode('view'); eye.dist = goal.dist;
  if (d.x !== undefined) { me.x = d.x; me.z = d.z; } if (d.mode === 'walk') { setMode('walk'); Object.assign(eye, goal, { x: me.x, z: me.z }); idle = false; }
  document.body.classList.add('ready'); requestAnimationFrame(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ hour, mode, x: me.x, z: me.z }));
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
window.town = { me, people, goal, eye, setMode, setHour, goTo, game, fight, NODES, STATIONS, VILLAGERS, PLACES, route, shut, cell, renderer };
