/* Lekcje, quizy i nawigacja */
const App = (function () {
  const P = Poker;
  const $app = () => document.getElementById('app');
  const pick = P.pick, shuffle = P.shuffle, H = P.handHTML, C = P.cardHTML;
  const cards = s => H(P.parse(s));
  const cardsSm = s => H(P.parse(s), { sm: true });

  const CHEERS = ['Waauu! Super, Dzidzia! 🎉', 'Ekstra! 💖', 'Brrrawo, Dzidziunia! 👑', 'Mistrzyni! 🏆', 'Dokładnie tak, Dzidzia! ✨', 'Ale jesteś dobra! 😻'];
  const OOPS = ['Oj Dzidziunia! 🙈', 'Jeeezu, Dzidziuś! 😹', 'Ojojoj… prawie! 🙀', 'Nie tym razem, Dzidzia 😿'];
  const PETS_HAPPY = [['😻', 'Waauu!'], ['🐶', 'Ekstra!'], ['🐩', 'Brrrawo!'], ['😼', 'Super, Dzidzia!'], ['🐕', 'No proszę! 😍'], ['🐱', 'Mistrzyni!']];
  const PETS_SAD = [['🙀', 'Oj Dzidziunia!'], ['🐶', 'Jeeezu, Dzidziuś!'], ['😿', 'Ojojoj…'], ['🐩', 'Nic to, następnym razem!']];

  let petTimer = null;
  function pet(happy = true, force = false) {
    if (!force && Math.random() > 0.65) return;
    const [em, line] = pick(happy ? PETS_HAPPY : PETS_SAD);
    const el = document.getElementById('pet');
    el.querySelector('.critter').textContent = em;
    el.querySelector('.bubble').textContent = line;
    el.classList.remove('hidden');
    clearTimeout(petTimer);
    petTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  /* ---------- postęp ---------- */
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('dzidzia-poker') || '{}'); } catch (e) { return {}; } },
    set(id, score, total) {
      try { const s = store.get(); const prev = s[id]; if (!prev || score / total >= prev.score / prev.total) s[id] = { score, total }; localStorage.setItem('dzidzia-poker', JSON.stringify(s)); } catch (e) { }
    }
  };

  /* ---------- wygląd kart ---------- */
  const BACKS = [
    ['rozowe-cetki', 'Różowe cętki'], ['klasyczna', 'Klasyczna'], ['hot-pink', 'Hot pink'], ['barbie', 'Barbie'],
    ['lila', 'Lila'], ['teczowa', 'Tęczowa'], ['sniezna', 'Śnieżna pantera'], ['czarno-zlota', 'Czarno-złota'],
    ['miedziana', 'Miedziana'], ['gepard', 'Gepard'],
    ['romby-czerwona', 'Romby czerwone'], ['romby-fioletowa', 'Romby fioletowe'], ['kasyno-czerwona', 'Kasyno czerwone'], ['kasyno-fioletowa', 'Kasyno fioletowe']
  ];
  // sukno + rant stołu: [id, nazwa, podgląd sukna, podgląd rantu]
  const WOOD = 'linear-gradient(180deg, #9a6532, #52300f)';
  const FELTS = [
    ['zielony', 'Zielony klasyk', '#1f6e50', WOOD], ['rozowy', 'Różowy', '#f679b4', WOOD], ['bordo', 'Bordowy', '#861340', WOOD],
    ['granat', 'Granatowy', '#21468a', WOOD], ['lampart', 'Różowy w panterkę', '#f679b4', 'url(leopard.svg) 0 0 / 40px']
  ];
  const prefs = {
    get() { try { return Object.assign({ back: 'rozowe-cetki', four: true, sound: true, theme: 'light', felt: 'zielony' }, JSON.parse(localStorage.getItem('dzidzia-prefs') || '{}')); } catch (e) { return { back: 'rozowe-cetki', four: true, sound: true, felt: 'zielony' }; } },
    set(k, v) { const p = prefs.get(); p[k] = v; try { localStorage.setItem('dzidzia-prefs', JSON.stringify(p)); } catch (e) { } applyPrefs(p); }
  };
  function applyPrefs(p = prefs.get()) {
    document.documentElement.style.setProperty('--back', `url(backs/${p.back}.svg)`);
    document.body.classList.toggle('four', !!p.four);
    document.documentElement.dataset.felt = p.felt || 'zielony';
    if (typeof Sound !== 'undefined') Sound.setEnabled(p.sound !== false);
    applyTheme(p);
  }
  const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme(p = prefs.get()) {
    const dark = p.theme === 'dark' || (p.theme === 'auto' && darkMQ && darkMQ.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', dark ? '#160d14' : '#ff3d8f');
  }
  if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', () => applyTheme());
  const SAMPLE = 'Ah Ks Qd Jc';
  function settingsHTML() {
    const p = prefs.get();
    return `<div class="panel sheet" onclick="event.stopPropagation()">
      <h2>😼🔧 Ustawienia</h2>
      <div class="lbl">Kolory znaczków</div>
      <div class="decks">
        <button class="dk${p.four ? ' on' : ''}" onclick="App.setFour(true)"><span class="fourp">${H(P.parse(SAMPLE), { sm: true })}</span><span><b>Tryb Dzidziuniowy 💖</b><br><span class="small">Każdy znaczek ma swój kolor: tak będzie Ci łatwiej na początku odróżniać kolory!</span></span></button>
        <button class="dk${!p.four ? ' on' : ''}" onclick="App.setFour(false)"><span class="two">${H(P.parse(SAMPLE), { sm: true })}</span><span><b>Klasyczny</b><br><span class="small">2 kolory: czerwony i czarny</span></span></button>
      </div>
      <div class="lbl">Tył karty</div>
      <div class="backs">${BACKS.map(([id, name]) => `<button class="bk${p.back === id ? ' on' : ''}" onclick="App.setBack('${id}')">
        <span class="card back" style="--back:url(backs/${id}.svg)"></span><span>${name}</span></button>`).join('')}</div>
      <div class="lbl">Stół</div>
      <div class="felts">${FELTS.map(([id, name, f, r]) => `<button class="fl${(p.felt || 'zielony') === id ? ' on' : ''}" onclick="App.setFelt('${id}')">
        <span class="fl-mini" style="background:${r}"><i style="background:${f}"></i></span><span>${name}</span></button>`).join('')}</div>
      <div class="lbl">Wygląd</div>
      <div class="themes">${[['light', '☀️', 'Jasny'], ['dark', '🌙', 'Ciemny'], ['auto', '📱', 'Jak w telefonie']].map(([id, ic, name]) =>
        `<button class="th${(p.theme || 'light') === id ? ' on' : ''}" onclick="App.setTheme('${id}')"><span class="th-ico">${ic}</span><b>${name}</b></button>`).join('')}</div>
      <div class="lbl">Dźwięki</div>
      <div class="decks snd">
        <button class="dk${p.sound !== false ? ' on' : ''}" onclick="App.setSound(true)"><span class="rs-ico">🔊</span><span><b>Włączone</b><br><span class="small">Klik, karty, żetony i brawa</span></span></button>
        <button class="dk${p.sound === false ? ' on' : ''}" onclick="App.setSound(false)"><span class="rs-ico">🔇</span><span><b>Wyłączone</b><br><span class="small">Cisza przy stole</span></span></button>
      </div>
      <div class="lbl">Postępy</div>
      <button class="dk reset" onclick="App.resetProgress()"><span class="rs-ico">🧹</span><span><b>Wyzeruj postępy</b><br><span class="small">Gwiazdki z lekcji i obejrzane rozdania. Wygląd kart zostaje.</span></span></button>
      <button class="dk reset" onclick="App.resetCollection()"><span class="rs-ico">🗑️</span><span><b>Wyzeruj kolekcję</b><br><span class="small">Usuwa wszystkie zdobyte pieski, kotki i pączki (także legendarne). Postępy w lekcjach zostają.</span></span></button>
      <div class="set-nav"><button class="l3-btn ghost" onclick="App.cancelSettings()">Anuluj</button><button class="l3-btn main" onclick="App.closeSettings()">Gotowe</button></div></div>`;
  }
  let prefsSnap = null;
  function settings() {
    let m = document.getElementById('settings');
    if (!m) { prefsSnap = JSON.stringify(prefs.get()); m = document.createElement('div'); m.id = 'settings'; m.className = 'modal'; m.onclick = closeSettings; document.body.appendChild(m); }
    m.innerHTML = settingsHTML();
  }
  function closeSettings() { const m = document.getElementById('settings'); if (m) m.remove(); prefsSnap = null; }
  // Anuluj: przywraca ustawienia sprzed otwarcia okna
  function cancelSettings() {
    if (prefsSnap) { try { localStorage.setItem('dzidzia-prefs', prefsSnap); } catch (e) { } applyPrefs(); if (typeof syncSound === 'function') syncSound(); }
    closeSettings();
  }

  /* ---------- pomocnicze do slajdów ---------- */
  const cardList = str => P.parse(str).map(c => C(c)).join('');
  const SUITNAME = { s: 'pik', h: 'kier', d: 'karo', c: 'trefl' };
  const suitTiles = (list, named) => `<div class="suittiles${list.length === 4 ? ' four' : ''}">${list.map(x => `<div class="stile"><span class="sym s-${x}">${P.SYM[x]}\uFE0E</span>${named ? `<span class="sname">${SUITNAME[x]}</span>` : ''}</div>`).join('')}</div>`;
  function slideHTML(sl) {
    if (typeof sl === 'string') return `<div class="slide">${sl}</div>`;
    return `<div class="slide2${sl.classic ? ' classic' : ''}"><div class="s-visual">${sl.v || ''}</div><h2 class="s-title">${sl.t}</h2><div class="s-body">${sl.b}</div>${sl.note ? `<div class="s-note">${sl.note}</div>` : ''}</div>`;
  }

  const pcard = (av, name, tag) => `<div class="pcard"><span class="pc-av">${av}</span><span class="pc-tag">${tag}</span></div>`;
  const seats = list => `<div class="seatsrow">${list.map(([av, txt, cls]) => `<div class="seat2 ${cls || ''}"><span class="s2-av">${av}</span>${txt ? `<span class="s2-b">${txt}</span>` : ''}</div>`).join('')}</div>`;
  const pill = (a, b) => `<div class="bpair">${icon('chip-sb', 'ichip big')}<b>${a}</b><span>i</span>${icon('chip-bb', 'ichip big')}<b>${b}</b></div>`;

  /* ---------- pułapki ---------- */
  const SUIT_HINT = 'Pamiętaj: <b>kolor</b> w kartach to <b>znaczek</b> (♠ ♥ ♦ ♣), a nie czerwony/czarny! ♥ i ♦ są czerwone, ale to dwa <b>różne</b> kolory. Kolor = 5 kart z <b>tym samym znaczkiem</b>.';
  const STRAIGHT_HINT = 'Uwaga: <b>strit</b> to dopiero <b>5 kart po kolei</b>. Cztery po kolei to jeszcze nic 😉';
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function fakeFlush() {
    for (;;) {
      const suits = Math.random() < 0.5 ? ['h', 'd'] : ['s', 'c'];
      const h = shuffle(P.newDeck().filter(c => suits.includes(c.s))).slice(0, 5);
      if (new Set(h.map(c => c.s)).size < 2 || Math.min(...suits.map(su => h.filter(c => c.s === su).length)) < 2) continue;
      if (P.eval5(h).cat === 0) return h;
    }
  }
  function fakeStraight() {
    for (;;) {
      const lo = randInt(2, 11), x = randInt(2, 14);
      const h = [lo, lo + 1, lo + 2, lo + 3, x].map(r => ({ r, s: pick(P.SUITS) }));
      if (P.eval5(h).cat === 0 && new Set(h.map(c => c.s)).size > 1) return h;
    }
  }

  /* ---------- pytania ---------- */
  function mkQ({ prompt, show = '', right, wrong, why, hints = {} }) {
    const opts = shuffle([right, ...wrong]);
    const h = {}; opts.forEach((o, i) => { if (hints[o]) h[i] = hints[o]; });
    return { prompt, show, opts, correct: opts.indexOf(right), why, layout: 'list', hints: h };
  }
  function twoWay(prompt, a, b, aWins, why, show = '', hint = '') {
    const hints = hint ? { [aWins ? 1 : 0]: hint } : {};
    return { prompt, show, opts: [a, b], correct: aWins ? 0 : 1, why, layout: 'hands', hints };
  }
  const handHints = cat => {
    const h = {};
    if (cat !== 5) h['Kolor'] = SUIT_HINT;
    if (cat !== 4) h['Strit'] = STRAIGHT_HINT;
    return h;
  };
  const sharesCard = (a, b) => { const k = new Set(a.map(P.key)); return b.some(c => k.has(P.key(c))); };

  function genHigherCard() {
    let a, b;
    do { const d = shuffle(P.newDeck()); a = d[0]; b = d[1]; } while (a.r === b.r);
    return twoWay('Dzidziunia, która karta jest wyższa?', C(a, { big: true }), C(b, { big: true }), a.r > b.r,
      'Kolejność: 2 < 3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A');
  }
  function genWhatHand() {
    const cat = pick([0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8, 9]);
    const hand = P.sortHand(P.makeHand(cat)), ev = P.eval5(hand);
    const wrong = shuffle(P.HAND_NAMES.filter((n, i) => i !== ev.cat)).slice(0, 3);
    return mkQ({ prompt: 'Dzidziunia, jaki to układ?', show: H(hand, { big: true }), right: P.HAND_NAMES[ev.cat], wrong, why: `To <b>${P.describe(ev)}</b>. ${P.HAND_INFO[ev.cat].desc}`, hints: handHints(ev.cat) });
  }
  function genTrap(kind) {
    const hand = P.sortHand(kind === 'flush' ? fakeFlush() : fakeStraight()), ev = P.eval5(hand);
    const bait = kind === 'flush' ? 'Kolor' : 'Strit';
    const wrong = [bait, ...shuffle(P.HAND_NAMES.filter((n, i) => i !== ev.cat && n !== bait)).slice(0, 2)];
    const why = kind === 'flush'
      ? `To tylko <b>${P.describe(ev)}</b>. Wszystkie są ${hand[0].s === 'h' || hand[0].s === 'd' ? 'czerwone' : 'czarne'}, ale znaczki są różne, więc to <b>nie jest kolor</b>!`
      : `To tylko <b>${P.describe(ev)}</b>. Cztery karty po kolei to jeszcze <b>nie strit</b>, potrzeba pięciu!`;
    return mkQ({ prompt: 'Dzidziunia, jaki to układ?', show: H(hand, { big: true }), right: P.HAND_NAMES[ev.cat], wrong, why, hints: handHints(ev.cat) });
  }
  function genStronger() {
    if (Math.random() < 0.25) {
      const kind = pick(['flush', 'straight']);
      let t, pr; do { t = P.sortHand(kind === 'flush' ? fakeFlush() : fakeStraight()); pr = P.sortHand(P.makeHand(1)); } while (sharesCard(t, pr));
      const pairFirst = Math.random() < 0.5;
      const why = `Wygrywa <b>${P.describe(P.eval5(pr))}</b>! Druga ręka to tylko ${P.describe(P.eval5(t))}. ` + (kind === 'flush' ? 'Same czerwone/czarne karty to jeszcze nie kolor.' : 'Cztery po kolei to jeszcze nie strit.');
      return twoWay('Dzidziunia… która ręka jest mocniejsza?', H(pairFirst ? pr : t), H(pairFirst ? t : pr), pairFirst, why, '', kind === 'flush' ? SUIT_HINT : STRAIGHT_HINT);
    }
    let a, b, ea, eb, same;
    do {
      same = Math.random() < 0.3;
      if (same) { const c = pick([0, 1, 1, 2, 3]); a = P.makeHand(c); b = P.makeHand(c); }
      else { const [c1, c2] = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2); a = P.makeHand(c1); b = P.makeHand(c2); }
      a = P.sortHand(a); b = P.sortHand(b); ea = P.eval5(a); eb = P.eval5(b);
    } while (ea.score === eb.score || sharesCard(a, b));
    const [w, l] = ea.score > eb.score ? [ea, eb] : [eb, ea];
    const why = `Wygrywa <b>${P.describe(w)}</b> — bije: ${P.describe(l)}. ` +
      (w.cat === l.cat ? 'Ten sam układ, więc decydują wyższe karty.' : `${P.HAND_NAMES[w.cat]} jest wyżej w rankingu niż ${P.HAND_NAMES[l.cat].toLowerCase()}.`);
    return twoWay('Dzidziunia… która ręka jest mocniejsza?', H(a), H(b), ea.score > eb.score, why);
  }
  function genBest7() {
    let hole, board, ev;
    for (let t = 0; t < 40; t++) {
      const d = shuffle(P.newDeck()); hole = d.slice(0, 2); board = d.slice(2, 7);
      ev = P.best(hole.concat(board));
      if (ev.cat >= 2 || (ev.cat === 1 && Math.random() < 0.3)) break;
    }
    const wrong = shuffle(P.HAND_NAMES.filter((n, i) => i !== ev.cat && Math.abs(i - ev.cat) <= 3)).slice(0, 3);
    return mkQ({
      prompt: 'Dzidziunia, jaki masz najlepszy układ?',
      show: `<div class="lbl">Twoje karty</div>${H(hole)}<div class="lbl">Na stole</div>${H(board)}`,
      right: P.HAND_NAMES[ev.cat], wrong,
      why: `Najlepsze 5 kart: ${H(P.sortHand(ev.cards), { sm: true })} → <b>${P.describe(ev)}</b>`
    });
  }
  function genStartHand() {
    let a, b, sa, sb;
    do { const d = shuffle(P.newDeck()); a = d.slice(0, 2); b = d.slice(2, 4); sa = P.startScore(a); sb = P.startScore(b); } while (Math.abs(sa - sb) < 3);
    return twoWay('Dzidziunia, którą rękę startową lepiej zagrać?', H(P.sortHand(a), { big: true }), H(P.sortHand(b), { big: true }), sa > sb,
      `${P.startLabel(a)}<br>${P.startLabel(b)}`);
  }
  const mix = (...gens) => shuffle(gens.flat());
  const times = (n, f) => Array.from({ length: n }, () => f);

  /* ---------- lekcje ---------- */
  const LESSONS = [
    {
      id: 'karty', em: '🃏', icon: 'karty', title: 'Karty', sub: 'Talia, kolory i figury',
      slides: [
        { v: `<div class="deck52">${[0, 1, 2].map(k => `<span class="dk${k}">${C(null, { back: true })}</span>`).join('')}<span class="deck-n">52</span></div>`,
          t: 'Talia kart', b: 'W pokerze gramy zwykłą talią<br><b>52 kart</b>. Bez jokerów.' },
        { classic: true, v: suitTiles(['s', 'h', 'd', 'c'], true),
          t: 'Cztery kolory', b: 'W kartach „kolor” to <b>znaczek</b>:<br>pik, kier, karo i trefl.' },
        { classic: true, v: `<div class="vs">${suitTiles(['h'])}<span class="vs-op">≠</span>${suitTiles(['d'])}</div>`,
          t: 'Uwaga, pułapka!', b: '♥ i ♦ są <b>oba czerwone</b>,<br>ale to <b>dwa różne kolory</b>. Tak samo ♠ i ♣.',
          note: '💡 Dlatego przy stole masz włączony <b>Tryb Dzidziuniowy</b>: tam ♦ są niebieskie, a ♣ zielone. Można to zmienić w ⚙️ Ustawieniach.' },
        { classic: true, v: `<div class="vs">${suitTiles(['h'])}<span class="vs-op">=</span>${suitTiles(['s'])}</div>`,
          t: 'Wszystkie są równe', b: 'Żaden kolor nie jest lepszy.<br>Kier <b>nie bije</b> pika 😉' },
        { v: `<div class="fan">${cardList('2s 3h 4c 5d 6s 7h 8c 9d Ts')}</div>`,
          t: 'Karty z liczbami', b: 'Od <b>2</b> do <b>10</b>.<br>Im wyższa liczba, tym mocniejsza karta.' },
        { v: `<div class="faces">${[['Jh', 'walet'], ['Qc', 'dama'], ['Kd', 'król'], ['As', 'as']].map(([c, n]) => `<div class="face">${C(P.parse(c)[0])}<span class="fname">${n}</span></div>`).join('')}</div>`,
          t: 'Figury', b: 'Najwyższe są figury.<br><b>As</b> jest najwyższy ze wszystkich! 👑' },
        { v: `<div class="fan">${cardList('Ah 2c 3d 4s 5h')}</div>`,
          t: 'Ciekawostka o asie', b: 'W stricie <b>A-2-3-4-5</b><br>as udaje jedynkę 😉' },
        { v: `<div class="hb"><div class="hb-g"><div class="hb-l">Tylko dla Ciebie</div><div class="hb-c mine">${cardList('Kh Qh')}</div></div><div class="hb-g"><div class="hb-l">Wspólne, na stole</div><div class="hb-c board5">${cardList('9c 4d Jh 2s Ts')}</div></div></div>`,
          t: 'O co chodzi w grze?', b: 'Dostajesz <b>2 karty</b> tylko dla siebie.<br>Na stół wychodzi <b>5 wspólnych</b>.' },
        { v: '<img class="s-img" src="icons/podium.svg" alt="">',
          t: 'Jak się wygrywa?', b: 'Najlepszy <b>układ z 5 kart</b> wygrywa…<br>albo wygrywasz, gdy <b>wszyscy inni spasują</b> 😼' }
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Ile kart jest w talii do pokera?', right: '52', wrong: ['54', '48', '32'], why: 'Gramy talią 52 kart, bez jokerów.' }),
        mkQ({ prompt: 'Która karta jest najwyższa?', right: 'As (A)', wrong: ['Król (K)', 'Dama (Q)', 'Walet (J)'], why: 'As jest na samym szczycie.' }),
        mkQ({ prompt: 'Co oznacza litera Q?', right: 'Dama', wrong: ['Król', 'Walet', 'Królowa śniegu ❄️'], why: 'Q (od angielskiego „queen”) to dama.' }),
        mkQ({ prompt: 'Który znaczek to kier?', right: '♥', wrong: ['♠', '♦', '♣'], why: '♥ to kier, ♦ to karo, ♠ to pik, ♣ to trefl.' }),
        mkQ({ prompt: 'Karta ♥ i karta ♦: czy to ten sam kolor?', right: 'Nie! To dwa różne kolory', wrong: ['Tak, obie są czerwone', 'Zależy od dnia 😹'], why: SUIT_HINT }),
        mkQ({ prompt: 'Czy kier jest silniejszy od pika?', right: 'Nie, wszystkie kolory są równe', wrong: ['Tak', 'Tylko w piątki 😹'], why: 'W Texas Hold\'em kolory są równe. Liczy się wysokość kart i układ.' }),
        mkQ({ prompt: 'Ile kart dostajesz tylko dla siebie?', right: '2', wrong: ['5', '3', '7'], why: '2 karty Twoje + 5 wspólnych na stole.' })
      ], times(3, 0).map(genHigherCard))
    },
    {
      id: 'uklady', em: '🏆', icon: 'podium', title: 'Układy', sub: 'Co bije co', classic: true,
      slides: [
        { v: '<img class="s-img" src="icons/podium.svg" alt="">', t: 'Układy kart',
          b: 'Układ to <b>5 kart</b>, które razem coś znaczą.<br>Im <b>rzadszy</b> układ, tym <b>silniejszy</b>.',
          note: 'Poznamy je od najsłabszego do najsilniejszego. Nie musisz pamiętać wszystkiego, przy stole jest ściągawka 📝' },
        ...P.HAND_INFO.map((h, i) => ({
          v: `<div class="fan">${cardList(h.ex)}</div><div class="rank"><span>${i + 1} z 10</span><i>${Array.from({ length: 10 }, (_, k) => `<b class="${k <= i ? 'on' : ''}"></b>`).join('')}</i></div>`,
          t: P.HAND_NAMES[i], b: h.desc
        })),
        { v: `<div class="fan">${cardList('Ah Jd 9h 6d 3h')}</div><div class="verdict bad">❌ To NIE jest kolor</div>`,
          t: 'Pułapka nr 1', b: 'Wszystkie są <b>czerwone</b>, ale ♥ i ♦ to <b>różne znaczki</b>.<br>Kolor = 5 razy <b>ten sam</b> znaczek.' },
        { v: `<div class="fan">${cardList('5d 6c 7h 8s Kd')}</div><div class="verdict bad">❌ To NIE jest strit</div>`,
          t: 'Pułapka nr 2', b: 'Tylko <b>4 po kolei</b> (5-6-7-8), a do tego król.<br>Strit to dopiero <b>5</b> po kolei.' },
        { v: `<div class="handboard"><div>${cardList('Kh Kc 9s 6d 3c')}</div><div class="vs-op small">bije</div><div>${cardList('7h 7d As Qc 4s')}</div></div>`,
          t: 'A jak jest remis?', b: 'Gdy dwie osoby mają ten sam układ, wygrywa <b>wyższy</b>.<br>Para króli bije parę siódemek.',
          note: 'Jeśli i to jest równe, decyduje najwyższa pozostała karta, czyli tzw. <i>kicker</i>.' }
      ],
      quiz: () => mix(times(3, 0).map(genWhatHand), [genTrap('flush'), genTrap('straight')], times(5, 0).map(genStronger))
    },
    {
      id: 'rozdanie', em: '🎬', icon: 'rozdanie', title: 'Rozdanie', sub: 'Zagraj krok po kroku: flop, turn, river', guide: true,
      slides: [
        `<h2>Jak wygląda rozdanie 🎬</h2><ol class="steps">
          <li><b>Rozdanie:</b> każdy dostaje 2 zakryte karty → <i>zakłady</i></li>
          <li><b>Flop:</b> na stół wychodzą 3 wspólne karty → <i>zakłady</i></li>
          <li><b>Turn:</b> czwarta karta → <i>zakłady</i></li>
          <li><b>River:</b> piąta, ostatnia karta → <i>zakłady</i></li>
          <li><b>Pokazanie kart:</b> kto został do końca, odkrywa karty. Najlepszy układ zgarnia pulę! 🏆</li></ol>`,
        `<h2>Najlepsze 5 z 7 ✋</h2><p>Karty wspólne może wykorzystać każdy. Ze swoich 2 kart i 5 wspólnych wybierasz <b>najlepsze 5</b>.</p>
         <div class="lbl">Twoje karty</div>${cardsSm('Kh Ks')}<div class="lbl">Na stole</div>${cardsSm('Kd 7c 7h 2s 9d')}
         <p>Najlepsze 5: ${cardsSm('Kh Ks Kd 7c 7h')} = <b>Full!</b> 🎉</p>
         <p class="small">Możesz użyć obu swoich kart, jednej albo nawet żadnej.</p>`
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Ile kart wspólnych wychodzi na flopie?', right: '3', wrong: ['1', '2', '5'], why: 'Flop to od razu 3 karty. Potem turn (1) i river (1).' }),
        mkQ({ prompt: 'Jak nazywa się piąta, ostatnia karta wspólna?', right: 'River', wrong: ['Turn', 'Flop', 'Blind'], why: 'Kolejność: flop (3), turn (1), river (1).' }),
        mkQ({ prompt: 'Z ilu kart układasz swój układ?', right: 'Najlepsze 5 z 7', wrong: ['Tylko z moich 2', 'Ze wszystkich 7', 'Tylko z 5 wspólnych'], why: '2 Twoje + 5 wspólnych = 7, a z nich wybierasz najlepszą piątkę.' }),
        mkQ({ prompt: 'Ile kart wspólnych leży na stole po turnie?', right: '4', wrong: ['3', '5', '2'], why: 'Flop (3) + turn (1) = 4.' })
      ], times(4, 0).map(genBest7))
    },
    {
      id: 'zaklady', em: '🪙', icon: 'monety', title: 'Zakłady', sub: 'Żetony, blindy i pula, krok po kroku', live: 'bets',
      slides: [
        { v: '<img class="s-img" src="icons/monety.svg" alt="">', t: 'Żetony', b: 'To Twoja <b>kasa w grze</b> 💰<br>Każdy zaczyna z <b>taką samą</b> ilością.' },
        { v: `<div class="potdemo"><span class="chipbet">${icon('coin')} 20</span><span class="chipbet">${icon('coin')} 20</span><span class="chipbet">${icon('coin')} 20</span><span class="arrow">⬇</span><span class="pot big">Pula: <b>60</b> ${icon('coin')}</span></div>`,
          t: 'Pula', b: 'Postawione żetony lądują na środku, w <b>puli</b>.<br>Kto wygra rozdanie, <b>zgarnia całą pulę</b>! 🏆' },
        { v: icon('chip-d', 's-chip'), t: 'Dealer', b: 'Biały krążek <b>D</b> pokazuje, kto jest dealerem.<br>Po każdym rozdaniu przechodzi do <b>następnej osoby</b> ↻' },
        { v: `<div class="vs">${icon('chip-sb', 's-chip sm')}${icon('chip-bb', 's-chip sm')}</div>`, t: 'Blindy',
          b: 'Zanim ktokolwiek zobaczy karty, <b>dwie osoby</b> muszą coś wrzucić do puli.<br>To są <b>blindy</b>.' },
        { v: icon('chip-sb', 's-chip'), t: 'Small blind', b: 'Osoba <b>zaraz po lewej</b> od dealera wrzuca <b>małą</b> stawkę.' },
        { v: icon('chip-bb', 's-chip'), t: 'Big blind', b: '<b>Następna</b> osoba wrzuca <b>dużą</b> stawkę.' },
        { v: `<div class="bpairs">${pill(5, 10)}${pill(10, 20)}</div>`, t: 'Ile wynoszą?',
          b: 'Gracze <b>ustalają blindy przed grą</b>, np. 5 i 10 albo 10 i 20.<br>Zwykle <b>big blind = 2 × small blind</b>.', note: 'U nas przy stole: small blind <b>10</b>, big blind <b>20</b>.' },
        { v: '<div class="big-emoji">😴➡️🔥</div>', t: 'Po co blindy?', b: 'Dzięki nim w puli <b>zawsze coś jest</b>, więc jest o co grać.<br>Bez nich wszyscy czekaliby tylko na asy!' },
        { v: seats([['😼', 'D'], ['🐶', 'SB'], ['🐩', 'BB'], ['💖', 'zaczynasz!', 'hl']]), t: 'Kto zaczyna?',
          b: 'Przed flopem pierwsza mówi osoba <b>po lewej od big blinda</b>.<br>Po flopie zaczyna osoba <b>po lewej od dealera</b>.' },
        { v: '<div class="big-emoji">🏳️</div>', t: 'Pas', b: 'Oddajesz karty i <b>nie grasz dalej</b> w tym rozdaniu.<br>Nie tracisz już więcej żetonów.' },
        { v: '<div class="big-emoji">✋</div>', t: 'Czekam', b: 'Gdy <b>nikt nic nie postawił</b>, możesz nic nie dokładać i grać dalej.' },
        { v: '<div class="big-emoji">🤝</div>', t: 'Sprawdzam', b: 'Dokładasz <b>tyle samo</b>, ile postawił ktoś przed Tobą.' },
        { v: '<div class="big-emoji">💪</div>', t: 'Stawiam / podbijam', b: 'Stawiasz <b>więcej</b>.<br>Teraz inni muszą dorównać albo spasować.' },
        { v: '<div class="big-emoji">🔥</div>', t: 'All in', b: '<b>Wszystkie</b> żetony na stół!<br>Tylko z bardzo mocnymi kartami 😉' },
        { v: icon('coin', 's-chip'), t: 'A nominały?', b: 'Tutaj <b>nie liczysz</b> żetonów: wybierasz akcję, a gra <b>sama</b> wystawia odpowiednią kwotę ✨' },
        { v: '<div class="big-emoji">🎲</div>', t: 'Gotowa?', b: 'Teraz na żywo: wylosujesz miejsce przy stole i krok po kroku zobaczysz, <b>kto ile płaci</b>.' }
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Nikt jeszcze nic nie postawił w tej rundzie, a Ty nie chcesz dokładać. Co klikasz?', right: 'Czekam ✋', wrong: ['Pas 🏳️', 'All in 🔥', 'Podbijam 💪'], why: 'Czekanie nic nie kosztuje. Po co pasować za darmo? 😉' }),
        mkQ({ prompt: 'Kleszcz postawił 100, a Ty masz bardzo słabe karty. Co najrozsądniej zrobić?', right: 'Pas 🏳️', wrong: ['All in 🔥', 'Podbić do 300', 'Sprawdzić, bo szkoda'], why: 'Słabe karty + drogo = pas. Oszczędzasz żetony na lepsze rozdanie.' }),
        mkQ({ prompt: 'Co to jest big blind?', right: 'Obowiązkowa stawka przed rozdaniem', wrong: ['Okulary dealera 😎', 'Najsilniejsza karta', 'Kara za spóźnienie'], why: 'Big blind (20) i small blind (10) to obowiązkowe stawki dwóch osób po lewej od dealera.' }),
        mkQ({ prompt: 'Co znaczy „sprawdzam”?', right: 'Dokładam tyle, ile postawił ktoś inny', wrong: ['Podglądam karty innych 👀', 'Oddaję karty', 'Liczę żetony'], why: 'Sprawdzam = wyrównuję stawkę i gram dalej.' }),
        mkQ({ prompt: 'Co to jest pula?', right: 'Wszystkie żetony postawione w rozdaniu', wrong: ['Moje żetony', 'Karty na stole', 'Miska Kleszcza 🐶'], why: 'Pula to wszystko, co wszyscy postawili. Zwycięzca bierze całość.' }),
        mkQ({ prompt: 'Kiedy wygrywasz pulę bez pokazywania kart?', right: 'Gdy wszyscy inni spasują', wrong: ['Nigdy', 'Gdy mam parę', 'Gdy jestem dealerem'], why: 'Jeśli zostaniesz sama, pula jest Twoja, nawet ze słabymi kartami 😼' })
      ])
    },
    {
      id: 'start', em: '🧠', icon: 'wybor', title: 'Które karty grać', sub: 'Mądre wybory',
      slides: [
        { v: '<img class="s-img" src="icons/wybor.svg" alt="">', t: 'Nie graj każdej ręki',
          b: 'Nawet zawodowcy <b>pasują większość rozdań</b>.<br>Liczą się dobre karty na start.' },
        { v: `<div class="pairs">${['As Ah', 'Kd Ks', 'Ah Kh'].map(h => `<div>${cardList(h)}</div>`).join('')}</div><div class="verdict good">🔥 Świetne</div>`,
          t: 'Graj śmiało', b: 'Wysokie pary i <b>as z królem</b>.<br>Z takimi kartami możesz podbijać!' },
        { v: `<div class="pairs">${['Tc Td', 'Ad Qs', 'Kc Qc'].map(h => `<div>${cardList(h)}</div>`).join('')}</div><div class="verdict ok">👍 Dobre</div>`,
          t: 'Warto zagrać', b: 'Średnie pary i <b>dwie wysokie karty</b>.' },
        { v: `<div class="pairs">${['4s 4d', '9h 8h'].map(h => `<div>${cardList(h)}</div>`).join('')}</div><div class="verdict meh">🤔 Takie sobie</div>`,
          t: 'Ostrożnie', b: 'Małe pary albo karty <b>po kolei w jednym kolorze</b>.<br>Graj, gdy jest tanio.' },
        { v: `<div class="pairs">${['7c 2d', 'Js 4d'].map(h => `<div>${cardList(h)}</div>`).join('')}</div><div class="verdict bad">🙈 Słabe</div>`,
          t: 'Pas!', b: 'Niskie i <b>daleko od siebie</b>.<br>Oddaj je bez żalu 🏳️' },
        { v: '<div class="big-emoji">🐾</div>', t: 'Masz trenera!',
          b: 'Przy stole trener powie Ci: <b>jaki masz układ</b>, <b>ile masz szans</b> i <b>co kliknąć</b>.',
          note: 'Na początek słuchaj go, a z czasem zaczniesz to czuć sama. Bambek, Kleszcz i Suzie już czekają! 😼🐶🐩' }
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Która ręka startowa jest najsilniejsza?', right: cardsSm('As Ah'), wrong: [cardsSm('7c 2d'), cardsSm('Ks 9d'), cardsSm('Jh 4h')], why: 'Para asów to najlepsza możliwa ręka startowa! 🔥' }),
        mkQ({ prompt: 'Masz 7♣ i 2♦, a Suzie podbija. Co robisz?', right: 'Pas 🏳️', wrong: ['All in 🔥', 'Podbijam jeszcze wyżej'], why: '7-2 to jedna z najsłabszych rąk w pokerze. Pas i czekamy na lepsze.' }),
        mkQ({ prompt: 'Czy trzeba grać każde rozdanie?', right: 'Nie, pasowanie słabych kart to klucz', wrong: ['Tak, inaczej się nie wygra', 'Tylko gdy jest się dealerem'], why: 'Cierpliwość wygrywa! Grasz dobre karty, słabe oddajesz.' })
      ], times(4, 0).map(genStartHand))
    }
    ,
    {
      id: 'blef', em: '😎', icon: 'blef', title: 'Blefowanie', sub: 'Poker face i czytanie innych', live: 'bluff',
      slides: [
        { v: '<img class="s-img" src="icons/blef.svg" alt="">', t: 'Blef', b: 'To udawanie, że masz <b>mocne karty</b>,<br>choć ich nie masz 😎' },
        { v: seats([['😼', 'Pas 🏳️'], ['🐶', 'Pas 🏳️'], ['💖', 'wygrywam! 🏆', 'hl']]), t: 'Po co blefować?', b: 'Jeśli inni Ci uwierzą i <b>spasują</b>,<br>wygrywasz pulę, <b>nawet z niczym</b>!' },
        { v: seats([['😼', 'Czekam ✋'], ['🐶', 'Czekam ✋']]), t: 'Kiedy? Gdy inni czekają', b: 'Czekanie często znaczy:<br><b>„nie mam nic wielkiego”</b>.' },
        { classic: true, v: `<div class="fan">${cardList('Kh 9h 4h')}</div>`, t: 'Kiedy? Gdy stół straszy', b: 'Na stole <b>3 karty w jednym kolorze</b>, as albo karty po kolei?<br>Łatwo udawać, że coś trafiłaś.' },
        { v: seats([['😼', ''], ['💖', 'mówię ostatnia', 'hl']]), t: 'Kiedy? Gdy rywali jest mało', b: 'Blef działa na <b>1–2 osoby</b>, nie na 5.<br>Najlepiej, gdy mówisz <b>ostatnia</b>.' },
        { v: '<div class="big-emoji">🙅‍♀️</div>', t: 'Nie za często!', b: 'Blef działa, bo jest <b>rzadki</b>.<br>Jeśli blefujesz ciągle, inni zaczną Cię sprawdzać.' },
        { v: '<div class="big-emoji">🕵️‍♀️</div>', t: 'Czytanie innych', b: 'Patrz nie tylko na karty, ale też na <b>ludzi</b>:<br>jak grają <b>zwykle</b>, a co nagle <b>zmieniają</b>?' },
        { v: pcard('😼', 'Bambek', 'Ostrożny'), t: 'Bambek', b: 'Rzadko stawia.<br>Gdy <b>nagle stawia dużo</b>, zwykle ma coś mocnego. Uważaj!' },
        { v: pcard('🐶', 'Kleszcz', 'Przyczepny'), t: 'Kleszcz', b: 'Sprawdza <b>prawie wszystko</b>, więc jego sprawdzanie nic nie znaczy.<br>Blef na niego? Szkoda żetonów, i tak sprawdzi!' },
        { v: pcard('🐩', 'Suzie', 'Odważna'), t: 'Suzie', b: 'Lubi podbijać i <b>czasem blefuje</b>.<br>Jej duża stawka nie zawsze znaczy mocne karty.' },
        { v: '<div class="big-emoji">⚡</div>', t: 'Zmiana = sygnał', b: 'Cichy gracz nagle stawia dużo?<br>Pewnie ma <b>mocne karty</b>.' },
        { v: '<div class="big-emoji">😐</div>', t: 'Poker face', b: 'Zawsze ta sama, <b>spokojna mina</b>,<br>czy masz asy, czy 7 i 2.' },
        { v: '<div class="big-emoji">🎭</div>', t: 'Albo aktorstwo', b: 'Możesz też <b>grać</b>: udawać przerażenie albo rzucić<br>„Łaaał, no to macie pozamiatane!” czy „I co ja teraz mam zrobić?”.<br>Inni nie wiedzą, czy udajesz, że jest <b>źle</b>, czy że jest <b>dobrze</b>.' },
        { v: '<div class="big-emoji">🔀</div>', t: 'Aktorstwo z głową', b: 'Rób to <b>z różnymi kartami</b>, raz z asami, raz z niczym.<br>Jeśli przerażenie zawsze znaczy asy, szybko Cię rozgryzą.<br>Prawdziwa radość zdradza zawsze 😍' },
        { v: `<div class="vs"><span class="chipbet">${icon('coin')} 60</span><span class="vs-op">=</span><span class="chipbet">${icon('coin')} 60</span></div>`, t: 'Podobne stawki', b: 'Stawiaj <b>podobnie</b> z różnymi kartami.<br>Wtedy stawka nic nie zdradza.' },
        { v: '<div class="big-emoji">⏱️</div>', t: 'Podobne tempo', b: 'Myśl zawsze <b>podobnie długo</b>.<br>Błyskawiczna decyzja tylko przy super kartach zdradza!' },
        { v: '<div class="big-emoji">🎲</div>', t: 'Bądź nieprzewidywalna', b: 'Czasem mały blef, czasem czekanie z mocną ręką.<br>Wtedy nikt Cię nie rozgryzie 😼' },
        { v: '<img class="s-img" src="icons/blef.svg" alt="">', t: 'Gotowa?', b: 'Sprawdź to przy stole: <b>trzy krótkie historyjki</b> z Bambkiem, Kleszczem i Suzie.' }
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Co to jest blef?', right: 'Udawanie, że masz mocne karty', wrong: ['Sprawdzanie każdej stawki', 'Pokazywanie kart innym'], why: 'Blef to udawanie, że masz coś mocnego, żeby inni spasowali 😎' }),
        mkQ({ prompt: 'Kiedy blef ma największy sens?', right: 'Gdy inni czekają, a ja mówię ostatnia', wrong: ['Gdy gram przeciwko 5 osobom', 'W każdym rozdaniu'], why: 'Najlepiej blefować przeciwko 1–2 osobom, które czekają (wyglądają na słabe), gdy mówisz ostatnia.' }),
        mkQ({ prompt: 'Ostrożna osoba, która prawie nigdy nie stawia, nagle stawia dużo. Co to zwykle znaczy?', right: 'Ma mocne karty', wrong: ['Blefuje', 'Nudzi się 😹'], why: 'Zmiana zachowania to sygnał. Cichy gracz, który nagle stawia dużo, zwykle ma coś mocnego.' }),
        mkQ({ prompt: 'Kleszcz sprawdza prawie wszystko. Co mówi Ci jego sprawdzenie?', right: 'Niewiele: on sprawdza zawsze', wrong: ['Że ma super karty', 'Że blefuje'], why: 'Jeśli ktoś robi coś zawsze, to nie jest wskazówka. Liczą się zmiany!' }),
        mkQ({ prompt: 'Dostajesz dwa asy. Czego NIE robić?', right: 'Cieszyć się na całego 😍', wrong: ['Zrobić spokojną minę 😐', 'Udawać przerażenie 😰'], why: 'Prawdziwa radość od razu zdradza mocne karty. Spokojna mina albo udawane przerażenie to dobre sposoby.' }),
        mkQ({ prompt: 'Mówisz przy stole: „I co ja teraz mam zrobić?”. Kiedy to działa?', right: 'Gdy mówię tak z różnymi kartami', wrong: ['Tylko gdy mam asy', 'Nigdy, przy stole trzeba milczeć'], why: 'Gadanie przy stole to fajna sztuczka, ale tylko gdy nikt nie wie, czy to blef. Mów tak raz z mocnymi, raz ze słabymi kartami 🎭' }),
        mkQ({ prompt: 'Czy warto blefować w każdym rozdaniu?', right: 'Nie, wtedy inni się połapią', wrong: ['Tak, im więcej, tym lepiej'], why: 'Blef działa, bo jest rzadki. Jeśli blefujesz ciągle, inni zaczną Cię sprawdzać.' }),
        mkQ({ prompt: 'Czemu warto stawiać podobne kwoty z różnymi kartami?', right: 'Żeby stawka nic nie zdradzała', wrong: ['Bo tak jest szybciej', 'Bo tak każe dealer'], why: 'Jeśli z asami stawiasz dużo, a ze słabymi mało, inni Cię szybko przeczytają.' })
      ])
    }
  ];

  /* ---------- ekrany ---------- */
  function go(fn, mode = '', keep = false) { document.body.classList.remove('teach', 'lzmode'); if (typeof Table !== 'undefined') Table.leave(); closeCheat(); $app().className = mode; document.body.dataset.mode = mode; setTab(mode === 'tablemode' ? 'stol' : mode === 'kolekcja' ? 'kolekcja' : 'nauka'); const y = window.scrollY; fn(); window.scrollTo(0, keep ? y : 0); }

  const ICO_FALLBACK = { karty: 'karty', uklady: 'podium', rozdanie: 'rozdanie', zaklady: 'monety', start: 'wybor', blef: 'blef' };
  const TILE_SUB = { karty: 'Talia, kolory i figury', uklady: 'Co bije co', rozdanie: 'Partia krok po kroku', zaklady: 'Żetony, blindy i pula', start: 'Z czym grać, co pasować', blef: 'Poker face i czytanie' };
  // Dzień dobry od 3:00, dobry wieczór od 18:00
  function greet(d = new Date()) { const h = d.getHours(); return h >= 3 && h < 18 ? 'Dzień dobry' : 'Dobry wieczór'; }
  // stary adres: karta „Przeprowadzka” zabiera kolekcję i postępy na bluffnpurr.netlify.app
  const NEW_HOME = 'https://bluffnpurr.netlify.app/';
  function moveLink() {
    const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf('dzidzia') === 0) d[k] = localStorage.getItem(k); }
    return NEW_HOME + '#przenies=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(d)))));
  }
  function moveCard() {
    if (window.__moved) return `<div class="move-card done"><b>Przeprowadzka udana! 🏠</b><span>Cała kolekcja i postępy są już tutaj. Dodaj tę stronę do ekranu głównego, a starą ikonkę możesz usunąć.</span></div>`;
    if (location.hostname !== 'texasdzidziuni.netlify.app') return '';
    return `<a class="move-card" href="#" onclick="this.href=App.moveLink()"><b>Przeprowadzka! 🏠</b><span>Apka ma nowy adres. Stuknij tutaj, a zabierzesz ze sobą całą kolekcję i postępy.</span></a>`;
  }
  function home() {
    go(() => {
      const prog = store.get();
      const done = LESSONS.filter(l => prog[l.id]).length;
      $app().innerHTML = `<section class="home2">
        <div class="h2-top">
          <div><div class="h2-hi">${greet()}, Dzidziunia! 💖</div><div class="h2-sub">Bluff n' Purr · nauka pokera</div></div>
        </div>
        ${moveCard()}
        <div class="sec-h"><h2>Samouczki</h2><span>${done} z ${LESSONS.length} ukończone</span></div>
        <div class="hprog" role="progressbar" aria-valuemin="0" aria-valuemax="${LESSONS.length}" aria-valuenow="${done}"><span style="width:${Math.round(done / LESSONS.length * 100)}%"></span></div>
        <div class="lrows">${LESSONS.map((l, i) => {
          const p = prog[l.id];
          return `<button class="lr2${p ? ' done' : ''}" onclick="App.lesson(${i})">
            <span class="lr2-ico"><img src="art/ico-${l.id}.png?v=1796374259" alt="" onerror="this.onerror=null;this.src='icons/${ICO_FALLBACK[l.id]}.svg'"></span>
            <span class="lr2-txt"><b>${l.title}</b><span>${TILE_SUB[l.id] || l.sub}</span></span>
            ${p ? `<span class="lr2-star">★ ${p.score}/${p.total}</span>` : `<span class="lr2-num">${i + 1}</span>`}</button>`;
        }).join('')}</div>
        <button class="lr2 play" onclick="App.table()">
          <span class="lr2-ico"><img src="art/ico-stol.png?v=1796374259" alt="" onerror="this.onerror=null;this.src='icons/monety.svg'"></span>
          <span class="lr2-txt"><b>Do stołu</b><span>Ekipa już czeka 🐾</span></span>
          <span class="lr2-go" aria-hidden="true">▶</span></button>
      </section>`;
    });
  }

  let L = null;
  /* ---------- ekran lekcji: sukno + stała góra i dół ---------- */
  const KICIA = 'art/kicia.jpg?v=1';
  const ICO = id => `art/ico-${id}.png?v=1796374259`;
  const X_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const BACK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  const NEXT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  // grupy kart w przykładzie układu: [ile kart, podpis, kolor klamry]
  const HAND_GROUPS = [
    [[1, 'najwyższa', 'gold'], [4]],
    [[2, 'para', 'pink'], [3]],
    [[2, 'para', 'pink'], [2, 'para', 'gold'], [1]],
    [[3, 'trójka', 'pink'], [2]],
    [[5, '5 po kolei', 'pink']],
    [[5, 'ten sam znaczek', 'pink']],
    [[3, 'trójka', 'pink'], [2, 'para', 'gold']],
    [[4, 'kareta', 'pink'], [1]],
    [[5, 'po kolei i ten sam znaczek', 'pink']],
    [[5, 'od 10 do asa, ten sam znaczek', 'gold']]
  ];
  function handStage(i) {
    const cs = P.parse(P.HAND_INFO[i].ex); let k = 0;
    return `<div class="hgroups">${HAND_GROUPS[i].map(([n, lbl, col]) => {
      const part = cs.slice(k, k + n); k += n;
      return `<div class="hg${lbl ? '' : ' rest'}"><div class="hg-c">${part.map(c => C(c)).join('')}</div>${lbl ? `<i class="hg-br ${col}"></i><span class="hg-l ${col}">${lbl}</span>` : ''}</div>`;
    }).join('')}</div>`;
  }
  const ukl = n => n === 1 ? 'układ' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'układy' : 'układów';
  function meterHTML(i) {
    const txt = i === 9 ? 'Nic go nie bije. Najmocniejszy układ w pokerze.' : i === 0 ? 'Najsłabszy: przegrywa z każdym innym układem.'
      : `Bije ${i} ${ukl(i)} niżej, przegrywa z ${9 - i} ${ukl(9 - i)} wyżej.`;
    return `<div class="lz-panel lz-meter"><div class="lzm-h"><b>Siła układu</b><span>słabszy → mocniejszy</span></div>
      <div class="lzm-bars">${Array.from({ length: 10 }, (_, k) => `<span class="${k === i ? 'on' : ''}" style="height:${10 + k * 3}px">${k === i ? `<em>${P.HAND_NAMES[i]}</em>` : ''}</span>`).join('')}</div>
      <p>${txt}</p></div>`;
  }
  const tipHTML = note => `<div class="lz-tip"><img src="${KICIA}" alt="Kicia"><div><span>KICIA RADZI</span>${note.replace(/^💡\s*/, '')}</div></div>`;
  function progHTML(cur, n) {
    if (n <= 12) return `<div class="lz-seg" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${cur + 1}">${Array.from({ length: n }, (_, k) => `<span class="${k <= cur ? 'on' : ''}"></span>`).join('')}</div>`;
    return `<div class="lz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${cur + 1}"><span style="width:${((cur + 1) / n) * 100}%"></span></div>`;
  }
  function lzShell({ cls = '', prog = '', body, nav }) {
    document.body.classList.add('lzmode');
    return `<div class="lz ${cls}">
      <div class="lz-top"><button class="lz-x" onclick="App.home()" aria-label="Zamknij lekcję">${X_SVG}</button>${prog}</div>
      <div class="lz-scroll"><div class="lz-in">${body}</div></div>
      <div class="lz-nav">${nav}</div></div>`;
  }
  function lesson(i, slide = 0) {
    if (LESSONS[i].guide) return Guide.start(i);
    go(() => {
      L = { i, slide };
      const les = LESSONS[i], n = les.slides.length, sl = les.slides[slide];
      const live = les.live ? `Bets.start(${i}, undefined, '${les.live}')` : '';
      const last = slide === n - 1;
      const next = !last ? `App.lesson(${i},${slide + 1})` : live || `App.quiz(${i})`;
      const nextLbl = !last ? 'Dalej' : live ? 'Zagraj przy stole' : 'Sprawdźmy się!';
      const back = slide > 0 ? `App.lesson(${i},${slide - 1})` : 'App.home()';
      let body;
      if (typeof sl === 'string') body = `<div class="lz-raw">${sl}</div>`;
      else {
        // w lekcji „Układy” slajdy 1–10 to kolejne układy: rozkładamy karty na grupy i pokazujemy siłę
        const hi = les.id === 'uklady' && slide >= 1 && slide <= 10 ? slide - 1 : -1;
        const kick = hi >= 0 ? `${les.title} · ${hi === 9 ? 'najmocniejszy' : (10 - hi) + '. najmocniejszy'}` : les.title;
        const stage = slide === 0 ? `<img class="lz-ico" src="${ICO(les.id)}" alt="">` : hi >= 0 ? handStage(hi) : (sl.v || '');
        body = `<div class="lz-kick">${kick}</div><h1 class="lz-t">${sl.t}</h1><p class="lz-b">${sl.b}</p>
          ${stage ? `<div class="lz-felt">${stage}</div>` : ''}${hi >= 0 ? meterHTML(hi) : ''}${sl.note ? tipHTML(sl.note) : ''}
          ${live && !last ? `<button class="leo-pill lz-live" onclick="${live}"><span>Sprawdź się przy stole</span></button>` : ''}`;
      }
      $app().innerHTML = lzShell({
        cls: les.classic || (sl && sl.classic) ? 'classic' : '', prog: progHTML(slide, n), body,
        nav: `<button class="lz-back" onclick="${back}" aria-label="${slide > 0 ? 'Poprzedni krok' : 'Wróć do lekcji'}">${BACK_SVG}</button>
          <button class="lz-next" onclick="${next}">${nextLbl}${NEXT_SVG}</button>`
      });
    });
  }

  let Q = null;
  function quiz(i) { Q = { i, qs: LESSONS[i].quiz(), n: 0, score: 0, answered: false }; renderQ(); }
  function renderQ() {
    go(() => {
      const q = Q.qs[Q.n];
      const les = LESSONS[Q.i];
      $app().innerHTML = lzShell({
        cls: 'lz-quiz' + (les.classic ? ' classic' : ''), prog: progHTML(Q.n - 1, Q.qs.length),
        body: `<div class="lz-kick">Quiz · ${les.title} · ${Q.n + 1} z ${Q.qs.length}</div><h1 class="lz-t lz-qt qp">${q.prompt}</h1>
          ${q.show ? `<div class="lz-felt qshow">${q.show}</div>` : ''}
          <div class="opts ${q.layout}${q.layout === 'list' && q.opts.every(o => !/</.test(o) && o.length <= 18) ? ' grid2' : ''}">${q.opts.map((o, k) => `<button class="opt" onclick="App.answer(${k})">${o}</button>`).join('')}</div>`,
        nav: `<button class="lz-next" id="qnext" disabled onclick="App.nextQ()">Wybierz odpowiedź</button>`
      });
    });
  }
  function answer(k) {
    if (Q.answered) return;
    Q.answered = true;
    const q = Q.qs[Q.n], ok = k === q.correct;
    if (ok) Q.score++;
    Sound.play(ok ? 'ok' : 'bad');
    document.querySelectorAll('.opt').forEach((b, j) => {
      b.disabled = true;
      if (j === q.correct) b.classList.add('right'); else if (j === k) b.classList.add('wrong');
    });
    const last = Q.n === Q.qs.length - 1;
    // odpowiedź Kici wjeżdża w stały dół ekranu (jak w Duolingo), treść u góry się nie przesuwa
    const nav = document.querySelector('.lz-nav');
    nav.classList.add('fbnav', ok ? 'ok' : 'bad');
    nav.innerHTML = `<div class="lz-fb" id="fb"><img class="fb-av" src="${KICIA}" alt=""><div class="fb-tx"><div class="fbt">${ok ? pick(CHEERS) : pick(OOPS)}</div>${!ok && q.hints && q.hints[k] ? `<div class="hint">💡 ${q.hints[k]}</div>` : ''}<div>${q.why}</div></div></div>
      <button class="lz-next" id="qnext" onclick="App.nextQ()">${last ? 'Zobacz wynik' : 'Dalej'}${NEXT_SVG}</button>`;
    // progres: odpowiedź zaliczona
    const segs = document.querySelectorAll('.lz-seg span'); if (segs[Q.n]) segs[Q.n].classList.add('on');
    const bar = document.querySelector('.lz-bar span'); if (bar) bar.style.width = ((Q.n + 1) / Q.qs.length) * 100 + '%';
    pet(ok);
  }
  function nextQ() {
    if (!Q.answered) return;
    Q.answered = false; Q.n++;
    if (Q.n < Q.qs.length) return renderQ();
    const { i, score } = Q, total = Q.qs.length;
    store.set(LESSONS[i].id, score, total);
    const r = score / total;
    const msg = r === 1 ? 'Perfekcyjnie, Dzidzia! Wszystko dobrze! 👑' : r >= 0.7 ? 'Super Dzidzia! Brawo! 🎉' : 'Nieźle! Powtórz lekcję, a będzie ekstra 💪';
    const les = LESSONS[i];
    go(() => {
      $app().innerHTML = lzShell({
        cls: 'lz-res',
        body: `<div class="lz-kick">${les.title} · wynik</div>
          <div class="lz-felt res-felt"><div class="big-em">${r === 1 ? '😻🏆🐶' : r >= 0.7 ? '😸🎉' : '🐶💪'}</div><div class="res-score">${score} / ${total}</div></div>
          <h1 class="lz-t">${msg}</h1>
          <div class="lz-links"><button class="l3-btn ghost" onclick="App.quiz(${i})">Jeszcze raz</button><button class="l3-btn ghost" onclick="App.home()">Wszystkie lekcje</button></div>`,
        nav: i < LESSONS.length - 1 ? `<button class="lz-next" onclick="App.lesson(${i + 1})">Następna lekcja${NEXT_SVG}</button>` : `<button class="lz-next" onclick="App.table()">Do stołu!${NEXT_SVG}</button>`
      });
    });
    pet(r >= 0.7, true);
    if (r >= 0.7) Sound.play('cash', 0.15);
  }


  /* ---------- kolekcja ---------- */
  let collFilter = 'all';
  function collection(f) {
    if (f) collFilter = f;
    go(() => {
      const list = Collection.all().slice().reverse();
      const petIds = new Set(Prize.PETS.map(p => p.id));
      const cnt = k => (k === 'pies' || k === 'kot') ? new Set(list.filter(x => x.k === k && petIds.has(x.id)).map(x => x.id)).size : list.filter(x => x.k === k).length;
      const got = k => new Set(list.filter(x => x.k === k).map(x => x.f));
      const donutsGot = got('paczek'), legGot = got('legend');
      const tabs = [['all', 'Wszystko', list.length], ['legend', '★ Legendarne', `${legGot.size}/${Prize.LEGENDARY.length}`], ['pies', 'Pieski', `${cnt('pies')}/50`],
        ['kot', 'Kotki', `${cnt('kot')}/50`], ['paczek', 'Pączki', `${donutsGot.size}/${Prize.DONUTS.length}`]];
      const EMPTY = {
        all: ['Nie masz jeszcze żadnych piesków, kotków ani pączuszków', 'Wygrywaj rozdania przy stole, a tu będą lądować Twoje zdobycze.'],
        pies: ['Nie masz jeszcze żadnych piesków', 'Każda wygrana przy stole to szansa na nowego pieska. Pola z flagą 🏳️ to pieski za dobry pas.'],
        kot: ['Nie masz jeszcze żadnych kotków', 'Każda wygrana przy stole to szansa na nowego kotka.'],
        paczek: ['Nie masz jeszcze żadnych pączuszków', 'Zbierz wszystkie smaki! Pączuszki trafiają się rzadziej niż zwierzaki.'],
        legend: ['Nie masz jeszcze żadnego legendarnego pączka', `Legendarne pączki w panterkę dostaniesz tylko za wielką wygraną (pula od ${600} żetonów) albo gdy ograsz all in co najmniej dwóch rywali naraz.`]
      };
      const empty = (id, withBtn) => `<div class="cg-empty${id === 'legend' ? ' gold' : ''}"><b>${EMPTY[id][0]}</b><span>${EMPTY[id][1]}</span>${withBtn ? '<button class="l3-btn main" onclick="App.table()">Do stołu</button>' : ''}</div>`;
      const tile = it => { const pp = (it.id && Prize.PETS.find(p => p.id === it.id)) || {}; return `<button class="cg-item${it.k === 'legend' ? ' legend' : ''}" onclick='Prize.view(${JSON.stringify(it)})'><img src="${it.thumb || pp.thumb || it.src}" data-w="${pp.web || ''}" alt="" loading="lazy" onerror="if(this.dataset.w){this.src=this.dataset.w;this.dataset.w=''}else this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${({ pies: '🐶', kot: '🐱', paczek: '', legend: '' })[it.k]}'}))">${it.name ? `<em>${it.name}</em>` : ''}</button>`; };
      const album = (arr, k, cls) => arr.map(d => {
        const it = list.find(x => x.k === k && x.f === d.f);
        return it ? tile(it) : `<div class="cg-item locked ${cls}" title="Jeszcze nie zdobyty"><span><i class="pz"></i></span><small>?</small></div>`;
      }).join('');
      let body;
      if (collFilter === 'paczek') body = (donutsGot.size ? '' : empty('paczek')) + `<div class="cg-grid">${album(Prize.DONUTS, 'paczek', '')}</div>`;
      else if (collFilter === 'legend') body = (legGot.size ? '' : empty('legend')) + `<div class="cg-grid legend-grid">${album(Prize.LEGENDARY, 'legend', 'gold')}</div>`;
      else {
        const gold = list.filter(x => x.k === 'gold');
        const shown = (collFilter === 'all' ? list : list.filter(x => x.k === collFilter)).filter(x => x.k !== 'gold');
        const dogsGot = cnt('pies');
        // złota Liszka: zdobyta albo tajemnicze złote miejsce (żeby był cel!)
        const goldHTML = (collFilter === 'all' || collFilter === 'pies')
          ? (gold.length
            ? `<button class="cg-gold" onclick='Prize.view(${JSON.stringify(gold[0])})'><img src="${Prize.LISZKA.thumb}" alt=""><span><small>★ ZŁOTY PIESEK ★</small><b>Liszka</b><em>Piesek, który Cię bardzo kocha</em></span></button>`
            : `<div class="cg-gold locked"><i class="gq">?</i><span><small>★ ZŁOTY PIESEK ★</small><b>Tajemniczy piesek</b><em>Zbierz wszystkie pieski (${dogsGot}/50), a coś się wydarzy…</em></span></div>`)
          : '';
        if (collFilter === 'pies' || collFilter === 'kot') {
          // album: zdobyte zwierzaki + puste miejsca na resztę
          const own = new Map(list.filter(x => x.k === collFilter && x.id).map(x => [x.id, x]));
          const extra = list.filter(x => x.k === collFilter && !petIds.has(x.id));
          const cells = Prize.PETS.filter(p => p.k === collFilter).map(p => own.has(p.id)
            ? tile(Object.assign({}, own.get(p.id), { thumb: p.thumb }))
            : p.old ? `<div class="cg-item locked lpet oldie" title="Za dobry pas"><span>🏳️</span><small>?</small></div>`
            : `<div class="cg-item locked lpet" title="Jeszcze nie zdobyty"><span>${collFilter === 'pies' ? '🐶' : '🐱'}</span><small>?</small></div>`).join('');
          body = goldHTML + (own.size || extra.length ? '' : empty(collFilter)) + `<div class="cg-grid">${extra.map(tile).join('')}${cells}</div>`;
        } else {
          body = goldHTML + (shown.length ? `<div class="cg-grid">${shown.map(tile).join('')}</div>` : empty(collFilter, true));
        }
      }
      $app().innerHTML = `<section class="home2 coll">
        <div class="h2-top"><div><div class="h2-hi">Kolekcja 💖</div><div class="h2-sub">Twoje zdobycze z wygranych rozdań</div></div></div>
        <div class="cg-tabs">${tabs.map(([id, name, n]) => `<button class="${collFilter === id ? 'on' : ''}${id === 'legend' ? ' lg' : ''}" onclick="App.collection('${id}')">${name}<span>${n}</span></button>`).join('')}</div>
        ${body}
      </section>`;
    }, 'kolekcja');
  }

  /* ---------- dolne menu ---------- */
  function setTab(t) { document.querySelectorAll('#bnav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); syncSound(); }
  function syncSound() { const b = document.querySelector('#bnav [data-tab=dzwiek]'); if (b) b.classList.toggle('muted', prefs.get().sound === false); }
  function cheat() {
    let m = document.getElementById('cheat');
    if (m) { closeCheat(); return; }
    m = document.createElement('div'); m.id = 'cheat'; m.className = 'modal sheet-modal'; m.onclick = closeCheat;
    const rows = P.HAND_INFO.map((h, i) => ({ h, i })).reverse().map(({ h, i }) =>
      `<div class="srow"><div><b>${10 - i}. ${P.HAND_NAMES[i]}</b> <span class="small">${h.desc}</span></div>${P.handHTML(P.parse(h.ex), { sm: true })}</div>`).join('');
    m.innerHTML = `<div class="panel sheet" onclick="event.stopPropagation()"><div class="sh-head"><div class="grab"></div>
      <div><h2>📝 Ściągawka</h2><p class="small">Układy od najsilniejszego do najsłabszego</p></div>
      <button class="sh-x" onclick="App.closeCheat()" aria-label="Zamknij"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button></div>${rows}</div>`;
    document.body.appendChild(m);
    document.querySelectorAll('#bnav [data-tab]').forEach(b => b.classList.toggle('peek', b.dataset.tab === 'sciaga'));
  }
  function closeCheat() { const m = document.getElementById('cheat'); if (m) m.remove(); document.querySelectorAll('#bnav .peek').forEach(b => b.classList.remove('peek')); }
  function toggleSound() { const on = prefs.get().sound === false; prefs.set('sound', on); syncSound(); if (on && typeof Sound !== 'undefined') Sound.play('ok'); }

  // samouczek przy stole: chowamy dolne menu, akcja w przyklejonym pasku; po zmianie kroku pokaż dymek z tekstem
  function teach(scroll) {
    document.body.classList.add('teach');
    if (scroll) requestAnimationFrame(() => { const el = document.querySelector('.narr'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  }
  function table() { go(() => { $app().innerHTML = ''; }, 'tablemode'); Table.init($app()); }

  return {
    home, lesson, quiz, answer, nextQ, table, teach, moveLink, pet, settings, closeSettings, cancelSettings, applyPrefs, go, cheat, closeCheat, toggleSound, collection,
    setBack: id => { prefs.set('back', id); settings(); },
    setFelt: id => { prefs.set('felt', id); settings(); },
    setFour: v => { prefs.set('four', v); settings(); },
    setTheme: v => { prefs.set('theme', v); settings(); },
    setSound: v => { prefs.set('sound', v); settings(); syncSound(); if (v) Sound.play('ok'); },
    resetCollection: () => {
      const n = Collection.all().length;
      if (!n) { alert('Kolekcja jest pusta.'); return; }
      if (!confirm(`Na pewno usunąć całą kolekcję (${n} nagród)? Tego nie da się cofnąć.`)) return;
      try { localStorage.removeItem('dzidzia-kolekcja'); } catch (e) { }
      closeSettings(); collection('all');
    },
    resetProgress: () => {
      if (!confirm('Na pewno wyzerować postępy? Gwiazdki z lekcji znikną.')) return;
      try { ['dzidzia-poker', 'dzidzia-guide-seen', 'dzidzia-bets-seen', 'dzidzia-intro-seen', 'dzidzia-bluff-seen'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
      closeSettings(); home(); pet(true, true);
    },
    cheer: () => pick(CHEERS)
  };
})();

function splash() {
  const el = document.createElement('div');
  el.id = 'splash';
  el.innerHTML = `<div class="sp-bg" style="background-image:url(splash.jpg?v=1796371826)"></div>
    <img class="sp-art" src="splash.jpg?v=1796371826" alt="Bluff n' Purr">
    <button class="sp-tap" type="button">START</button>`;
  document.body.appendChild(el);
  let done = false;
  const close = () => { if (done) return; done = true; el.classList.add('out'); setTimeout(() => el.remove(), 600); };
  el.querySelector('.sp-tap').addEventListener('click', () => { if (typeof Sound !== 'undefined') Sound.play('click'); close(); });
  el.querySelector('.sp-art').addEventListener('error', close);
}
document.addEventListener('click', e => {
  if (e.target.closest('.btn, .backbtn, .lrow, .table-card, .gearbtn, .ico, .livebtn, .bk, .dk, .top nav button, .tc-go')) Sound.play('click');
}, true);
document.addEventListener('DOMContentLoaded', () => { App.applyPrefs(); App.home(); splash(); });
