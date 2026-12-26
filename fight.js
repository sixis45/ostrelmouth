// The Thornwood: creatures, hits, health, loot. All numbers live in FOES.
import * as THREE from 'three';
import { Mesher, ground, cell, shut, route } from './city.js';
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), roll = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export const FOES = {
  hog: { name: 'Bramblehog', lvl: 1, hp: 9, max: 2, rate: 2.2, pace: 2.6, sight: 0, size: 1.1, tall: 1.5, coins: [1, 4], drop: ['spine', .5], build(B) {
    B.box(0, .35, 0, .95, .8, 1.5, '#6b5138', .8).box(0, .45, .95, .55, .5, .55, '#7d6044', .8).box(0, .5, 1.28, .3, .22, .14, '#c98a7a');
    for (const x of [-.3, .3]) { B.cyl(x, .5, 1.2, .07, 0, .4, 4, '#f0e4c4'); for (const z of [-.5, .5]) B.box(x, 0, z, .2, .4, .22, '#4b3828'); }
    for (let i = 0; i < 15; i++) B.cyl((i % 3 - 1) * .3, 1.05, -.6 + Math.floor(i / 3) * .28, .13, 0, .5, 4, i % 2 ? '#5f7a3a' : '#7f9a50');
  } },
  moth: { name: 'Lantern moth', lvl: 3, hp: 14, max: 3, rate: 1.8, pace: 3.4, sight: 0, size: 1.1, tall: 2.7, fly: 1.2, coins: [3, 8], drop: ['dust', .6], build(B) {
    B.cyl(0, 0, 0, .28, .12, .9, 7, '#ffd98a').cyl(0, .85, 0, .2, .2, .3, 7, '#6a5a78').box(-.12, 1.1, .1, .05, .4, .05, '#6a5a78').box(.12, 1.1, .1, .05, .4, .05, '#6a5a78');
    for (const s of [-1, 1]) for (const m of [-9, 9]) { B.quad([0, .8, 0], [s * 1.25, 1.35, -.2], [s * 1.35, .55, -.25], [0, .4, 0], '#b7a6cf', [0, .7, m]); B.quad([0, .5, 0], [s * .95, .45, -.2], [s * .7, -.2, -.25], [0, .2, 0], '#8f7db0', [0, .3, m]); }
  } },
  thief: { name: 'Wood thief', lvl: 5, hp: 22, max: 4, rate: 2, pace: 3.6, sight: 5, size: 1.2, tall: 2.4, coins: [8, 18], drop: ['ore', .4], build(B) {
    for (const x of [-.17, .17]) B.box(x, 0, 0, .22, .75, .26, '#3a3a34'); B.box(0, .72, 0, .68, .8, .4, '#4a5a44').box(0, .72, 0, .74, .2, .46, '#5b4032').box(-.45, .8, .05, .18, .7, .2, '#4a5a44').box(.45, .95, .25, .18, .2, .6, '#4a5a44').box(.45, 1.05, .8, .07, .07, .8, '#a9b0ae');
    B.box(0, 1.55, 0, .4, .4, .4, '#c98d62').box(0, 1.55, .06, .43, .18, .4, '#7a3f3a').cyl(0, 1.85, -.03, .38, 0, .5, 5, '#38463a');
  } },
  boss: { name: 'Old Mossjaw', lvl: 8, hp: 60, max: 7, rate: 2.6, pace: 2.2, sight: 7, size: 2.4, tall: 3.4, back: 45, coins: [40, 70], drop: ['shell', 1], build(B) {
    B.cyl(0, .5, 0, 2.1, 1.9, .5, 9, '#6d6a4a').cyl(0, 1, 0, 1.95, 1.1, .9, 9, '#5f7a45').cyl(0, 1.9, 0, 1.1, .3, .5, 9, '#7f9a50');
    B.box(0, .6, 2.1, 1, .8, 1.3, '#7a7352', .8).box(0, .45, 2.5, 1.15, .28, 1.3, '#a59a6c').box(-.35, 1.25, 2.3, .16, .18, .16, '#f3c04d').box(.35, 1.25, 2.3, .16, .18, .16, '#f3c04d');
    for (const x of [-1.5, 1.5]) for (const z of [-1.1, 1.2]) B.box(x, 0, z, .7, .8, .8, '#7a7352', .85);
    for (let i = 0; i < 9; i++) B.cyl(Math.sin(i * .7) * 1.2, 1.55, Math.cos(i * .7) * 1.2, .22, 0, .7, 4, i % 2 ? '#4f8a3c' : '#8c8577');
  } },
};
const FOOD = ['smoked', 'pie', 'draught'];
const DENS = [['hog', 5, -92, -143, 8], ['moth', 5, -112, -122, 8], ['thief', 3, -117, -164, 8], ['boss', 1, -135, -143, 3]];

