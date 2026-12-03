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
    ['miedziana', 'Miedziana'], ['gepard', 'Gepard']
  ];
  const prefs = {
    get() { try { return Object.assign({ back: 'rozowe-cetki', four: true }, JSON.parse(localStorage.getItem('dzidzia-prefs') || '{}')); } catch (e) { return { back: 'rozowe-cetki', four: true }; } },
    set(k, v) { const p = prefs.get(); p[k] = v; try { localStorage.setItem('dzidzia-prefs', JSON.stringify(p)); } catch (e) { } applyPrefs(p); }
  };
  function applyPrefs(p = prefs.get()) {
    document.documentElement.style.setProperty('--back', `url(backs/${p.back}.svg)`);
    document.body.classList.toggle('four', !!p.four);
  }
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
      <div class="lbl">Postępy</div>
      <button class="dk reset" onclick="App.resetProgress()"><span class="rs-ico">🧹</span><span><b>Wyzeruj postępy</b><br><span class="small">Gwiazdki z lekcji i obejrzane rozdania. Wygląd kart zostaje.</span></span></button>
      <button class="btn" onclick="App.closeSettings()">Gotowe ✨</button></div>`;
  }
  function settings() {
    let m = document.getElementById('settings');
    if (!m) { m = document.createElement('div'); m.id = 'settings'; m.className = 'modal'; m.onclick = closeSettings; document.body.appendChild(m); }
    m.innerHTML = settingsHTML();
  }
  function closeSettings() { const m = document.getElementById('settings'); if (m) m.remove(); }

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
        `<h2>Talia kart 🃏</h2><p>W pokerze gramy zwykłą talią <b>52 kart</b>, bez jokerów.</p>
         <p>Są <b>4 kolory</b> (tak, w kartach „kolor” to ten znaczek):</p>
         <div class="suits"><span>♠ pik</span><span class="red">♥ kier</span><span class="red">♦ karo</span><span>♣ trefl</span></div>
         <div class="warn">⚠️ <b>Pułapka!</b> W kartach <b>„kolor” to znaczek</b>, a nie czerwony czy czarny.<br>
         ♥ kier i ♦ karo są <b>oba czerwone</b>, ale to <b>dwa różne kolory</b>! Tak samo ♠ i ♣.</div>
         <p>Żaden kolor nie jest lepszy od innego. Kier nie bije pika. 😉</p>
         <p class="small">💡 Na start masz włączony <b>Tryb Dzidziuniowy</b>: ♦ są niebieskie, a ♣ zielone, żeby łatwiej było je odróżnić. Można to zmienić w <b>Ustawieniach</b> (⚙️ na stronie głównej).</p>`,
        `<h2>Która karta wyższa? ⬆️</h2><p>Od najniższej do najwyższej:</p>
         <div class="row-cards">${P.parse('2s 3h 4c 5d 6s 7h 8c 9d Ts Jh Qc Kd As').map(c => C(c, { sm: true })).join('')}</div>
         <p><b>J</b> = walet, <b>Q</b> = dama, <b>K</b> = król, <b>A</b> = as.</p>
         <p>As jest najwyższy. Ma jeden wyjątek: w stricie A-2-3-4-5 udaje jedynkę.</p>`,
        `<h2>O co chodzi w grze? 🎯</h2><p>W Texas Hold'em każda osoba dostaje <b>2 karty</b> tylko dla siebie. Na środek stołu wychodzi <b>5 kart wspólnych</b>.</p>
         <p>Wygrywa ta osoba, która ułoży <b>najlepszy układ z 5 kart</b>…</p>
         <p>…albo ta, która zostanie sama, bo wszyscy inni się poddali (spasowali). To też wygrana! 😼</p>`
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
      id: 'uklady', em: '🏆', icon: 'podium', title: 'Układy', sub: 'Co bije co',
      slides: [
        `<h2>Układy kart 🏆</h2><p>Układ to 5 kart, które razem coś znaczą. <b>Im rzadszy układ, tym silniejszy.</b></p>
         <p>Poznamy je od najsłabszego do najsilniejszego. Nie musisz pamiętać wszystkiego, przy stole jest ściągawka 📝</p>`,
        ...[[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]].map((grp, gi) =>
          `<h2>${['Słabsze', 'Średnie', 'Najmocniejsze'][gi]} ${['🐣', '🐱', '🦁'][gi]}</h2>` +
          grp.map(i => `<div class="hrow"><div><b>${i + 1}. ${P.HAND_NAMES[i]}</b><br><span class="small">${P.HAND_INFO[i].desc}</span></div><div class="hands">${cardsSm(P.HAND_INFO[i].ex)}</div></div>`).join('')),
        `<h2>Dwie pułapki ⚠️</h2>
         <div class="hrow"><div><b>❌ To NIE jest kolor</b><br><span class="small">Wszystkie czerwone, ale ♥ i ♦ to różne znaczki.</span></div><div class="hands">${cardsSm('Ah Jd 9h 6d 3h')}</div></div>
         <div class="hrow"><div><b>✅ To JEST kolor</b><br><span class="small">Pięć razy ten sam znaczek ♥.</span></div><div class="hands">${cardsSm('Ah Jh 9h 6h 3h')}</div></div>
         <div class="hrow"><div><b>❌ To NIE jest strit</b><br><span class="small">Tylko 4 po kolei (5-6-7-8), a do tego król.</span></div><div class="hands">${cardsSm('5d 6c 7h 8s Kd')}</div></div>
         <div class="hrow"><div><b>✅ To JEST strit</b><br><span class="small">Pięć po kolei: 5-6-7-8-9.</span></div><div class="hands">${cardsSm('5d 6c 7h 8s 9d')}</div></div>`,
        `<h2>A jak jest remis? 🤝</h2><p>Gdy dwie osoby mają ten sam układ, wygrywa <b>wyższy</b>. Na przykład para króli bije parę siódemek:</p>
         <div class="row-cards">${cardsSm('Kh Kc 9s 6d 3c')} <b>&gt;</b> ${cardsSm('7h 7d As Qc 4s')}</div>
         <p>Jeśli i to jest równe, decyduje najwyższa pozostała karta (tzw. <i>kicker</i>).</p>`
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
      id: 'zaklady', em: '🪙', icon: 'monety', title: 'Zakłady', sub: 'Krok po kroku: dealer, blindy, pula', guide: 'bets',
      slides: [
        `<h2>Blindy 🕶️</h2><p>Przycisk <span class="dbtn inline">D</span> (dealer) przechodzi co rozdanie do kolejnej osoby.</p>
         <p>Dwie osoby po jego lewej wpłacają <b>obowiązkowe stawki</b>: <b>small blind</b> (10) i <b>big blind</b> (20).</p>
         <p>Dzięki temu w puli zawsze coś jest i jest o co walczyć <i class="coin"></i></p>`,
        `<h2>Co możesz zrobić? 🕹️</h2><div class="acts">
          <div><b>🏳️ Pas</b>: oddajesz karty. Nie wygrasz, ale nie stracisz więcej.</div>
          <div><b>✋ Czekam</b>: gdy nikt nic nie postawił, nie dokładasz nic.</div>
          <div><b>🤝 Sprawdzam</b>: dokładasz tyle, ile postawił ktoś inny.</div>
          <div><b>💪 Stawiam / Podbijam</b>: stawiasz więcej, niech inni dopłacą.</div>
          <div><b>🔥 Va banque</b>: wszystkie żetony na stół!</div></div>`,
        `<h2>Złote zasady ✨</h2><p>1. Jeśli nikt nie postawił, <b>czekaj, nie pasuj!</b> Pas za darmo to jak wyrzucić los na loterię przed losowaniem 🎟️</p>
         <p>2. Jeśli ktoś postawił, a masz słabe karty, <b>pas</b> to nie wstyd. To oszczędzanie żetonów.</p>
         <p>3. Jeśli wszyscy inni spasują, <b>wygrywasz pulę bez pokazywania kart</b> 😎</p>`
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Nikt jeszcze nic nie postawił w tej rundzie, a Ty nie chcesz dokładać. Co klikasz?', right: 'Czekam ✋', wrong: ['Pas 🏳️', 'Va banque 🔥', 'Podbijam 💪'], why: 'Czekanie nic nie kosztuje. Po co pasować za darmo? 😉' }),
        mkQ({ prompt: 'Kleszcz postawił 100, a Ty masz bardzo słabe karty. Co najrozsądniej zrobić?', right: 'Pas 🏳️', wrong: ['Va banque 🔥', 'Podbić do 300', 'Sprawdzić, bo szkoda'], why: 'Słabe karty + drogo = pas. Oszczędzasz żetony na lepsze rozdanie.' }),
        mkQ({ prompt: 'Co to jest big blind?', right: 'Obowiązkowa stawka przed rozdaniem', wrong: ['Okulary dealera 😎', 'Najsilniejsza karta', 'Kara za spóźnienie'], why: 'Big blind (20) i small blind (10) to obowiązkowe stawki dwóch osób po lewej od dealera.' }),
        mkQ({ prompt: 'Co znaczy „sprawdzam”?', right: 'Dokładam tyle, ile postawił ktoś inny', wrong: ['Podglądam karty innych 👀', 'Oddaję karty', 'Liczę żetony'], why: 'Sprawdzam = wyrównuję stawkę i gram dalej.' }),
        mkQ({ prompt: 'Co to jest pula?', right: 'Wszystkie żetony postawione w rozdaniu', wrong: ['Moje żetony', 'Karty na stole', 'Miska Kleszcza 🐶'], why: 'Pula to wszystko, co wszyscy postawili. Zwycięzca bierze całość.' }),
        mkQ({ prompt: 'Kiedy wygrywasz pulę bez pokazywania kart?', right: 'Gdy wszyscy inni spasują', wrong: ['Nigdy', 'Gdy mam parę', 'Gdy jestem dealerem'], why: 'Jeśli zostaniesz sama, pula jest Twoja, nawet ze słabymi kartami 😼' })
      ])
    },
    {
      id: 'start', em: '🧠', icon: 'wybor', title: 'Które karty grać', sub: 'Mądre wybory',
      slides: [
        `<h2>Nie graj każdej ręki 🧐</h2><p>Nawet zawodowcy <b>pasują większość rozdań</b>. Liczą się dobre karty na start:</p>
         <div class="hrow"><div><b>🔥 Świetne</b><br><span class="small">wysokie pary, as z królem</span></div><div class="hands">${cardsSm('As Ah')}${cardsSm('Kd Ks')}${cardsSm('Ah Kh')}</div></div>
         <div class="hrow"><div><b>👍 Dobre</b><br><span class="small">średnie pary, dwie wysokie karty</span></div><div class="hands">${cardsSm('Tc Td')}${cardsSm('Ad Qs')}${cardsSm('Kc Qc')}</div></div>
         <div class="hrow"><div><b>🤔 Takie sobie</b><br><span class="small">małe pary, karty po kolei w jednym kolorze</span></div><div class="hands">${cardsSm('4s 4d')}${cardsSm('9h 8h')}</div></div>
         <div class="hrow"><div><b>🙈 Słabe, pas!</b><br><span class="small">niskie i daleko od siebie</span></div><div class="hands">${cardsSm('7c 2d')}${cardsSm('Js 4d')}</div></div>`,
        `<h2>Masz trenera! 🐾</h2><p>Przy stole na dole ekranu jest <b>trener</b>. Gdy przyjdzie Twój ruch, powie Ci:</p>
         <ul><li>jaki masz układ,</li><li>ile mniej więcej masz szans na wygraną,</li><li>co warto kliknąć.</li></ul>
         <p>Na początek słuchaj go, a z czasem zaczniesz to czuć sama. Bambek, Kleszcz i Suzie już czekają! 😼🐶🐩</p>`
      ],
      quiz: () => mix([
        mkQ({ prompt: 'Która ręka startowa jest najsilniejsza?', right: cardsSm('As Ah'), wrong: [cardsSm('7c 2d'), cardsSm('Ks 9d'), cardsSm('Jh 4h')], why: 'Para asów to najlepsza możliwa ręka startowa! 🔥' }),
        mkQ({ prompt: 'Masz 7♣ i 2♦, a Suzie podbija. Co robisz?', right: 'Pas 🏳️', wrong: ['Va banque 🔥', 'Podbijam jeszcze wyżej'], why: '7-2 to jedna z najsłabszych rąk w pokerze. Pas i czekamy na lepsze.' }),
        mkQ({ prompt: 'Czy trzeba grać każde rozdanie?', right: 'Nie, pasowanie słabych kart to klucz', wrong: ['Tak, inaczej się nie wygra', 'Tylko gdy jest się dealerem'], why: 'Cierpliwość wygrywa! Grasz dobre karty, słabe oddajesz.' })
      ], times(4, 0).map(genStartHand))
    }
    ,
    {
      id: 'blef', em: '😎', icon: 'blef', title: 'Blefowanie', sub: 'Poker face i czytanie innych', guide: 'bluff', slides: [],
      quiz: () => mix([
        mkQ({ prompt: 'Co to jest blef?', right: 'Udawanie, że masz mocne karty', wrong: ['Sprawdzanie każdej stawki', 'Pokazywanie kart innym'], why: 'Blef to udawanie, że masz coś mocnego, żeby inni spasowali 😎' }),
        mkQ({ prompt: 'Kiedy blef ma największy sens?', right: 'Gdy inni czekają, a ja mówię ostatnia', wrong: ['Gdy gram przeciwko 5 osobom', 'W każdym rozdaniu'], why: 'Najlepiej blefować przeciwko 1–2 osobom, które czekają (wyglądają na słabe), gdy mówisz ostatnia.' }),
        mkQ({ prompt: 'Ostrożna osoba, która prawie nigdy nie stawia, nagle stawia dużo. Co to zwykle znaczy?', right: 'Ma mocne karty', wrong: ['Blefuje', 'Nudzi się 😹'], why: 'Zmiana zachowania to sygnał. Cichy gracz, który nagle stawia dużo, zwykle ma coś mocnego.' }),
        mkQ({ prompt: 'Kleszcz sprawdza prawie wszystko. Co mówi Ci jego sprawdzenie?', right: 'Niewiele: on sprawdza zawsze', wrong: ['Że ma super karty', 'Że blefuje'], why: 'Jeśli ktoś robi coś zawsze, to nie jest wskazówka. Liczą się zmiany!' }),
        mkQ({ prompt: 'Dostajesz dwa asy. Jaka mina?', right: 'Spokojna, jak zawsze 😐', wrong: ['Wielki uśmiech 😍', 'Udawany smutek 😢'], why: 'Poker face! Zawsze ta sama mina, bez względu na karty.' }),
        mkQ({ prompt: 'Czy warto blefować w każdym rozdaniu?', right: 'Nie, wtedy inni się połapią', wrong: ['Tak, im więcej, tym lepiej'], why: 'Blef działa, bo jest rzadki. Jeśli blefujesz ciągle, inni zaczną Cię sprawdzać.' }),
        mkQ({ prompt: 'Czemu warto stawiać podobne kwoty z różnymi kartami?', right: 'Żeby stawka nic nie zdradzała', wrong: ['Bo tak jest szybciej', 'Bo tak każe dealer'], why: 'Jeśli z asami stawiasz dużo, a ze słabymi mało, inni Cię szybko przeczytają.' })
      ])
    }
  ];

  /* ---------- ekrany ---------- */
  function go(fn, mode = '', keep = false) { if (typeof Table !== 'undefined') Table.leave(); $app().className = mode; document.body.dataset.mode = mode; const y = window.scrollY; fn(); window.scrollTo(0, keep ? y : 0); }

  function home() {
    go(() => {
      const prog = store.get();
      const done = LESSONS.filter(l => prog[l.id]).length;
      $app().innerHTML = `
      <section class="hero">
        <button class="gearbtn" onclick="App.settings()" aria-label="Ustawienia"><span class="gear">⚙️</span><span class="gear-lbl">Ustawienia</span></button>
        <div class="hero-cat"><img src="icons/kowboj.svg" alt="Kotek kowboj"></div>
        <div><h1>Cześć, Dzidziunia! 💖</h1>
        <p>Nauczymy się grać w <b>Texas Hold'em</b>. Najpierw kilka krótkich lekcji z klikaniem, a potem siadamy do różowego stołu z kotem Bambkiem, psem Kleszczem i suczką Suzie.</p>
        <p class="small">Ukończone lekcje: ${done}/${LESSONS.length} ${'⭐'.repeat(done)}</p></div>
      </section>
      <div class="lessons">${LESSONS.map((l, i) => {
        const p = prog[l.id];
        return `<button class="lrow${p ? ' done' : ''}" onclick="App.lesson(${i})">
          <span class="lr-ico">${l.icon ? `<img src="icons/${l.icon}.svg" alt="">` : l.em}</span>
          <span class="lr-txt"><b>${l.title}</b><span>${l.sub}</span></span>
          <span class="lr-go">${p ? `<span class="lr-star">⭐ ${p.score}/${p.total}</span>` : '<span class="lr-arrow">›</span>'}</span></button>`;
      }).join('')}
        <button class="table-card" onclick="App.table()"><span class="tc-in"><span class="tc-em"><span>😼</span><span>🐶</span><span>🐩</span></span><span class="tc-txt"><b>Do stołu!</b><span>Bambek, Kleszcz i Suzie już czekają!</span></span><span class="tc-go">▶</span></span></button>
      </div>`;
    });
  }

  let L = null;
  function lesson(i, slide = 0) {
    if (LESSONS[i].guide === 'bets') return Bets.start(i);
    if (LESSONS[i].guide === 'bluff') return Bets.start(i, undefined, 'bluff');
    if (LESSONS[i].guide) return Guide.start(i);
    go(() => {
      L = { i, slide };
      const les = LESSONS[i], n = les.slides.length;
      $app().innerHTML = `<div class="panel lesson">
        <div class="lhead"><button class="link" onclick="App.home()">← Lekcje</button><span>${les.em} Lekcja ${i + 1}: ${les.title}</span></div>
        <div class="slide">${les.slides[slide]}</div>
        <div class="dots">${les.slides.map((_, k) => `<span class="${k === slide ? 'on' : ''}"></span>`).join('')}</div>
        <div class="nav">
          ${slide > 0 ? `<button class="btn ghost" onclick="App.lesson(${i},${slide - 1})">← Wstecz</button>` : '<span></span>'}
          ${slide < n - 1 ? `<button class="btn" onclick="App.lesson(${i},${slide + 1})">Dalej →</button>`
          : `<button class="btn" onclick="App.quiz(${i})">Sprawdźmy się! ✏️</button>`}
        </div></div>`;
    });
  }

  let Q = null;
  function quiz(i) { Q = { i, qs: LESSONS[i].quiz(), n: 0, score: 0, answered: false }; renderQ(); }
  function renderQ() {
    go(() => {
      const q = Q.qs[Q.n];
      $app().innerHTML = `<div class="panel quiz">
        <div class="lhead"><button class="link" onclick="App.lesson(${Q.i})">← Lekcja</button><span>Pytanie ${Q.n + 1}/${Q.qs.length} · ⭐ ${Q.score}</span></div>
        <div class="qbar"><span style="width:${(Q.n / Q.qs.length) * 100}%"></span></div>
        <h2 class="qp">${q.prompt}</h2>
        ${q.show ? `<div class="qshow">${q.show}</div>` : ''}
        <div class="opts ${q.layout}">${q.opts.map((o, k) => `<button class="opt" onclick="App.answer(${k})">${o}</button>`).join('')}</div>
        <div id="fb"></div></div>`;
    });
  }
  function answer(k) {
    if (Q.answered) return;
    Q.answered = true;
    const q = Q.qs[Q.n], ok = k === q.correct;
    if (ok) Q.score++;
    document.querySelectorAll('.opt').forEach((b, j) => {
      b.disabled = true;
      if (j === q.correct) b.classList.add('right'); else if (j === k) b.classList.add('wrong');
    });
    const last = Q.n === Q.qs.length - 1;
    document.getElementById('fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">
      <div class="fbt">${ok ? pick(CHEERS) : pick(OOPS)}</div>${!ok && q.hints && q.hints[k] ? `<div class="hint">💡 ${q.hints[k]}</div>` : ''}<div>${q.why}</div>
      <button class="btn" onclick="App.nextQ()">${last ? 'Wynik 🏁' : 'Dalej →'}</button></div>`;
    pet(ok);
    document.getElementById('fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function nextQ() {
    Q.answered = false; Q.n++;
    if (Q.n < Q.qs.length) return renderQ();
    const { i, score } = Q, total = Q.qs.length;
    store.set(LESSONS[i].id, score, total);
    const r = score / total;
    const msg = r === 1 ? 'Perfekcyjnie, Dzidzia! Wszystko dobrze! 👑' : r >= 0.7 ? 'Super Dzidzia! Brawo! 🎉' : 'Nieźle! Powtórz lekcję, a będzie ekstra 💪';
    go(() => {
      $app().innerHTML = `<div class="panel result">
        <div class="big-em">${r === 1 ? '😻🏆🐶' : r >= 0.7 ? '😸🎉' : '🐶💪'}</div>
        <h1>${score} / ${total}</h1><h2>${msg}</h2>
        <div class="nav center">
          <button class="btn ghost" onclick="App.quiz(${i})">🔁 Jeszcze raz</button>
          ${i < LESSONS.length - 1 ? `<button class="btn" onclick="App.lesson(${i + 1})">Następna lekcja →</button>` : `<button class="btn" onclick="App.table()">Do stołu! 🃏</button>`}
        </div>
        <button class="link" onclick="App.home()">Wszystkie lekcje</button></div>`;
    });
    pet(r >= 0.7, true);
  }

  function table() { go(() => { $app().innerHTML = ''; }, 'tablemode'); Table.init($app()); }

  return {
    home, lesson, quiz, answer, nextQ, table, pet, settings, closeSettings, applyPrefs, go,
    setBack: id => { prefs.set('back', id); settings(); },
    setFour: v => { prefs.set('four', v); settings(); },
    resetProgress: () => {
      if (!confirm('Na pewno wyzerować postępy? Gwiazdki z lekcji znikną.')) return;
      try { ['dzidzia-poker', 'dzidzia-guide-seen', 'dzidzia-bets-seen', 'dzidzia-intro-seen', 'dzidzia-bluff-seen'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
      closeSettings(); home(); pet(true, true);
    },
    cheer: () => pick(CHEERS)
  };
})();

document.addEventListener('DOMContentLoaded', () => { App.applyPrefs(); App.home(); });
