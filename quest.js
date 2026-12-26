// Gathering, skills, the pack, talk, the first quest and the ferry.
import { NODES, VILLAGERS, STATIONS } from './village.js';
const $ = id => document.getElementById(id), KEY = 'hasarock-save';
const ITEMS = {
  trout: { one: 'trout', many: 'trout', skill: 'Fishing', verb: 'Fish', xp: 12, art: '<path d="M4 16q8-9 17-1l7-6v14l-7-5q-9 8-17-2z" fill="#7fa3a8"/><path d="M8 17q7 4 13 0" stroke="#e9d9ae" stroke-width="2" fill="none"/><circle cx="9" cy="14.500" r="1.500" fill="#221"/>' },
  log: { one: 'willow log', many: 'willow logs', skill: 'Woodcutting', verb: 'Chop willow', xp: 10, art: '<path d="M7 10h16v12H7z" fill="#7a5a3c"/><ellipse cx="7" cy="16" rx="3.500" ry="6" fill="#5b4032"/><ellipse cx="23" cy="16" rx="3.500" ry="6" fill="#d9b98a"/><ellipse cx="23" cy="16" rx="1.500" ry="3" fill="#b08a5c"/>' },
  leek: { one: 'leek', many: 'leeks', skill: 'Farming', verb: 'Pick leek', xp: 8, art: '<path d="M8 27l10-13 3 2L11 29z" fill="#f6f0dc"/><path d="M18 14L20 3l4 7 6-3-6 8-3 1z" fill="#5f9a5a"/>' },
  ore: { one: 'copper ore', many: 'copper ore', skill: 'Mining', verb: 'Mine copper', xp: 12, art: '<path d="M4 22l5-12 9-3 9 8 1 9-9 3H9z" fill="#8c8577"/><path d="M11 13l4-1 1 4-4 1zM19 17l4 1-1 4-4-1z" fill="#4fa08a"/>' },
  smoked: { one: 'smoked trout', many: 'smoked trout', art: '<path d="M4 16q8-9 17-1l7-6v14l-7-5q-9 8-17-2z" fill="#b8743a"/><path d="M11 12l3 7M16 11l3 7" stroke="#6e3f1c" stroke-width="2"/>' },
  pie: { one: 'river pie', many: 'river pies', art: '<path d="M4 16h24l-4 9H8z" fill="#b8804a"/><path d="M3 16q13-12 26 0z" fill="#e0b061"/><path d="M12 13l2-2M18 13l2-2" stroke="#8a5a2c" stroke-width="2"/>' },
  bell: { one: 'copper bell', many: 'copper bells', art: '<path d="M8 23q3-3 3-9 0-7 5-7t5 7q0 6 3 9z" fill="#c9793f"/><circle cx="16" cy="25" r="2.500" fill="#7a4522"/>' },
  lamp: { one: 'copper lantern', many: 'copper lanterns', art: '<path d="M10 11h12v14H10z" fill="#ffd98a"/><path d="M8 25h16v3H8zM9 11l7-6 7 6zM15 11h2v14h-2z" fill="#a85f30"/>' },
  spine: { one: 'bramble spine', many: 'bramble spines', art: '<path d="M6 27L13 6l5 21zM17 27l5-16 5 16z" fill="#7f9a50"/>' },
  dust: { one: 'moth dust', many: 'moth dust', art: '<path d="M10 12h12l4 12q-10 6-20 0z" fill="#8f7db0"/><path d="M11 8h10v4H11z" fill="#5b4032"/><circle cx="16" cy="20" r="3" fill="#ffd98a"/>' },
  shell: { one: 'mossy shell', many: 'mossy shells', art: '<path d="M3 23q2-15 13-15t13 15z" fill="#5f7a45"/><path d="M10 22l2-10M16 22V9M22 22l-2-10" stroke="#3f5530" stroke-width="2"/>' },
  sword: { one: 'copper sword', many: 'copper swords', art: '<path d="M10 22L24 5l3-1-1 4-13 16z" fill="#d08a55"/><path d="M6 19l8 7M5 28l5-5" stroke="#5b4032" stroke-width="3"/>' },
  shield: { one: 'copper shield', many: 'copper shields', art: '<path d="M5 6h22v9q0 9-11 13Q5 24 5 15z" fill="#c9793f"/><path d="M16 6v22M5 15h22" stroke="#7a4522" stroke-width="2"/>' },
  steel: { one: 'steel sword', many: 'steel swords', does: 'Hits up to 6 harder', art: '<path d="M10 22L24 5l3-1-1 4-13 16z" fill="#a9c4cf"/><path d="M6 19l8 7M5 28l5-5" stroke="#3f6f82" stroke-width="3"/>' },
  bulwark: { one: 'steel shield', many: 'steel shields', does: 'Blocks more often than copper', art: '<path d="M5 6h22v9q0 9-11 13Q5 24 5 15z" fill="#8fa8b2"/><path d="M10 10l6 12 6-12" stroke="#3f6f82" stroke-width="3" fill="none"/>' },
  quilt: { one: 'quilted coat', many: 'quilted coats', does: 'Takes 1 off every hit', art: '<path d="M9 5l7 3 7-3 5 7-4 3v13H8V15l-4-3z" fill="#b08a5c"/><path d="M8 17h16M8 22h16M16 9v19" stroke="#7a5a3c"/>' },
  scale: { one: 'scale coat', many: 'scale coats', does: 'Takes 2 off every hit', art: '<path d="M9 5l7 3 7-3 5 7-4 3v13H8V15l-4-3z" fill="#7fa3a8"/><path d="M8 16q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M8 22q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0" stroke="#3f5f68" fill="none"/>' },
  draught: { one: 'red draught', many: 'red draughts', does: 'Drink to heal 25', art: '<path d="M13 4h6v7l5 9q1 8-8 8t-8-8l5-9z" fill="#e9d9ae"/><path d="M10 18h12l1 3q0 5-7 5t-7-5z" fill="#c9443a"/>' },
  charm: { one: 'ember charm', many: 'ember charms', does: 'Health returns twice as fast', art: '<path d="M8 4q8 10 16 0" stroke="#c99a3d" stroke-width="2" fill="none"/><path d="M16 11q8 7 5 13-5 5-10 0-3-6 5-13z" fill="#e0703a"/><path d="M16 18q3 3 1 6h-3q-1-3 2-6z" fill="#ffd98a"/>' },
  boots: { one: 'soft boots', many: 'soft boots', does: 'Walk a quarter faster', art: '<path d="M10 4h8v14l8 4v5H9z" fill="#8a5a34"/><path d="M9 25h17v3H9zM10 8h8" stroke="#4b3028" fill="#4b3028"/>' },
  coin: { one: 'coin', many: 'coins', art: '<ellipse cx="13" cy="20" rx="8" ry="5" fill="#b8862f"/><ellipse cx="18" cy="14" rx="8" ry="5" fill="#e6bd4e"/>' },
  rod: { one: 'springy rod', many: 'springy rods', art: '<path d="M6 28L24 5" stroke="#7a5a3c" stroke-width="3"/><path d="M24 5v15" stroke="#f6f0dc"/>' },
  axe: { one: 'keen axe', many: 'keen axes', art: '<path d="M8 28L20 8" stroke="#7a5a3c" stroke-width="3"/><path d="M15 6l9 3 1 9q-7-1-11-6z" fill="#8fa3a8"/>' },
  pick: { one: 'hard pick', many: 'hard picks', art: '<path d="M9 28L18 9" stroke="#7a5a3c" stroke-width="3"/><path d="M6 11q11-9 21 4-11-5-21-4z" fill="#8fa3a8"/>' },
  token: { one: 'ferry token', many: 'ferry tokens', art: '<circle cx="16" cy="16" r="10" fill="#c99a3d"/><path d="M9 18h14l-3 4h-8zM15 9h2v8h-2z" fill="#5b3a1c"/>' },
};
const RECIPES = {
  cook: [{ make: 'smoked', from: { trout: 1 }, skill: 'Cooking', xp: 14, lvl: 1 }, { make: 'pie', from: { trout: 1, leek: 1 }, skill: 'Cooking', xp: 26, lvl: 3 }],
  smith: [{ make: 'bell', from: { ore: 1, log: 1 }, skill: 'Smithing', xp: 18, lvl: 1 }, { make: 'lamp', from: { ore: 3 }, skill: 'Smithing', xp: 44, lvl: 3 }, { make: 'sword', from: { ore: 3, log: 1 }, skill: 'Smithing', xp: 40, lvl: 2, once: true }, { make: 'shield', from: { ore: 4, log: 2 }, skill: 'Smithing', xp: 60, lvl: 3, once: true }],
};
const PRICE = { trout: 2, log: 2, leek: 1, ore: 3, smoked: 5, pie: 11, bell: 9, lamp: 22, spine: 4, dust: 9, shell: 80 }, TOOLS = { rod: 'trout', axe: 'log', pick: 'ore' }, TOOL_COST = 40;
const SHOPS = {
  blades: { say: 'Steel holds an edge that copper only dreams about.', stock: { steel: 180, bulwark: 160 } },
  armour: { say: 'Wear it, forget it is there, thank me later. Coats work as long as they are in your pack.', stock: { quilt: 70, scale: 240 } },
  charms: { say: 'Everything here does what I say it does. Mostly on the first try.', stock: { draught: 14, charm: 120, boots: 150 } },
};
const DYES = { 'Coral tunic': '#ff6f52', 'Moss tunic': '#6d8a4a', 'Plum tunic': '#7a5a9a', 'Sky tunic': '#5fa0c8', 'Marigold tunic': '#e0a83a', 'Charcoal tunic': '#4a4a4c' }, DYE_COST = 15;
const GIFT = { lamp: 3, dust: 3 };
const NEED = { trout: 3, log: 4, leek: 2 };
const S = { pack: {}, bank: {}, tunic: 'Coral tunic', gift: 0, xp: { Fishing: 0, Woodcutting: 0, Farming: 0, Mining: 0, Cooking: 0, Smithing: 0, Combat: 0, Toughness: 0 }, quest: 0, hunt: 0, hogs: 0, boss: 0 };
export const level = xp => 1 + Math.floor(Math.sqrt(xp / 14));
const icon = k => `<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">${ITEMS[k].art}</svg>`;
const count = (k, n) => `${n} ${n === 1 ? ITEMS[k].one : ITEMS[k].many}`;
const missing = () => Object.keys(NEED).filter(k => (S.pack[k] || 0) < NEED[k]);