// api: scene, me, project, game, walkTo, stopWalk, fade
export function startFight(api) {
  const { me, game, scene } = api, S = game.state, foes = [], mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  let hp = 0, target = null, hitIn = 0, think = 0, rest = 0, down = false, hunted = false;
  const lvl = k => game.level(k), full = () => 20 + (lvl('Toughness') - 1) * 3; hp = full();
  for (const [kind, n, x, z, r] of DENS) {
    const T = FOES[kind], B = new Mesher(); T.build(B); const proto = B.mesh(mat);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28, mesh = proto.clone(), bar = document.createElement('div'); bar.className = 'foe'; bar.innerHTML = '<i></i>'; $('hits').append(bar); scene.add(mesh);
      const f = { kind, T, mesh, bar, hx: x + Math.sin(a) * r * .6, hz: z + Math.cos(a) * r * .6, r, hp: T.hp, wait: i, hit: 0, lunge: 0, step: i }; f.x = f.hx; f.z = f.hz; foes.push(f);
    }
  }
  const drawHp = () => { hp = Math.min(hp, full()); $('hpn').textContent = `Health ${Math.ceil(hp)}/${full()}`; $('hpb').style.width = hp / full() * 100 + '%'; };
  function splat(x, y, z, n, mine) { const [sx, sy, ok] = api.project(x, y, z); if (!ok) return; const e = document.createElement('b'); e.className = n ? mine ? 'mine' : 'theirs' : 'miss'; e.textContent = n || 'miss'; e.style.left = sx + (Math.random() * 24 - 12) + 'px'; e.style.top = sy + 'px'; $('hits').append(e); setTimeout(() => e.remove(), 900); }
  const stop = () => { target = null; };
  function attack(f) { if (f.dead > 0) return; game.stop(); target = f; think = 0; }
  function move(f, x, z, dt) {
    const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d < .1) return; const s = Math.min(d, f.T.pace * dt), ok = (a, b) => { const c = cell(a, b); return c >= 0 && !shut[c]; };
    const nx = f.x + dx / d * s, nz = f.z + dz / d * s; if (ok(nx, f.z)) f.x = nx; if (ok(f.x, nz)) f.z = nz; face(f, dx, dz, dt); f.step += dt * 8;
  }
  function face(f, dx, dz, dt) { const t = Math.atan2(dx, dz) - f.mesh.rotation.y; f.mesh.rotation.y += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 7); }
  function beaten(f) {
    const { T } = f; f.dead = T.back || 12; f.mesh.visible = false; if (target === f) target = null; f.angry = false;
    const loot = [], add = (k, n) => { S.pack[k] = (S.pack[k] || 0) + n; loot.push(game.count(k, n)); }; add('coin', roll(...T.coins)); if (Math.random() < T.drop[1]) add(T.drop[0], 1);
    game.toast(`${T.name} beaten: ${loot.join(', ')}`); game.slain(f.kind); game.refresh();
  }
  function fall() {
    down = true; target = null; api.stopWalk(); for (const f of foes) f.angry = false; game.toast('You are knocked out…');
    api.fade(() => { me.x = 24.5; me.z = -138.5; hp = full(); down = false; drawHp(); const lost = Math.floor((S.pack.coin || 0) / 4); if (lost) { S.pack.coin -= lost; game.refresh(); } game.toast(lost ? `You wake by the well, ${game.count('coin', lost)} lighter.` : 'You wake beside the well, sore but whole.'); });
  }
  function eat() { const k = FOOD.find(k => S.pack[k]); if (k) use(k); }
  function use(k) { const heal = { smoked: 8, pie: 15, draught: 25 }[k]; if (!heal || !S.pack[k]) return; if (hp >= full()) { game.toast('You are already at full health.'); return; } S.pack[k]--; hp = Math.min(full(), hp + heal); game.toast(`You ${k === 'draught' ? 'drink' : 'eat'} the ${game.item(k)}. +${heal} health`); game.refresh(); drawHp(); }

  function update(dt, active) {
    hunted = false;
    for (const f of foes) {
      const { T, mesh } = f;
      if (f.dead > 0) { f.dead -= dt; f.bar.hidden = true; if (f.dead <= 0) { Object.assign(f, { hp: T.hp, x: f.hx, z: f.hz, angry: false }); mesh.visible = true; } continue; }
      const dx = me.x - f.x, dz = me.z - f.z, d = Math.hypot(dx, dz), away = Math.hypot(f.x - f.hx, f.z - f.hz), reach = T.size + .9;
      if (active && !down) {
        if (d < T.sight && away < 14) f.angry = true;
        if (f.angry && (away > 24 || d > 26)) { f.angry = false; f.to = [f.hx, f.hz]; if (target !== f) f.hp = T.hp; }
        if (f.angry) {
          hunted = true; f.hit -= dt;
          if (d > reach) move(f, me.x, me.z, dt); else {
            face(f, dx, dz, dt);
            if (f.hit <= 0) {
              f.hit = T.rate; f.lunge = 1; const hits = Math.random() < clamp(.62 - .03 * (lvl('Toughness') - T.lvl) - (S.pack.bulwark ? .22 : S.pack.shield ? .14 : 0), .15, .85), n = hits ? Math.max(1, roll(1, T.max) - (S.pack.scale ? 2 : S.pack.quilt ? 1 : 0)) : 0;
              splat(me.x, me.y + 2.2, me.z, n, false); if (n) { hp -= n; game.gain('Toughness', n * 4); drawHp(); if (hp <= 0) { fall(); } } if (!target && !api.walking()) attack(f);
            }
          }
        } else { f.wait -= dt; if (f.wait < 0) { f.wait = 3 + Math.random() * 5; const a = Math.random() * 6.28; f.to = [f.hx + Math.sin(a) * f.r * .5, f.hz + Math.cos(a) * f.r * .5]; } if (f.to) { move(f, ...f.to, dt * .45); if (Math.hypot(f.to[0] - f.x, f.to[1] - f.z) < .3) f.to = null; } }
      }
      f.lunge = Math.max(0, f.lunge - dt * 3.5); const l = Math.sin(f.lunge * Math.PI) * .6, r = mesh.rotation.y;
      mesh.position.set(f.x + Math.sin(r) * l, ground(f.x, f.z) + (T.fly ? T.fly + Math.sin(f.step + performance.now() / 350) * .2 : Math.abs(Math.sin(f.step)) * .07), f.z + Math.cos(r) * l);
      const [sx, sy, ok] = api.project(f.x, mesh.position.y + T.tall - (T.fly || 0) + .3, f.z), show = ok && active && (f.hp < T.hp || f === target); f.bar.hidden = !show; if (show) { f.bar.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-100%)`; f.bar.firstChild.style.width = f.hp / T.hp * 100 + '%'; }
    }
    if (!active || down) return;
    hitIn = Math.max(0, hitIn - dt); striking = false;
    if (target) {
      const f = target, d = Math.hypot(f.x - me.x, f.z - me.z), reach = f.T.size + 1;
      if (d > 40) target = null;
      else if (d > reach) { think -= dt; if (think <= 0) { think = .45; me.path = route(me.x, me.z, f.x, f.z); if (!me.path.length && d > reach + 1) target = null; } }
      else {
        me.path = []; api.look(f.x, f.z, dt); striking = true;
        if (hitIn <= 0) {
          hitIn = 1.5; f.angry = true; const c = lvl('Combat'), n = Math.random() < clamp(.68 + .03 * (c - f.T.lvl) + (S.pack.steel ? .12 : S.pack.sword ? .08 : 0), .35, .96) ? roll(1, 2 + Math.floor(c * .6) + (S.pack.steel ? 6 : S.pack.sword ? 3 : 0)) : 0;
          splat(f.x, ground(f.x, f.z) + f.T.tall, f.z, n, true); f.hp -= n; if (n) game.gain('Combat', Math.min(n, f.hp + n) * 5); if (f.hp <= 0) beaten(f); else game.refresh();
        }
      }
    }
    if (!hunted && !target && hp < full()) { rest += dt; if (rest > (S.pack.charm ? 1.25 : 2.5)) { rest = 0; hp = Math.min(full(), hp + 1); drawHp(); } }
  }
  let striking = false; drawHp();
  function near() {
    if (hunted && hp < full() * .6 && FOOD.some(k => S.pack[k])) return { label: `${S.pack.smoked || S.pack.pie ? 'Eat' : 'Drink'} ${game.item(FOOD.find(k => S.pack[k]))}`, d: 0, go: eat };
    if (target) return null; let best = null; for (const f of foes) if (!(f.dead > 0)) { const d = Math.hypot(f.x - me.x, f.z - me.z); if (d < 7 && (!best || d < best.d)) best = { label: `Fight ${f.T.name}`, d, go: () => attack(f) }; } return best;
  }
  function pick(ray, P) { let hit = null, best = 1; for (const f of foes) if (!(f.dead > 0)) { const d = ray.distanceToPoint(P.set(f.x, f.mesh.position.y + (f.T.tall - (f.T.fly || 0)) * .45, f.z)) / f.T.size; if (d < best && Math.hypot(f.x - me.x, f.z - me.z) < 45) { best = d; hit = f; } } return hit; }
  return { update, stop, attack, near, pick, use, foes, get striking() { return striking; }, get target() { return target; }, get hp() { return hp; }, set hp(v) { hp = v; drawHp(); } };
}
