/* Silnik pokera: talia, ocena układów, szanse na wygraną. */
(function (root) {
  const SUITS = ['s', 'h', 'd', 'c'];
  const SYM = { s: '♠', h: '♥', d: '♦', c: '♣' };
  const RCH = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  const rch = r => RCH[r] || String(r);
  const GEN = {
    2: 'dwójek', 3: 'trójek', 4: 'czwórek', 5: 'piątek', 6: 'szóstek', 7: 'siódemek',
    8: 'ósemek', 9: 'dziewiątek', 10: 'dziesiątek', 11: 'waletów', 12: 'dam', 13: 'króli', 14: 'asów'
  };
  const HAND_NAMES = ['Wysoka karta', 'Para', 'Dwie pary', 'Trójka', 'Strit', 'Kolor', 'Full', 'Kareta', 'Poker', 'Poker królewski'];
  const HAND_INFO = [
    { ex: 'As Jd 8c 5h 2s', desc: 'Nic się nie łączy — liczy się najwyższa karta.' },
    { ex: 'Kh Kc 9s 6d 3c', desc: 'Dwie karty tej samej wysokości.' },
    { ex: '8s 8d 4h 4c As', desc: 'Dwie różne pary.' },
    { ex: '7c 7h 7s Qd 2c', desc: 'Trzy karty tej samej wysokości.' },
    { ex: '5d 6c 7h 8s 9d', desc: 'Pięć kart po kolei, znaczki dowolne. Cztery po kolei to jeszcze nie strit!' },
    { ex: 'Ah Jh 9h 6h 3h', desc: 'Pięć kart z tym samym znaczkiem, np. same ♥. Nie muszą być po kolei.' },
    { ex: 'Qs Qh Qd 5c 5s', desc: 'Trójka + para naraz.' },
    { ex: '9s 9h 9d 9c Ks', desc: 'Cztery karty tej samej wysokości.' },
    { ex: '4c 5c 6c 7c 8c', desc: 'Pięć kart po kolei z tym samym znaczkiem. Bardzo rzadki!' },
    { ex: 'Th Jh Qh Kh Ah', desc: '10-J-Q-K-A z tym samym znaczkiem. Najlepszy układ świata 👑' }
  ];

  const key = c => c.r + c.s;
  function newDeck() { const d = []; for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ r, s }); return d; }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function parse(str) {
    const map = { T: 10, J: 11, Q: 12, K: 13, A: 14 };
    return str.trim().split(/\s+/).map(t => { const s = t.slice(-1), r = t.slice(0, -1); return { r: map[r] || parseInt(r, 10), s }; });
  }

  function eval5(cards) {
    const rs = cards.map(c => c.r).sort((a, b) => b - a);
    const flush = cards.every(c => c.s === cards[0].s);
    let sh = 0;
    if (new Set(rs).size === 5) {
      if (rs[0] - rs[4] === 4) sh = rs[0];
      else if (rs[0] === 14 && rs[1] === 5) sh = 5;
    }
    const cnt = {}; rs.forEach(r => cnt[r] = (cnt[r] || 0) + 1);
    const g = Object.keys(cnt).map(r => [cnt[r], +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const kick = g.map(x => x[1]);
    let cat, tb;
    if (sh && flush) { cat = sh === 14 ? 9 : 8; tb = [sh]; }
    else if (g[0][0] === 4) { cat = 7; tb = kick; }
    else if (g[0][0] === 3 && g[1][0] === 2) { cat = 6; tb = kick; }
    else if (flush) { cat = 5; tb = rs; }
    else if (sh) { cat = 4; tb = [sh]; }
    else if (g[0][0] === 3) { cat = 3; tb = kick; }
    else if (g[0][0] === 2 && g[1][0] === 2) { cat = 2; tb = kick; }
    else if (g[0][0] === 2) { cat = 1; tb = kick; }
    else { cat = 0; tb = rs; }
    let score = cat; for (let i = 0; i < 5; i++) score = score * 15 + (tb[i] || 0);
    return { cat, score, tb, cards };
  }

  const COMBOS = {};
  function combos(n) {
    if (COMBOS[n]) return COMBOS[n];
    const out = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++)
      for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) out.push([a, b, c, d, e]);
    return (COMBOS[n] = out);
  }
  function best(cards) {
    if (cards.length < 5) return null;
    let top = null;
    for (const idx of combos(cards.length)) { const ev = eval5(idx.map(i => cards[i])); if (!top || ev.score > top.score) top = ev; }
    return top;
  }

  function describe(ev) {
    const t = ev.tb;
    switch (ev.cat) {
      case 0: return `Wysoka karta: ${rch(t[0])}`;
      case 1: return `Para ${GEN[t[0]]}`;
      case 2: return `Dwie pary: ${GEN[t[0]]} i ${GEN[t[1]]}`;
      case 3: return `Trójka ${GEN[t[0]]}`;
      case 4: return `Strit do ${rch(t[0])}`;
      case 5: return `Kolor (najwyższa ${rch(t[0])})`;
      case 6: return `Full: ${GEN[t[0]]} na ${GEN[t[1]]}`;
      case 7: return `Kareta ${GEN[t[0]]}`;
      case 8: return `Poker do ${rch(t[0])}`;
      default: return 'Poker królewski 👑';
    }
  }

  /* Szansa na wygraną metodą Monte Carlo */
  function equity(hole, board, nOpp, iters = 300) {
    if (nOpp <= 0) return 1;
    const known = new Set(hole.concat(board).map(key));
    const deck = newDeck().filter(c => !known.has(key(c)));
    const need = 5 - board.length;
    let won = 0;
    for (let it = 0; it < iters; it++) {
      let m = deck.length;
      const draw = () => { const j = Math.floor(Math.random() * m); m--; const t = deck[j]; deck[j] = deck[m]; deck[m] = t; return t; };
      const b = board.slice(); for (let i = 0; i < need; i++) b.push(draw());
      const me = best(hole.concat(b)).score;
      let lose = false, tie = 0;
      for (let o = 0; o < nOpp; o++) {
        const s = best([draw(), draw()].concat(b)).score;
        if (s > me) { lose = true; break; }
        if (s === me) tie++;
      }
      if (!lose) won += 1 / (tie + 1);
    }
    return won / iters;
  }

  /* Prosta ocena kart startowych (w stylu Chena) */
  function startScore([a, b]) {
    const hi = Math.max(a.r, b.r), lo = Math.min(a.r, b.r);
    const base = r => (r === 14 ? 10 : r === 13 ? 8 : r === 12 ? 7 : r === 11 ? 6 : r / 2);
    let s = base(hi);
    if (hi === lo) return Math.max(s * 2, 5);
    if (a.s === b.s) s += 2;
    const gap = hi - lo - 1;
    s -= [0, 1, 2, 4][gap] ?? 5;
    if (gap <= 1 && hi < 12) s += 1;
    return s;
  }
  function startLabel(cards) {
    const [a, b] = cards, hi = Math.max(a.r, b.r), lo = Math.min(a.r, b.r), s = startScore(cards);
    const name = hi === lo ? `Para ${GEN[hi]}` : `${rch(hi)}-${rch(lo)}${a.s === b.s ? ' w jednym kolorze' : ''}`;
    const tier = s >= 10 ? 'świetne 🔥' : s >= 7 ? 'dobre 👍' : s >= 5 ? 'takie sobie 🤔' : 'słabe 🙈';
    return `${name} — ${tier}`;
  }

  /* Losowa ręka z wybranym układem (do quizów) */
  function makeHand(cat) {
    if (cat === 9) { const s = pick(SUITS); return shuffle([10, 11, 12, 13, 14].map(r => ({ r, s }))); }
    if (cat === 8) { const s = pick(SUITS), h = randInt(5, 13); const rs = h === 5 ? [14, 2, 3, 4, 5] : [h, h - 1, h - 2, h - 3, h - 4]; return shuffle(rs.map(r => ({ r, s }))); }
    if (cat === 7) { const r = randInt(2, 14); let k; do { k = randInt(2, 14); } while (k === r); return shuffle(SUITS.map(s => ({ r, s })).concat([{ r: k, s: pick(SUITS) }])); }
    for (let i = 0; i < 200000; i++) { const h = shuffle(newDeck()).slice(0, 5); if (eval5(h).cat === cat) return h; }
    return null;
  }

  /* HTML kart */
  function cardHTML(c, opt = {}) {
    if (!c || opt.back) return `<span class="card back${opt.sm ? ' sm' : ''}"></span>`;
    const red = c.s === 'h' || c.s === 'd';
    return `<span class="card s-${c.s}${red ? ' red' : ''}${opt.sm ? ' sm' : ''}${opt.big ? ' big' : ''}"><span class="cr${c.r === 10 ? ' ten' : ''}">${rch(c.r)}</span><span class="cs">${SYM[c.s]}\uFE0E</span></span>`;
  }
  function handHTML(cards, opt = {}) { return `<span class="hand">${cards.map(c => cardHTML(c, opt)).join('')}</span>`; }
  const sortHand = cards => cards.slice().sort((a, b) => b.r - a.r);

  const api = { SUITS, SYM, rch, GEN, HAND_NAMES, HAND_INFO, key, newDeck, shuffle, pick, parse, eval5, best, describe, equity, startScore, startLabel, makeHand, cardHTML, handHTML, sortHand };
  root.Poker = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