export function startGame(api) {
  let act = null, near = null;
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { for (const k in ITEMS) if (d.pack?.[k] > 0) S.pack[k] = Math.floor(d.pack[k]); for (const k in ITEMS) if (d.bank?.[k] > 0) S.bank[k] = Math.floor(d.bank[k]); if (DYES[d.tunic]) S.tunic = d.tunic; if ([1, 2].includes(d.gift)) S.gift = d.gift; for (const k in S.xp) if (d.xp?.[k] > 0) S.xp[k] = +d.xp[k]; if ([1, 2].includes(d.quest)) S.quest = d.quest; if ([1, 2].includes(d.hunt)) S.hunt = d.hunt; S.hogs = Math.min(3, +d.hogs || 0); S.boss = d.boss ? 1 : 0; } } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  function draw() {
    const kinds = Object.keys(ITEMS).filter(k => S.pack[k]);
    $('slots').innerHTML = Array.from({ length: 25 }, (_, i) => { const k = kinds[i]; return ['smoked', 'pie', 'draught'].includes(k) ? `<li><button data-eat="${k}" title="Use ${ITEMS[k].one}" aria-label="Use ${ITEMS[k].one}, ${S.pack[k]} left">${icon(k)}<b>${S.pack[k]}</b></button></li>` : `<li${k ? ` title="${ITEMS[k].one}"` : ''}>${k ? `${icon(k)}<b>${S.pack[k]}</b><span class="sr">${ITEMS[k].many}</span>` : ''}</li>`; }).join('');
    $('skills').innerHTML = Object.entries(S.xp).map(([k, v]) => { const l = level(v), a = 14 * (l - 1) ** 2, b = 14 * l ** 2; return `<li><span>${k}</span><b>${l}</b><i><u style="width:${(v - a) / (b - a) * 100}%"></u></i></li>`; }).join('');
    const left = missing();
    $('goal').textContent = S.gift === 1 && S.quest !== 1 && S.hunt !== 1 ? `Light for the Long Night: lanterns ${Math.min(3, has('lamp'))}/3, moth dust ${Math.min(3, has('dust'))}/3` : S.hunt === 1 && S.quest !== 1 ? (S.hogs < 3 || !S.boss ? `Thorns in the Path: bramblehogs ${S.hogs}/3, Old Mossjaw ${S.boss}/1` : 'Thorns in the Path: tell Sefa') : S.quest === 2 && !S.hunt ? 'Talk to Sefa by the Thornwood' : S.quest === 0 ? 'Talk to Perrin at Reed Manor' : S.quest === 2 ? S.gift === 2 ? 'All quests done' : 'Visit Regent Isaura in Threehorn Hold' : left.length ? 'Smoke for Supper: ' + Object.keys(NEED).map(k => `${ITEMS[k].many} ${Math.min(S.pack[k] || 0, NEED[k])}/${NEED[k]}`).join(', ') : 'Smoke for Supper: take it all to Perrin';
  }
  let toastTimer; const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 3200); };
  function gain(skill, xp) { const a = level(S.xp[skill]); S.xp[skill] += xp; const b = level(S.xp[skill]); if (b > a) { toast(`${skill} level ${b}!`); api.cheer(); } return b > a; }

  function say(who, text, choices = [['Goodbye', close]]) {
    $('speaker').textContent = who; $('speech').textContent = text; $('choices').replaceChildren(...choices.map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { close(); f(); }; return b; }));
    $('talk').hidden = false; $('choices').firstChild.focus({ preventScroll: true });
  }
  function close() { $('talk').hidden = $('sheet').hidden = true; api.focus(); }
  function talk(v) {
    if (v.id === 'cook') {
      if (S.quest === 0) return say(v.name, 'The harvest supper is tonight and my smokehouse is stone cold. Could you fetch me 3 trout, 4 willow logs and 2 leeks?', [["I'll do it", () => { S.quest = 1; save(); draw(); say(v.name, 'Bless you. Trout by the ferry landing, willows along the river, and Tansy grows the leeks over the bridge.', [['On my way', close]]); }], ['Not today', close]]);
      if (S.quest === 1) {
        const left = missing(); if (left.length) return say(v.name, `Still short of ${left.map(k => count(k, NEED[k] - (S.pack[k] || 0))).join(' and ')}. The fire will wait. The guests may not.`, [["I'll be back", close]]);
        return say(v.name, 'Look at that, the whole lot! Hand it over and we will have smoke by sundown.', [['Hand it over', () => { for (const k in NEED) S.pack[k] -= NEED[k]; S.pack.token = 1; S.quest = 2; S.pack.coin = (S.pack.coin || 0) + 25; for (const k of ['Fishing', 'Woodcutting', 'Farming']) gain(k, 60); save(); draw(); toast('Quest complete: Smoke for Supper'); say(v.name, 'Take this ferry token and 25 coins. Wilda will carry you down to Hasarock whenever you like. And come back hungry.', [['Thank you', close]]); }], ['Not yet', close]]);
      }
      return say(v.name, 'Best smoked trout in the valley, thanks to you. Pull up a chair.');
    }
    if (v.id === 'ferry' || v.id === 'ferry2') {
      const down = v.id === 'ferry';
      if (S.quest < 2) return say(v.name, down ? 'You need a token to ride. Perrin up at the manor gives them to people who help out. Or walk: follow the road south to the north gate.' : 'No token, no ride. Mallowreed is a fair walk, out of the north gate and up the road.');
      return say(v.name, down ? 'Token? Good. Hop in, the current does most of the work.' : 'Back up to Mallowreed? Mind your feet, the planks are wet.', [[down ? 'Sail to Hasarock' : 'Sail to Mallowreed', () => api.sail(...(down ? [-43.5, 82.5, 'Hasarock quay'] : [-3.5, -127.5, 'Mallowreed']))], ['Stay here', close]]);
    }
    if (v.id === 'trade') return trade(v);
    if (v.id === 'bank') return bank(v);
    if (SHOPS[v.id]) return shop(v);
    if (v.id === 'cloth') return dyes(v);
    if (v.id === 'regent') {
      if (!S.gift) return say(v.name, 'The longest night of the year is coming, and half my city sits in the dark. Bring me 3 copper lanterns and 3 measures of moth dust, and we will light every street.', [['You will have them', () => { S.gift = 1; save(); draw(); say(v.name, 'Lanterns are made at Ember Yard. The moths keep to the Thornwood, and they do not give up dust politely.', [['I understand', close]]); }], ['Not today', close]]);
      if (S.gift === 1) return Object.keys(GIFT).every(k => has(k) >= GIFT[k]) ? say(v.name, 'So this is what a promise looks like when it is kept. Take 250 coins from the treasury.', [['Hand them over', () => { for (const k in GIFT) S.pack[k] -= GIFT[k]; S.pack.coin = has('coin') + 250; S.gift = 2; gain('Smithing', 150); gain('Combat', 150); save(); draw(); toast('Quest complete: Light for the Long Night'); }], ['Not yet', close]]) : say(v.name, `I am still waiting on ${Object.keys(GIFT).filter(k => has(k) < GIFT[k]).map(k => count(k, GIFT[k] - has(k))).join(' and ')}.`);
      return say(v.name, 'You can see the lights from the tower. Do climb up and look. You made that.');
    }
    if (v.id === 'warden') {
      if (!S.hunt) return say(v.name, 'The path through the Thornwood is overrun. Beat 3 bramblehogs for me, then Old Mossjaw at the far end. Bring cooked fish, and a copper sword if you can make one.', [["I'll clear it", () => { S.hunt = 1; save(); draw(); }], ['Not today', close]]);
      if (S.hunt === 1 && S.hogs >= 3 && S.boss) return say(v.name, 'Quiet in there for the first time in years. You have earned this: 100 coins, and my thanks.', [['Thank you', () => { S.hunt = 2; S.pack.coin = has('coin') + 100; gain('Combat', 150); save(); draw(); toast('Quest complete: Thorns in the Path'); }]]);
      return say(v.name, S.hunt === 2 ? 'Something always grows back in there. Visit whenever your sword gets restless.' : `Bramblehogs beaten: ${S.hogs} of 3. Mossjaw ${S.boss ? 'is beaten' : 'still sits at the far end'}. Eat before your health runs low.`);
    }
    say(v.name, v.line);
  }
  const has = k => S.pack[k] || 0, listed = o => Object.entries(o).map(([k, n]) => count(k, n)).join(' + ');
  function trade(v, text) {
    const goods = Object.keys(PRICE).filter(has), made = ['smoked', 'pie', 'bell', 'lamp'].filter(has), worth = l => l.reduce((t, k) => t + PRICE[k] * has(k), 0);
    const sell = l => () => { const w = worth(l); for (const k of l) S.pack[k] = 0; S.pack.coin = has('coin') + w; save(); draw(); trade(v, `${count('coin', w)} for the lot. Pleasure.`); };
    const choices = []; if (made.length) choices.push([`Sell what you made (${worth(made)})`, sell(made)]); if (goods.length > made.length) choices.push([`Sell everything (${worth(goods)})`, sell(goods)]);
    for (const t in TOOLS) if (!has(t)) choices.push([`Buy ${ITEMS[t].one} (${TOOL_COST})`, () => { if (has('coin') < TOOL_COST) return trade(v, `That is ${TOOL_COST} coins. You have ${has('coin')}. Cooked food and copperwork sell best.`); S.pack.coin -= TOOL_COST; S.pack[t] = 1; save(); draw(); trade(v, `One ${ITEMS[t].one}. You will notice the difference.`); }]);
    say(v.name, text || `I buy most things and sell good tools. A better tool works a third faster. You have ${count('coin', has('coin'))}.`, [...choices, ['Goodbye', close]]);
  }
  // one panel serves the bank and every shop: rows of icon, name, note and buttons
  function sheet(title, note, rows, foot = []) {
    $('talk').hidden = true; $('sheetname').textContent = title; $('sheetnote').textContent = note;
    const btn = ([t, f, off, name]) => { const b = document.createElement('button'); b.textContent = t; b.disabled = !!off; if (name) b.ariaLabel = name; b.onclick = f; return b; };
    $('rows').replaceChildren(...rows.map(r => { const li = document.createElement('li'), txt = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); li.innerHTML = r.k ? icon(r.k) : `<i style="background:${r.color}"></i>`; b.textContent = r.name; s.textContent = r.note; txt.append(b, s); li.append(txt, ...r.btns.map(btn)); return li; }));
    $('sheetfoot').replaceChildren(...foot.map(btn), btn(['Done', close])); const was = $('sheet').hidden; $('sheet').hidden = false; if (was) $('sheetfoot').lastChild.focus({ preventScroll: true });
  }
  const cap = t => t[0].toUpperCase() + t.slice(1);
  function bank(v) {
    const move = (from, to, k, n) => { from[k] -= n; to[k] = (to[k] || 0) + n; }, done = () => { save(); draw(); bank(v); }, gear = ['sword', 'shield', 'steel', 'bulwark', 'quilt', 'scale', 'charm', 'boots', 'rod', 'axe', 'pick', 'token'];
    const kinds = Object.keys(ITEMS).filter(k => has(k) || S.bank[k]).sort((a, b) => (b === 'coin') - (a === 'coin'));
    sheet('Hasarock Bank', kinds.length ? 'If you are knocked out, a quarter of the coins you carry are lost. Coins in here are safe.' : 'You have nothing to store yet. Come back when your pack is heavier.', kinds.map(k => ({ k, name: cap(ITEMS[k].many), note: `Pack ${has(k)}, bank ${S.bank[k] || 0}`, btns: [['Store', () => { move(S.pack, S.bank, k, has(k)); done(); }, !has(k), `Store ${ITEMS[k].many}`], ['Take', () => { move(S.bank, S.pack, k, S.bank[k]); done(); }, !S.bank[k], `Take ${ITEMS[k].many}`]] })),
      [['Store all but gear', () => { for (const k in ITEMS) if (has(k) && !gear.includes(k)) move(S.pack, S.bank, k, has(k)); done(); }, !Object.keys(ITEMS).some(k => has(k) && !gear.includes(k))]]);
  }
  const purse = () => `You have ${count('coin', has('coin'))}${S.bank.coin ? `, and ${S.bank.coin} in the bank` : ''}.`;
  function shop(v) {
    const { say: line, stock } = SHOPS[v.id];
    sheet(v.name, `${line} ${purse()}`, Object.entries(stock).map(([k, cost]) => { const own = k !== 'draught' && (has(k) || S.bank[k]); return { k, name: cap(ITEMS[k].one), note: ITEMS[k].does + (k === 'draught' && has(k) ? `. You have ${has(k)}` : ''), btns: [[own ? 'Owned' : `${cost} coins`, () => { S.pack.coin -= cost; S.pack[k] = has(k) + 1; save(); draw(); toast(`Bought: ${ITEMS[k].one}`); shop(v); }, own || has('coin') < cost, own ? '' : `Buy ${ITEMS[k].one} for ${cost} coins`]] }; }));
  }
  function dyes(v) {
    sheet(v.name, `Every tunic is ${DYE_COST} coins, and I fit it while you wait. ${purse()}`, Object.entries(DYES).map(([name, color]) => ({ color, name, note: S.tunic === name ? 'You are wearing this' : 'Changes how you look', btns: [[S.tunic === name ? 'Worn' : `${DYE_COST} coins`, () => { S.pack.coin -= DYE_COST; S.tunic = name; api.dress(color); save(); draw(); dyes(v); }, S.tunic === name || has('coin') < DYE_COST, `Buy ${name}`]] })));
  }
  const canMake = r => !(r.once && has(r.make)) && level(S.xp[r.skill]) >= r.lvl && Object.keys(r.from).every(k => has(k) >= r.from[k]);
  function bench(n) {
    const list = RECIPES[n.station], open = list.filter(canMake);
    say(n.station === 'cook' ? 'Cooking' : 'Smithing', list.map(r => { const name = ITEMS[r.make].one; return `${name[0].toUpperCase() + name.slice(1)}: ${listed(r.from)}${level(S.xp[r.skill]) < r.lvl ? ` (needs ${r.skill} level ${r.lvl})` : ''}.`; }).join(' '),
      [...open.map(r => [`Make ${r.once ? ITEMS[r.make].one : ITEMS[r.make].many}`, () => { act = { n, r, t: 0 }; toast('Working…'); }]), [open.length ? 'Not now' : 'Nothing to make yet', close]]);
  }

  function begin(n) { act = { n, t: 0 }; toast(`${n.kind === 'trout' ? 'Fishing' : n.kind === 'log' ? 'Chopping' : n.kind === 'ore' ? 'Mining' : 'Picking'}…`); }
  const stop = () => { act = null; };
  function work(n) { api.calm(); if (n.station) { stop(); api.walkTo(n.to, () => RECIPES[n.station] ? bench(n) : api.door(n.station)); return; } if (n.gone > 0) { toast(n.kind === 'log' ? 'Only a stump. Give it a moment.' : 'Nothing here yet.'); return; } stop(); api.walkTo(n.to, () => begin(n)); }
  const talking = () => !$('talk').hidden || !$('sheet').hidden;
  function update(dt, me, walking) {
    for (const n of NODES) if (n.gone > 0) { n.gone -= dt; if (n.gone <= 0) n.mesh.visible = true; }
    if (act && walking) stop();
    if (act?.r) {
      const { r } = act; act.t += dt; api.swing(act.n);
      if (act.t > 1.4) { act.t = 0; for (const k in r.from) S.pack[k] -= r.from[k]; S.pack[r.make] = has(r.make) + 1; if (!gain(r.skill, r.xp)) toast(`+1 ${ITEMS[r.make].one}, +${r.xp} ${r.skill} xp`); save(); draw(); if (!canMake(r)) stop(); }
    } else if (act) {
      const { n } = act; act.t += dt; api.swing(n);
      const it = ITEMS[n.kind], tool = Object.keys(TOOLS).find(t => TOOLS[t] === n.kind), wait = n.kind === 'leek' ? .8 : Math.max(1.3, 2.7 - level(S.xp[it.skill]) * .12) * (tool && has(tool) ? .67 : 1);
      if (act.t > wait) {
        act.t = 0; S.pack[n.kind] = (S.pack[n.kind] || 0) + 1; if (!gain(it.skill, it.xp)) toast(`+1 ${it.one}, +${it.xp} ${it.skill} xp`); save(); draw();
        n.taken = (n.taken || 0) + 1; if (n.kind === 'leek' || (n.kind !== 'trout' && n.taken % 3 === 0)) { n.gone = n.kind === 'leek' ? 14 : 10; n.mesh.visible = false; stop(); }
      }
    }
    // the closest thing to do, offered as a button
    let best = 3.4, found = null;
    if (!act && !talking()) {
      for (const n of NODES) if (!(n.gone > 0)) { const d = Math.hypot(n.to[0] - me.x, n.to[1] - me.z); if (d < best) { best = d; found = { label: ITEMS[n.kind].verb, go: () => work(n) }; } }
      for (const n of STATIONS) { const d = Math.hypot(n.to[0] - me.x, n.to[1] - me.z); if (d < best - .4) { best = d; found = { label: n.label, go: () => work(n) }; } }
      for (const v of VILLAGERS) { const d = Math.hypot(v.x - me.x, v.z - me.z); if (d < best + 1.3) { best = d; found = { label: `Talk to ${v.name.split(',')[0]}`, go: () => talk(v) }; } }
    }
    const foe = !act && !talking() && api.foe(); if (foe && (!found || foe.d < best)) found = foe;
    if (found?.label !== near?.label) { $('act').hidden = !found; $('act').textContent = found ? found.label : ''; } near = found;
  }
  $('act').onclick = () => { near?.go(); api.focus(); };
  $('pack').onclick = () => { const p = $('panel'); p.hidden = !p.hidden; $('pack').setAttribute('aria-expanded', !p.hidden); };
  $('slots').onclick = e => { const b = e.target.closest('[data-eat]'); if (b) api.eat(b.dataset.eat); };
  function slain(kind) { if (S.hunt === 1) { if (kind === 'hog') S.hogs = Math.min(3, S.hogs + 1); if (kind === 'boss') S.boss = 1; } }
  draw(); api.dress(DYES[S.tunic]);
  return { toast, gain, count, slain, level: k => level(S.xp[k]), item: k => ITEMS[k].one, refresh() { save(); draw(); }, update, stop, talk, work, use: () => near?.go(), close, get acting() { return !!act; }, get talking() { return talking(); }, state: S };
}
