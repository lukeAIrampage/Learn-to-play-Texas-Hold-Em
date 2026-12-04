/* Lekcja „Rozdanie” jako interaktywna historyjka krok po kroku */
const Guide = (function () {
  const P = Poker;
  const cs = s => P.parse(s);

  const CHARS = { Bambek: { em: '😼', g: 'm', gen: 'Bambka' }, Kleszcz: { em: '🐶', g: 'm', gen: 'Kleszcza' }, Suzie: { em: '🐩', g: 'f', gen: 'Suzie' } };
  const T = x => String(x).replace(/\{([123])(e|g)?(?:\|([^|}]*)\|([^}]*))?\}/g, (m, n, mod, a, b) => {
    const name = S.cast[n], c = CHARS[name];
    if (a !== undefined) return c.g === 'm' ? a : b;
    return mod === 'e' ? c.em : mod === 'g' ? c.gen : name;
  });

  const SCEN = [
    {
      title: 'Ukryta trójka', hero: 'Ah Kh', opps: { 1: '7s 7d', 2: 'Jc 9c', 3: 'Qd 4s' }, board: 'Ks 7c 2h Jd Ac',
      steps: [
        { board: 0, mine: 'none', opps: 'none', text: 'Zagrajmy razem <b>jedno rozdanie</b>, krok po kroku! 🃏<br>Na razie bez żetonów i zakładów: patrzymy tylko na karty i myślimy jak detektyw 🕵️‍♀️', btn: 'Rozdaj karty! 🎴' },
        { board: 0, mine: 'face', opps: 'back', anim: 'deal', action: 'tap',
          text: 'Zobacz, Dzidzia: dostałaś <b>dwie karty</b>. Leżą zakryte, bo są <b>tylko dla Ciebie</b>.<br><b>Dotknij ich</b>, żeby sprawdzić, co masz! 👆',
          after: '<b>As ♥ i król ♥!</b> Super początek 🔥 Dwie najwyższe karty w talii.' },
        { board: 0, mine: 'face', opps: 'back', anim: 'peek',
          text: '{1}, {2} i {3} też podejrzeli swoje karty 👀<br>Ty nie widzisz ich kart, a oni nie widzą Twoich. <b>Nikt nie wie, co mają inni</b> 🤫<br>I właśnie o to chodzi w pokerze!' },
        { board: 3, mine: 'face', opps: 'back', banner: 'FLOP!', action: 'reveal', label: 'Pokaż flop! 🥁',
          text: 'Czas na <b>FLOP</b>: na środek stołu wychodzą od razu <b>3 karty wspólne</b>.<br>Wspólne, czyli <b>należą do wszystkich graczy naraz</b>.',
          after: 'Na stole: <b>K♠ 7♣ 2♥</b>.',
          q: { prompt: 'Czy któraś karta ze stołu łączy się z Twoimi?', opts: ['Tak! Król, mam parę króli 👑', 'Nie, nic się nie łączy'], a: 0,
            ok: 'Dokładnie! Twój K♥ + K♠ ze stołu = <b>para króli</b>. Najwyższa możliwa para przy tym stole!',
            no: 'Spójrz jeszcze raz: masz króla ♥, a na stole leży król ♠. Dwa króle = <b>para</b>! 👑' } },
        { board: 3, mine: 'face', opps: 'back', banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Pomyśl jak detektyw:</b> co mogą mieć inni?<br>• Kto ma w ręce <b>7 albo 2</b>, ma parę, ale niższą niż Twoja.<br>• Kto ma w ręce <b>dwie siódemki</b>, ma już <b>trójkę</b>! 😱 Tego nie wiesz, ale warto pamiętać, że to możliwe.',
          q: { prompt: 'A czy na samym stole coś się łączy?', opts: ['Nie, trzy różne karty', 'Tak, jest para'], a: 0,
            ok: 'Tak! K, 7 i 2 to trzy różne wysokości. Na samym stole nic nie ma.',
            no: 'Popatrz: K, 7 i 2, wszystkie różne. Na samym stole nie ma pary.' } },
        { board: 3, mine: 'face', opps: 'back', banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Ale uwaga, Dzidzia!</b> W talii są <b>4 króle</b> 👑👑👑👑<br>Jeden masz Ty, jeden leży na stole… a dwa są gdzieś jeszcze! <b>Może {2} też ma króla?</b> Wtedy {2|on|ona} też ma parę króli i Twoja para nie jest już taka wyjątkowa.<br>A gdyby miał <b>króla i dwójkę</b>? Wtedy ma <b>dwie pary</b>: króle i dwójki! 😱',
          q: { prompt: 'Gdyby {2} {2|miał|miała} K♣ i 2♦, kto by teraz wygrywał?', opts: ['{2}: dwie pary (K i 2)', 'Ja, bo mam asa'], a: 0,
            ok: 'Dokładnie! <b>Dwie pary biją jedną parę</b>, nawet jeśli Ty masz asa. Dlatego nigdy nie jesteś pewna, dopóki nie zobaczysz kart 😉',
            no: 'Niestety nie! {2} {2|miałby|miałaby} <b>dwie pary</b> (K-K i 2-2), a Ty tylko <b>jedną</b> (K-K). Dwie pary biją jedną, nawet z asem. As pomaga dopiero, gdy obie osoby mają tę samą parę.' } },
        { board: 3, mine: 'face', opps: 'back', fold: [3],
          text: '<b>{3} rezygnuje</b> {3e} Mówi się, że <b>pasuje</b>: odkłada karty i nie gra dalej w tym rozdaniu.<br>{1} i {2} zostają.<br>💡 <b>Zapamiętaj:</b> kto zostaje w grze, zwykle ma coś, co mu się podoba!' },
        { board: 4, mine: 'face', opps: 'back', fold: [3], banner: 'TURN!', action: 'reveal', label: 'Pokaż turn! 🥁',
          text: 'Teraz <b>TURN</b>: wychodzi <b>czwarta</b> karta wspólna. Tylko jedna.',
          after: 'Wyszedł <b>walet ♦</b>.',
          q: { prompt: 'Co masz teraz, Dzidzia?', opts: ['Nadal parę króli', 'Dwie pary', 'Strit'], a: 0,
            ok: 'Tak! Walet nie pasuje do Twoich kart, więc nadal masz <b>parę króli</b>.',
            no: 'Walet nie pasuje do Twojego asa ani króla, więc nadal masz <b>parę króli</b>. A strit to dopiero <b>5</b> kart po kolei 😉' } },
        { board: 4, mine: 'face', opps: 'back', fold: [3], banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Detektywistyka:</b><br>• Kto ma <b>waleta</b>, ma teraz parę waletów. Ale Twoja para króli jest wyższa 👑<br>• Na stole są <b>K i J</b>. Kto ma w ręce <b>Q i 10</b>, ma 4 karty po kolei i czeka na jeszcze jedną do strita.<br>• {1} i {2} dalej grają… 🤔' },
        { board: 5, mine: 'face', opps: 'back', fold: [3], banner: 'RIVER!', action: 'reveal', label: 'Pokaż river! 🥁',
          text: 'I na koniec <b>RIVER</b>: <b>piąta, ostatnia</b> karta wspólna. Więcej kart już nie będzie!',
          after: 'Wyszedł <b>as ♣</b>!',
          q: { prompt: 'Co masz teraz?', opts: ['Dwie pary: asy i króle', 'Parę asów', 'Strit'], a: 0,
            ok: 'Brrrawo! A♥ + A♣ i K♥ + K♠ = <b>dwie pary</b>! 🎉',
            no: 'Twój as ♥ i as ♣ ze stołu to para asów. A do tego wciąż para króli. Razem: <b>dwie pary</b>!' } },
        { board: 5, mine: 'face', opps: 'back', fold: [3], banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Ostatnie podejrzenia.</b> Twoje dwie pary są mocne, ale:<br>• Na stole leżą <b>A, K i J</b>. Kto ma <b>Q i 10</b>, ma strita!<br>• Kto ma w ręce <b>parę</b> pasującą do karty ze stołu, np. 7 i 7, ma trójkę.<br>{1} grał od początku do końca… Hmm 🤔' },
        { board: 5, mine: 'face', opps: 'face', fold: [3], banner: 'POKAZUJEMY!', action: 'show', label: 'Pokażcie karty! 🃏', winner: 1,
          text: 'Koniec kart, więc wszyscy, którzy zostali, <b>pokazują karty</b>.',
          after: '{2}: <b>J♣ 9♣</b>, czyli para waletów. {1}: <b>7♠ 7♦</b>… trójka siódemek! {1e}',
          q: { prompt: 'Kto wygrywa?', opts: ['{1}: trójka 7', 'Ty: dwie pary', '{2}: para J'], a: 0,
            ok: 'Tak! <b>Trójka bije dwie pary.</b> {1} {1|miał|miała} trójkę już od flopu, a Ty o tym nie wiedziałaś. Dlatego zawsze warto się zastanawiać, co mogą mieć inni 🕵️‍♀️',
            no: 'Zajrzyj do ściągawki: <b>trójka jest wyżej niż dwie pary</b>. {1} {1|miał|miała} trójkę siódemek już od flopu!' } },
        { board: 5, mine: 'face', opps: 'face', fold: [3], winner: 1, end: true,
          text: '<b>Tak wygląda każde rozdanie:</b><br>1️⃣ 2 karty dla Ciebie (zakryte)<br>2️⃣ FLOP: 3 karty wspólne<br>3️⃣ TURN: 1 karta wspólna<br>4️⃣ RIVER: 1 karta wspólna<br>5️⃣ Kto został, pokazuje karty. Wygrywa najlepszy układ z 5 kart!<br>Tym razem wygrał {1}, ale w następnym rozdaniu Twoja kolej 😉' }
      ]
    },
    {
      title: 'Serduszka', hero: '9h 8h', opps: { 1: 'Qc Jc', 2: 'As Td', 3: '6d 6s' }, board: 'Ah 5h Kc 2d 3h',
      steps: [
        { board: 0, mine: 'none', opps: 'none', text: 'Kolejne rozdanie! Pokaż, czego się nauczyłaś 💪', btn: 'Rozdaj karty! 🎴' },
        { board: 0, mine: 'face', opps: 'back', anim: 'deal', action: 'tap',
          text: 'Twoje dwie karty już leżą. <b>Dotknij ich</b>! 👆',
          after: '<b>9♥ i 8♥.</b> Nie są wysokie, ale mają <b>ten sam znaczek</b>, a to może się przydać do koloru! ♥' },
        { board: 3, mine: 'face', opps: 'back', banner: 'FLOP!', action: 'reveal', label: 'Pokaż flop! 🥁',
          text: '<b>FLOP</b>: trzy karty wspólne na stół!',
          after: 'Na stole: <b>A♥ 5♥ K♣</b>.',
          q: { prompt: 'Ile masz już kart z ♥ (Twoje + ze stołu)?', opts: ['4', '3', '5'], a: 0,
            ok: 'Tak! 9♥ 8♥ A♥ 5♥ = <b>4 serduszka</b>. Ale uwaga: to <b>jeszcze nie kolor</b>! Kolor to dopiero 5 kart z tym samym znaczkiem.',
            no: 'Policz: Twoje 9♥ i 8♥ plus A♥ i 5♥ ze stołu. Razem <b>4</b>. K♣ to trefl, więc się nie liczy! Do koloru brakuje jeszcze jednego ♥.' } },
        { board: 3, mine: 'face', opps: 'back', banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Detektywistyka:</b><br>• Na stole jest <b>as i król</b>. Kto ma asa albo króla w ręce, ma już parę. Ty na razie nie masz nic.<br>• {2} {2|wygląda na bardzo zadowolonego|wygląda na bardzo zadowoloną} {2e} Może ma asa?<br>• Ty czekasz na jeszcze jedno ♥. Zostały 2 karty: turn i river.' },
        { board: 4, mine: 'face', opps: 'back', banner: 'TURN!', action: 'reveal', label: 'Pokaż turn! 🥁',
          text: '<b>TURN</b>: czwarta karta wspólna.',
          after: 'Wyszła <b>2♦</b>.',
          q: { prompt: 'Masz już kolor?', opts: ['Nie, nadal 4 serduszka', 'Tak!'], a: 0,
            ok: 'Dokładnie: 2♦ to karo, nie kier. Nadal 4 ♥, czekamy dalej 🤞',
            no: 'Oj Dzidziunia! 2♦ to <b>karo</b>, nie kier. Też czerwona, ale inny znaczek! Nadal masz 4 ♥.' } },
        { board: 4, mine: 'face', opps: 'back', fold: [3],
          text: '{3} <b>pasuje</b> {3e} i odkłada karty. Nie dowiemy się, co {3|miał|miała}!<br>Zostajecie we trójkę: Ty, {1} i {2}.' },
        { board: 5, mine: 'face', opps: 'back', fold: [3], banner: 'RIVER!', action: 'reveal', label: 'Pokaż river! 🥁',
          text: '<b>RIVER</b>: ostatnia karta. Trzymamy kciuki za serduszko! 🤞',
          after: 'Wyszło… <b>3♥</b>!!! 🎉',
          q: { prompt: 'Co masz teraz?', opts: ['Kolor!', 'Strit', 'Nadal nic'], a: 0,
            ok: 'WAAUU! 9♥ 8♥ + A♥ 5♥ 3♥ = <b>pięć serduszek</b>, czyli <b>KOLOR</b>! ♥♥♥♥♥',
            no: 'Policz serduszka: 9♥ 8♥ A♥ 5♥ 3♥, aż <b>pięć</b>! To jest <b>kolor</b>!' } },
        { board: 5, mine: 'face', opps: 'back', fold: [3], banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Ostatnie podejrzenia:</b><br>• Na stole: A, 5, 3 i 2. Kto ma w ręce <b>czwórkę</b>, ma strita A-2-3-4-5!<br>• Kto ma asa, ma parę asów.',
          q: { prompt: 'Co jest silniejsze?', opts: ['Kolor', 'Strit'], a: 0,
            ok: 'Tak! <b>Kolor bije strita</b> 😎 Możesz spać spokojnie.',
            no: 'Zajrzyj do ściągawki: <b>kolor jest wyżej niż strit</b>!' } },
        { board: 5, mine: 'face', opps: 'face', fold: [3], banner: 'POKAZUJEMY!', action: 'show', label: 'Pokażcie karty! 🃏', winner: 0,
          text: 'Wszyscy, którzy zostali, <b>pokazują karty</b>!',
          after: '{2}: <b>A♠ 10♦</b>, para asów. {1}: <b>Q♣ J♣</b>, nic.',
          q: { prompt: 'Kto wygrywa?', opts: ['Ty, z kolorem!', '{2}: para asów', '{1}'], a: 0,
            ok: 'SUPER DZIDZIA! Wygrywasz z <b>kolorem</b>! 🏆 {2} {2|był pewny|była pewna} swojej pary asów, ale kolor jest dużo silniejszy.',
            no: 'A jednak Ty! <b>Kolor</b> bije parę asów. Wygrywasz! 🏆' } },
        { board: 5, mine: 'face', opps: 'face', fold: [3], winner: 0, end: true,
          text: 'Brrrawo! 🎉 Widzisz? Nawet 9 i 8 mogą wygrać, jeśli <b>karty wspólne</b> dobrze się ułożą.<br>Ale pamiętaj: 4 serduszka to jeszcze nie kolor. Trzeba było poczekać na piąte! ♥' }
      ]
    }
  ];

  /* ---------- rozdania z szablonu (pytania liczy silnik) ---------- */
  const fmt = c => P.rch(c.r) + P.SYM[c.s];
  const catName = cat => cat === 0 ? 'Nic (wysoka karta)' : P.HAND_NAMES[cat];
  function draws(cards, cat) {
    const bySuit = {}; cards.forEach(c => bySuit[c.s] = (bySuit[c.s] || 0) + 1);
    const fd = cat < 5 && Object.values(bySuit).some(v => v === 4);
    const rs = new Set(cards.map(c => c.r)); if (rs.has(14)) rs.add(1);
    let sd = false;
    if (cat < 4) for (let lo = 1; lo <= 10; lo++) { let n = 0; for (let r = lo; r < lo + 5; r++) if (rs.has(r)) n++; if (n === 4) sd = true; }
    return { fd, sd };
  }
  function handQ(hero, part) {
    const cards = hero.concat(part), ev = P.best(cards), d = draws(cards, ev.cat);
    const right = catName(ev.cat), wrong = [];
    if (d.fd && part.length < 5) wrong.push('Kolor');
    if (d.sd && part.length < 5) wrong.push('Strit');
    for (const k of [ev.cat + 1, ev.cat - 1, ev.cat + 2, ev.cat + 3]) if (k >= 0 && k <= 8 && wrong.length < 2 && !wrong.includes(catName(k))) wrong.push(catName(k));
    const opts = P.shuffle([right, ...wrong.slice(0, 2)]);
    const note = (d.fd && part.length < 5 ? ' Masz 4 karty z tym samym znaczkiem, ale to <b>jeszcze nie kolor</b>!' : '') + (d.sd && part.length < 5 ? ' Masz 4 z 5 kart do strita, ale to <b>jeszcze nie strit</b>!' : '');
    return { prompt: 'Co masz teraz, Dzidzia?', opts, a: opts.indexOf(right), ok: `Tak! Masz: <b>${P.describe(ev)}</b>.${note}`, no: `Nie tym razem. Masz: <b>${P.describe(ev)}</b>.${note}` };
  }
  function build(t) {
    const hero = cs(t.hero), board = cs(t.board), opps = { 1: cs(t.opps[1]), 2: cs(t.opps[2]), 3: cs(t.opps[3]) };
    const steps = [];
    let fold = [];
    const base = () => ({ mine: 'face', opps: 'back', fold: [...fold] });
    steps.push({ board: 0, mine: 'none', opps: 'none', text: `Rozdanie: <b>${t.title}</b> 🃏<br>${t.intro}`, btn: 'Rozdaj karty! 🎴' });
    steps.push({ board: 0, mine: 'face', opps: 'back', anim: 'deal', action: 'tap', text: 'Twoje dwie karty już leżą, zakryte i tylko dla Ciebie. <b>Dotknij ich</b>! 👆', after: t.tap });
    const ST = [['flop', 3, 'FLOP!', '<b>FLOP</b>: na stół wychodzą 3 karty wspólne.'], ['turn', 4, 'TURN!', '<b>TURN</b>: czwarta karta wspólna.'], ['river', 5, 'RIVER!', '<b>RIVER</b>: piąta, ostatnia karta wspólna.']];
    for (const [key, n, ban, txt] of ST) {
      const st = t[key] || {};
      steps.push({ ...base(), board: n, banner: ban, action: 'reveal', label: `Pokaż ${key}! 🥁`, text: txt, after: `Na stole: <b>${board.slice(0, n).map(fmt).join(' ')}</b>.`, q: handQ(hero, board.slice(0, n)) });
      if (st.sus) steps.push({ ...base(), board: n, banner: '🕵️‍♀️ Śledztwo', text: `<b>Śledztwo:</b><br>${st.sus}`, q: st.q });
      if (st.fold) {
        fold = fold.concat(st.fold);
        steps.push({ ...base(), board: n, text: st.foldText || `${st.fold.map(i => `{${i}} {${i}e}`).join(' i ')} <b>pasuje</b> i odkłada karty. Nie gra dalej w tym rozdaniu.` });
      }
    }
    const alive = [0, 1, 2, 3].filter(i => !fold.includes(i));
    const ev = i => P.best((i === 0 ? hero : opps[i]).concat(board));
    const top = Math.max(...alive.map(i => ev(i).score));
    const winner = alive.find(i => ev(i).score === top);
    const label = i => i === 0 ? 'Ty' : `{${i}}`;
    const opts = P.shuffle(alive.map(i => `${label(i)}: ${P.HAND_NAMES[ev(i).cat].toLowerCase()}`));
    const right = `${label(winner)}: ${P.HAND_NAMES[ev(winner).cat].toLowerCase()}`;
    steps.push({ ...base(), board: 5, opps: 'face', banner: 'POKAZUJEMY!', action: 'show', label: 'Pokażcie karty! 🃏', winner,
      text: 'Koniec kart! Wszyscy, którzy zostali, <b>pokazują karty</b>.',
      after: alive.filter(i => i).map(i => `{${i}}: <b>${opps[i].map(fmt).join(' ')}</b>, ${P.describe(ev(i)).toLowerCase()}`).join('<br>') + `<br>Ty: ${P.describe(ev(0)).toLowerCase()}`,
      q: { prompt: 'Kto wygrywa?', opts, a: opts.indexOf(right),
        ok: (winner === 0 ? 'SUPER DZIDZIA! Wygrywasz! 🏆 ' : 'Tak! ') + t.win,
        no: `Wygrywa ${winner === 0 ? '<b>Ty</b>' : `<b>{${winner}}</b>`}: ${P.describe(ev(winner)).toLowerCase()}. ` + t.win } });
    steps.push({ ...base(), board: 5, opps: 'face', winner, end: true, text: t.lesson });
    return { title: t.title, hero: t.hero, opps: t.opps, board: t.board, steps, winner };
  }

  const TPL = [
    { title: 'Para na stole', hero: 'As 9d', opps: { 1: 'Kd 5c', 2: 'Ts 4h', 3: '6h 2c' }, board: 'Qc Qh 6s 3d 8c',
      intro: 'Tym razem zobaczysz, co się dzieje, gdy <b>para leży na środku stołu</b>.',
      tap: '<b>As ♠ i 9 ♦.</b> As to najwyższa karta, nieźle!',
      flop: { sus: '• Na stole leży <b>para dam</b>. Uwaga: ta para jest <b>wspólna</b>, ma ją <b>każdy</b>!<br>• Kto ma damę w ręce, ma już <b>trójkę</b> 😱<br>• Skoro wszyscy mają tę samą parę, liczy się <b>najwyższa dodatkowa karta</b>, a Ty masz asa 😎', fold: [3] },
      turn: { sus: '• Kto ma w ręce 3, ma <b>dwie pary</b> (damy i trójki).<br>• Na razie Twój as to najlepsza dodatkowa karta przy wspólnej parze dam.', fold: [2] },
      river: { sus: '• Wyszła ósemka. Kto ma 8 w ręce, ma dwie pary.<br>• {1} wciąż gra. Ma damę? Ósemkę? A może tylko wysoką kartę? 🤔' },
      win: 'Obie osoby miały wspólną parę dam ze stołu, więc zdecydowała <b>dodatkowa karta</b>: Twój as bije króla {1g}.',
      lesson: 'Zapamiętaj: <b>para na stole należy do wszystkich</b>. Wtedy wygrywa ten, kto ma wyższą dodatkową kartę (tzw. <i>kicker</i>) albo coś lepszego w ręce.' },
    { title: 'Czekanie na strita', hero: '9c 8d', opps: { 1: 'Ks Qs', 2: '7d 7c', 3: 'Jh 3c' }, board: '7s 6h Kd 2c 5s',
      intro: 'Zobaczymy, jak to jest <b>czekać na strita</b>.',
      tap: '<b>9 ♣ i 8 ♦.</b> Niewysokie, ale <b>po kolei</b>, a to może się przydać do strita!',
      flop: { sus: '• Masz 9-8, a na stole 7 i 6. To <b>4 karty po kolei</b> (6-7-8-9)! Ale to <b>jeszcze nie strit</b>, brakuje jednej karty: 5 albo 10.<br>• Na stole jest król. Kto ma króla w ręce, ma parę króli.<br>• Kto ma w ręce dwie siódemki, ma <b>trójkę</b>!', fold: [3] },
      turn: { sus: '• Dwójka nic nie zmienia. Nadal czekasz na 5 albo 10.<br>• Została tylko <b>jedna karta</b>, river. Trzymamy kciuki 🤞' },
      river: { sus: '• Wyszła <b>piątka</b>! Masz 5-6-7-8-9, pięć kart po kolei!<br>• Strit bije trójkę i parę. {1} i {2} grali do końca, ale strit to mocna rzecz 💪' },
      win: '<b>Strit</b> jest wyżej niż trójka {2g} i para króli {1g}.',
      lesson: 'Brawo! Zapamiętaj: <b>4 po kolei to jeszcze nic</b>, ale gdy piąta karta przyjdzie, robi się strit! Czasem warto poczekać 😉' },
    { title: 'Uwaga na kolor', hero: 'Ks Kd', opps: { 1: '9s 9c', 2: 'Ah 3s', 3: 'Qc 5d' }, board: '9h 4h Jh 2c 6h',
      intro: 'W tym rozdaniu nauczysz się <b>bać kolorów na stole</b> 😱',
      tap: '<b>Dwa króle!</b> Para w ręce, i to wysoka. Świetny start 👑',
      flop: { sus: '• Na stole są aż <b>trzy karty ♥</b>! Kto ma w ręce dwie karty ♥, ma już <b>kolor</b>!<br>• Kto ma jedną kartę ♥, czeka na jeszcze jedno serduszko.<br>• Na stole jest 9. Kto ma dwie dziewiątki, ma trójkę.', fold: [3] },
      turn: { sus: '• Dwójka ♣ nie jest serduszkiem, uff.<br>• Ale {1} i {2} nadal grają. Może czekają na ♥? 🤔' },
      river: { sus: '• Wyszła <b>6 ♥</b>! Na stole są teraz <b>CZTERY serduszka</b>!<br>• To znaczy, że <b>każdy, kto ma choć jedną kartę ♥</b>, ma kolor 😱<br>• Twoje króle to ♠ i ♦, czyli niestety żadne serduszko.' },
      win: '{2} {2|miał|miała} asa ♥, więc z czterema serduszkami ze stołu {2|złożył|złożyła} <b>kolor</b>. Kolor bije trójkę {1g} i Twoją parę.',
      lesson: 'Zapamiętaj: gdy na stole są <b>3 albo 4 karty z tym samym znaczkiem</b>, ktoś może mieć kolor. Para króli to wtedy za mało!' },
    { title: 'Para asów w ręce', hero: 'Ac Ad', opps: { 1: '5h 6h', 2: 'Td 9d', 3: 'Js 2s' }, board: 'Ts 5d 2h 8c Kh',
      intro: 'Dostaniesz <b>najlepsze możliwe karty startowe</b>. Zobaczmy, co dalej!',
      tap: '<b>DWA ASY!</b> 🔥🔥 To najlepsza ręka startowa w pokerze. Masz już parę, i to najwyższą!',
      flop: { sus: '• Na stole nie ma asa, ale to nic: <b>Twoja para asów jest w ręce</b> i nadal jest najwyższą parą.<br>• Kto ma 10, 5 albo 2, ma parę, ale niższą niż Twoja.<br>• Kto ma dwie takie same karty jak jedna ze stołu, ma trójkę. To jedyne, czego trzeba się bać.', fold: [3] },
      turn: { sus: '• Wyszła ósemka. Kto ma w ręce 9 i 7, ma 4 karty po kolei (7-8-9-10) i czeka na szóstkę albo waleta.<br>• Ty nadal masz parę asów 😎', fold: [1] },
      river: { sus: '• Wyszedł <b>król</b>. Kto ma króla, ma parę króli, ale asy są wyżej!<br>• {2} gra do końca. Może ma parę dziesiątek?' },
      win: '<b>Para asów</b> bije parę dziesiątek {2g}.',
      lesson: 'Para asów w ręce to super start. Ale pamiętaj: <b>to tylko para</b>. Gdyby ktoś trafił trójkę albo dwie pary, asy by przegrały!' },
    { title: 'Full!', hero: '7h 7c', opps: { 1: 'Kh Qd', 2: 'As 3s', 3: '8d 4c' }, board: '7d Ks Kc 3h 9d',
      intro: 'To rozdanie jest dla Ciebie bardzo szczęśliwe. Zobaczysz! 🍀',
      tap: '<b>Dwie siódemki.</b> Para w ręce, średnia, ale para!',
      flop: { sus: '• WAAUU! Na stole jest <b>7 i dwa króle</b>. Masz trzy siódemki (trójka) i do tego parę króli ze stołu. To jest <b>FULL</b>! 🎉<br>• Full = trójka + para naraz.<br>• Uwaga: kto ma króla w ręce, ma <b>trójkę króli</b>. Ale full bije trójkę!', fold: [3] },
      turn: { sus: '• Wyszła trójka. Kto ma 3 w ręce, ma dwie pary (króle i trójki).<br>• Twój full nadal jest bardzo mocny 💪' },
      river: { sus: '• Wyszła dziewiątka. Nic groźnego.<br>• Full przegrałby tylko z karetą albo wyższym fullem, np. gdyby ktoś miał K i 9, albo dwie dziewiątki.' },
      win: '<b>Full</b> (siódemki i króle) bije trójkę króli {1g} i dwie pary {2g}.',
      lesson: 'Zapamiętaj: <b>Full = trójka + para</b>. To bardzo mocny układ, a bije go tylko kareta, poker i poker królewski!' },
    { title: 'Strit na stole', hero: 'Ah 2d', opps: { 1: 'Tc 3d', 2: 'Ks Kh', 3: 'Qc Jd' }, board: '5s 6d 7c 8h 9s',
      intro: 'Dziwne rozdanie: zobaczysz, co się dzieje, gdy <b>cały stół układa się w strita</b>.',
      tap: '<b>As ♥ i 2 ♦.</b> As wysoki, dwójka niska. Takie sobie.',
      flop: { sus: '• Na stole 5, 6, 7, czyli trzy karty po kolei!<br>• Kto ma w ręce 8 i 9 albo 4 i 8, ma już strita.<br>• {2} {2|wygląda na zadowolonego|wygląda na zadowoloną} {2e} Może ma parę?', fold: [3] },
      turn: { sus: '• Teraz na stole 5-6-7-8, <b>cztery po kolei</b>!<br>• Kto ma w ręce <b>4 albo 9</b>, ma już strita.<br>• Ty masz asa i dwójkę, a one tu nie pasują 😕' },
      river: { sus: '• Wyszła <b>9</b>: na stole leży <b>strit 5-6-7-8-9</b>! Ma go każdy, także Ty!<br>• Ale uwaga: kto ma w ręce <b>dziesiątkę</b>, ma strita jeszcze wyżej: 6-7-8-9-10 😱' },
      win: '{1} {1|miał|miała} <b>dziesiątkę</b>, więc {1|ułożył|ułożyła} wyższego strita (6 do 10). Strit ze stołu, który mieli Ty i {2}, jest niższy.',
      lesson: 'Zapamiętaj: gdy na stole leży strit, <b>ma go każdy</b>. Wygrywa ten, kto ma kartę, która przedłuża go w górę!' },
    { title: 'Kareta!', hero: '9s 9h', opps: { 1: '4s 4h', 2: 'Jh Jd', 3: 'Ac 6c' }, board: '9d 4c 9c Js 2h',
      intro: 'Uwaga, to rozdanie jest <b>rzadkie jak biały tygrys</b> 🐯',
      tap: '<b>Dwie dziewiątki.</b> Para w ręce!',
      flop: { sus: '• WAAUU! Na stole są <b>dwie dziewiątki</b>, a Ty masz dwie w ręce. To <b>cztery dziewiątki</b>, czyli <b>KARETA</b>! 🤯<br>• Kareta zdarza się bardzo rzadko. Bije ją tylko poker i poker królewski.<br>• Uwaga: na stole jest para dziewiątek. Kto ma dwie czwórki, ma <b>full</b>!', fold: [3] },
      turn: { sus: '• Wyszedł walet. Kto ma dwa walety, ma teraz full: walety i dziewiątki.<br>• Ale <b>kareta bije full</b>. Możesz spać spokojnie 😴' },
      river: { sus: '• Dwójka nic nie zmienia.<br>• Wszyscy, którzy zostali, chyba mają coś mocnego. Ale Ty masz coś <b>mocniejszego</b> 😎' },
      win: '<b>Kareta</b> bije oba fulle: {2g} (walety i dziewiątki) i {1g} (czwórki i dziewiątki).',
      lesson: 'Zapamiętaj: <b>kareta = 4 karty tej samej wysokości</b>. To jeden z najmocniejszych układów, wyżej jest tylko poker i poker królewski!' },
    { title: 'River ratuje!', hero: '8c 8s', opps: { 1: 'Qh Jh', 2: 'Ac 6d', 3: 'Kd 4s' }, board: 'Ad 3h Tc 5s 8d',
      intro: 'Zobaczysz, że <b>ostatnia karta może wszystko zmienić</b>!',
      tap: '<b>Dwie ósemki.</b> Para w ręce, średnia.',
      flop: { sus: '• Na stole wyszedł <b>as</b>. Kto ma asa w ręce, ma parę asów, czyli <b>wyższą niż Twoje ósemki</b> 😬<br>• Twoje ósemki są teraz niżej niż każda para z asem albo dziesiątką.', fold: [3] },
      turn: { sus: '• Piątka niewiele zmienia.<br>• {2} gra dalej. Pewnie ma asa…<br>• Potrzebujesz cudu: <b>trzeciej ósemki</b>. W talii zostały jeszcze dwie!', fold: [1] },
      river: { sus: '• Wyszła <b>ÓSEMKA</b>!!! Masz trzy ósemki, czyli <b>trójkę</b>! 🎉<br>• Trójka bije parę asów.' },
      win: 'Twoja <b>trójka ósemek</b> bije parę asów {2g}. River Cię uratował!',
      lesson: 'Zapamiętaj: <b>dopóki nie wyjdzie river, nic nie jest pewne</b>. Ani dla Ciebie, ani dla innych 😉' }
  ];
  TPL.forEach(t => SCEN.push(build(t)));

  /* losowanie rozdań */
  function pickScenario() {
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem('dzidzia-guide-seen') || '[]'); } catch (e) { }
    let pool = SCEN.map((_, i) => i).filter(i => !seen.includes(i));
    if (!pool.length) { pool = SCEN.map((_, i) => i).filter(i => i !== seen[seen.length - 1]); seen = []; }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function markSeen(i) {
    try { let seen = JSON.parse(localStorage.getItem('dzidzia-guide-seen') || '[]'); if (!seen.includes(i)) seen.push(i); if (seen.length >= SCEN.length) seen = [i]; localStorage.setItem('dzidzia-guide-seen', JSON.stringify(seen)); } catch (e) { }
  }

  let S = null;
  const sc = () => SCEN[S.sc];
  const st = () => sc().steps[S.i];

  function start(lesson, scIdx) {
    if (scIdx === undefined) scIdx = pickScenario();
    markSeen(scIdx);
    const who = P.shuffle(['Bambek', 'Kleszcz', 'Suzie']);
    S = { lesson, sc: scIdx, i: 0, done: false, ans: null, anim: null, cast: { 1: who[0], 2: who[1], 3: who[2] } };
    render();
  }

  function view() {
    const s = st(), prev = sc().steps[S.i - 1];
    const pending = s.action && !S.done;
    return {
      board: pending && s.action === 'reveal' ? (prev ? prev.board : 0) : s.board,
      mine: pending && s.action === 'tap' ? 'back' : s.mine,
      opps: pending && s.action === 'show' ? 'back' : s.opps,
      banner: pending && s.action === 'reveal' ? '' : s.banner,
      winner: pending ? undefined : s.winner
    };
  }

  function oppHTML(i, v) {
    const s = st(), folded = (s.fold || []).includes(i);
    const hand = cs(sc().opps[i]);
    let cards = '';
    if (v.opps !== 'none') {
      cards = hand.map((c, k) => {
        const face = v.opps === 'face' && !folded;
        const html = face ? P.cardHTML(c) : P.cardHTML(null, { back: true });
        const anim = S.anim === 'deal' ? `deal-in" style="animation-delay:${(k * 4 + i) * 0.12}s`
          : S.anim === 'peek' ? 'peek' : S.anim === 'show' && face ? 'flip-in' : '';
        return `<span class="cw ${anim}">${html}</span>`;
      }).join('');
    } else cards = '<span class="card slot sm-slot"></span><span class="card slot sm-slot"></span>';
    let status = '&nbsp;';
    if (folded) status = 'Pas 🏳️';
    else if (v.opps === 'face') status = `<b>${P.describe(P.best(hand.concat(cs(sc().board))))}</b>`;
    const cls = ['opp', folded ? 'folded' : '', v.winner === i ? 'win' : ''].join(' ');
    return `<div class="${cls}"><div class="ohead"><span class="av">{${i}e}</span><span class="nm">{${i}}</span></div>
      <div class="cards">${cards}</div><div class="last">${status}</div></div>`;
  }

  function render(keep = false) {
    const s = st(), v = view(), n = sc().steps.length;
    const board = cs(sc().board), hero = cs(sc().hero);
    const prevBoard = (sc().steps[S.i - 1] || {}).board || 0;
    const boardHTML = [0, 1, 2, 3, 4].map(k => {
      if (k >= v.board) return '<span class="card slot"></span>';
      const isNew = S.anim === 'board' && k >= prevBoard;
      return `<span class="cw ${isNew ? 'flip-in' : ''}" style="animation-delay:${isNew ? (k - prevBoard) * 0.45 : 0}s">${P.cardHTML(board[k])}</span>`;
    }).join('');
    const mineHTML = v.mine === 'none' ? '<span class="card slot"></span><span class="card slot"></span>'
      : hero.map((c, k) => {
        if (v.mine === 'back') return `<span class="cw tapme ${S.anim === 'deal' ? 'deal-in' : ''}" style="animation-delay:${S.anim === 'deal' ? (k * 4) * 0.12 : 0}s" onclick="Guide.act()">${P.cardHTML(null, { back: true })}</span>`;
        return `<span class="cw ${S.anim === 'flip' ? 'flip-in' : ''}" style="animation-delay:${k * 0.2}s">${P.cardHTML(c)}</span>`;
      }).join('');

    let ctrl = '', dock;
    if (s.action && !S.done) {
      dock = s.action === 'tap' ? '<div class="dock-hint tap">👆 Dotknij swoich kart</div>'
        : `<button class="btn wide" onclick="Guide.act()">${s.label}</button>`;
    } else if (s.q) {
      ctrl = `<div class="gq"><div class="gqp">${s.q.prompt}</div>
        <div class="gopts">${s.q.opts.map((o, k) => {
          const cls = S.ans === null ? '' : k === s.q.a ? ' right' : k === S.ans ? ' wrong' : '';
          return `<button class="opt${cls}" ${S.ans !== null ? 'disabled' : ''} onclick="Guide.answer(${k})">${o}</button>`;
        }).join('')}</div>
        ${S.ans !== null ? `<div class="feedback ${S.ans === s.q.a ? 'ok' : 'bad'}"><div>${S.ans === s.q.a ? s.q.ok : s.q.no}</div></div>` : ''}</div>`;
      dock = S.ans !== null ? `<button class="btn wide" onclick="Guide.next()">Dalej</button>` : '<div class="dock-hint">Wybierz odpowiedź ↑</div>';
    } else if (s.end) {
      dock = `<div class="gend"><button class="btn ghost" onclick="App.quiz(${S.lesson})">Quiz ✏️</button><button class="btn" onclick="Guide.start(${S.lesson})">Następne rozdanie</button></div>`;
    } else dock = `<button class="btn wide" onclick="Guide.next()">${(s.btn || 'Dalej').replace(/\s*→$/, '')}</button>`;
    dock = `<div class="gdock">${dock}</div>`;

    const text = s.action && S.done && s.after ? `${s.after}` : s.text;

    const txt = x => String(x).replace(/[♠♥♦♣](?!\uFE0E)/g, m => m + '\uFE0E');
    App.go(() => {
      document.getElementById('app').innerHTML = txt(T(`
      <div class="table-screen guide">
        <div class="ghead"><button class="backbtn" onclick="App.home()">← Lekcje</button><span class="gstep">krok ${S.i + 1}/${n}</span></div>
        <div class="gtitle">🎬 ${sc().title}</div>
        <div class="opps">${[1, 2, 3].map(i => oppHTML(i, v)).join('')}</div>
        <div class="rail"><div class="felt">
          ${v.banner ? `<div class="banner ${S.anim === 'board' || S.anim === 'show' || S.anim === 'enter' ? 'pop' : ''}">${v.banner}</div>` : ''}
          <div class="board">${boardHTML}</div>
        </div></div>
        <div class="me${v.winner === 0 ? ' win' : ''}"><div class="mycards">${mineHTML}</div>
          <div class="myinfo"><div class="nm">💖 Dzidziunia</div>${v.opps === 'face' ? `<div class="last"><b>${P.describe(P.best(hero.concat(board)))}</b></div>` : ''}</div></div>
        <div class="narr"><div class="ntext">🐾 ${text}</div>${ctrl}</div>
        ${dock}
      </div>`));
    }, 'tablemode', keep);
    S.anim = null;
    App.teach(keep);
  }

  function act() {
    const s = st();
    if (!s.action || S.done) return;
    S.done = true;
    S.anim = s.action === 'tap' ? 'flip' : s.action === 'reveal' ? 'board' : 'show';
    if (s.action === 'tap') Sound.many('flip', 2, 0.2);
    else if (s.action === 'reveal') { const prev = (sc().steps[S.i - 1] || {}).board || 0; Sound.many('flip', s.board - prev, 0.45, 0.1); }
    else Sound.many('flip', 4, 0.12);
    render(true);
    if (s.action === 'show' && s.winner === 0) App.pet(true, true);
  }
  function answer(k) {
    if (S.ans !== null) return;
    S.ans = k;
    const ok = k === st().q.a;
    Sound.play(ok ? 'ok' : 'bad');
    render(true);
    App.pet(ok);
  }
  function next() {
    S.i++; S.done = false; S.ans = null;
    const s = st();
    S.anim = s.anim || (s.banner && !s.action ? 'enter' : null);
    if (S.anim === 'deal') Sound.many('deal', 8, 0.12);
    render(true);
  }

  return { start, act, answer, next, _scen: SCEN };
})();
