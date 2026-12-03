/* Lekcja „Rozdanie” jako interaktywna historyjka krok po kroku */
const Guide = (function () {
  const P = Poker;
  const cs = s => P.parse(s);

  const NAMES = { 1: ['Bambek', '😼'], 2: ['Kleszcz', '🐶'], 3: ['Suzie', '🐩'] };

  const SCEN = [
    {
      hero: 'Ah Kh', opps: { 1: '7s 7d', 2: 'Jc 9c', 3: 'Qd 4s' }, board: 'Ks 7c 2h Jd Ac',
      steps: [
        { board: 0, mine: 'none', opps: 'none', text: 'Zagrajmy razem <b>jedno rozdanie</b>, krok po kroku! 🃏<br>Na razie bez żetonów i zakładów: patrzymy tylko na karty i myślimy jak detektyw 🕵️‍♀️', btn: 'Rozdaj karty! 🎴' },
        { board: 0, mine: 'face', opps: 'back', anim: 'deal', action: 'tap',
          text: 'Zobacz, Dzidzia: dostałaś <b>dwie karty</b>. Leżą zakryte, bo są <b>tylko dla Ciebie</b>.<br><b>Dotknij ich</b>, żeby sprawdzić, co masz! 👆',
          after: '<b>As ♥ i król ♥!</b> Super początek 🔥 Dwie najwyższe karty w talii.' },
        { board: 0, mine: 'face', opps: 'back', anim: 'peek',
          text: 'Bambek, Kleszcz i Suzie też podejrzeli swoje karty 👀<br>Ty nie widzisz ich kart, a oni nie widzą Twoich. <b>Nikt nie wie, co mają inni</b> 🤫<br>I właśnie o to chodzi w pokerze!' },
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
          text: '<b>Ale uwaga, Dzidzia!</b> W talii są <b>4 króle</b> 👑👑👑👑<br>Jeden masz Ty, jeden leży na stole… a dwa są gdzieś jeszcze! <b>Może Kleszcz też ma króla?</b> Wtedy on też ma parę króli i Twoja para nie jest już taka wyjątkowa.<br>A gdyby miał <b>króla i dwójkę</b>? Wtedy ma <b>dwie pary</b>: króle i dwójki! 😱',
          q: { prompt: 'Gdyby Kleszcz miał K♣ i 2♦, kto by teraz wygrywał?', opts: ['Kleszcz: dwie pary (K i 2)', 'Ja, bo mam asa'], a: 0,
            ok: 'Dokładnie! <b>Dwie pary biją jedną parę</b>, nawet jeśli Ty masz asa. Dlatego nigdy nie jesteś pewna, dopóki nie zobaczysz kart 😉',
            no: 'Niestety nie! Kleszcz miałby <b>dwie pary</b> (K-K i 2-2), a Ty tylko <b>jedną</b> (K-K). Dwie pary biją jedną, nawet z asem. As pomaga dopiero, gdy obie osoby mają tę samą parę.' } },
        { board: 3, mine: 'face', opps: 'back', fold: [3],
          text: '<b>Suzie rezygnuje</b> 🐩 Mówi się, że <b>pasuje</b>: odkłada karty i nie gra dalej w tym rozdaniu.<br>Bambek i Kleszcz zostają.<br>💡 <b>Zapamiętaj:</b> kto zostaje w grze, zwykle ma coś, co mu się podoba!' },
        { board: 4, mine: 'face', opps: 'back', fold: [3], banner: 'TURN!', action: 'reveal', label: 'Pokaż turn! 🥁',
          text: 'Teraz <b>TURN</b>: wychodzi <b>czwarta</b> karta wspólna. Tylko jedna.',
          after: 'Wyszedł <b>walet ♦</b>.',
          q: { prompt: 'Co masz teraz, Dzidzia?', opts: ['Nadal parę króli', 'Dwie pary', 'Strit'], a: 0,
            ok: 'Tak! Walet nie pasuje do Twoich kart, więc nadal masz <b>parę króli</b>.',
            no: 'Walet nie pasuje do Twojego asa ani króla, więc nadal masz <b>parę króli</b>. A strit to dopiero <b>5</b> kart po kolei 😉' } },
        { board: 4, mine: 'face', opps: 'back', fold: [3], banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Detektywistyka:</b><br>• Kto ma <b>waleta</b>, ma teraz parę waletów. Ale Twoja para króli jest wyższa 👑<br>• Na stole są <b>K i J</b>. Kto ma w ręce <b>Q i 10</b>, ma 4 karty po kolei i czeka na jeszcze jedną do strita.<br>• Bambek i Kleszcz dalej grają… 🤔' },
        { board: 5, mine: 'face', opps: 'back', fold: [3], banner: 'RIVER!', action: 'reveal', label: 'Pokaż river! 🥁',
          text: 'I na koniec <b>RIVER</b>: <b>piąta, ostatnia</b> karta wspólna. Więcej kart już nie będzie!',
          after: 'Wyszedł <b>as ♣</b>!',
          q: { prompt: 'Co masz teraz?', opts: ['Dwie pary: asy i króle', 'Parę asów', 'Strit'], a: 0,
            ok: 'Brrrawo! A♥ + A♣ i K♥ + K♠ = <b>dwie pary</b>! 🎉',
            no: 'Twój as ♥ i as ♣ ze stołu to para asów. A do tego wciąż para króli. Razem: <b>dwie pary</b>!' } },
        { board: 5, mine: 'face', opps: 'back', fold: [3], banner: '🕵️‍♀️ Śledztwo',
          text: '<b>Ostatnie podejrzenia.</b> Twoje dwie pary są mocne, ale:<br>• Na stole leżą <b>A, K i J</b>. Kto ma <b>Q i 10</b>, ma strita!<br>• Kto ma w ręce <b>parę</b> pasującą do karty ze stołu, np. 7 i 7, ma trójkę.<br>Bambek grał od początku do końca… Hmm 🤔' },
        { board: 5, mine: 'face', opps: 'face', fold: [3], banner: 'POKAZUJEMY!', action: 'show', label: 'Pokażcie karty! 🃏', winner: 1,
          text: 'Koniec kart, więc wszyscy, którzy zostali, <b>pokazują karty</b>.',
          after: 'Kleszcz: <b>J♣ 9♣</b>, czyli para waletów. Bambek: <b>7♠ 7♦</b>… trójka siódemek! 😼',
          q: { prompt: 'Kto wygrywa?', opts: ['Bambek: trójka 7', 'Ty: dwie pary', 'Kleszcz: para J'], a: 0,
            ok: 'Tak! <b>Trójka bije dwie pary.</b> Bambek miał trójkę już od flopu, a Ty o tym nie wiedziałaś. Dlatego zawsze warto się zastanawiać, co mogą mieć inni 🕵️‍♀️',
            no: 'Zajrzyj do ściągawki: <b>trójka jest wyżej niż dwie pary</b>. Bambek miał trójkę siódemek już od flopu!' } },
        { board: 5, mine: 'face', opps: 'face', fold: [3], winner: 1, end: true,
          text: '<b>Tak wygląda każde rozdanie:</b><br>1️⃣ 2 karty dla Ciebie (zakryte)<br>2️⃣ FLOP: 3 karty wspólne<br>3️⃣ TURN: 1 karta wspólna<br>4️⃣ RIVER: 1 karta wspólna<br>5️⃣ Kto został, pokazuje karty. Wygrywa najlepszy układ z 5 kart!<br>Tym razem wygrał Bambek, ale w następnym rozdaniu Twoja kolej 😉' }
      ]
    },
    {
      hero: '9h 8h', opps: { 1: 'Qc Jc', 2: 'As Td', 3: '6d 6s' }, board: 'Ah 5h Kc 2d 3h',
      steps: [
        { board: 0, mine: 'none', opps: 'none', text: 'Drugie rozdanie! Tym razem pokaż, czego się nauczyłaś 💪', btn: 'Rozdaj karty! 🎴' },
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
          text: '<b>Detektywistyka:</b><br>• Na stole jest <b>as i król</b>. Kto ma asa albo króla w ręce, ma już parę. Ty na razie nie masz nic.<br>• Kleszcz merda ogonem jak szalony 🐶 Może ma asa?<br>• Ty czekasz na jeszcze jedno ♥. Zostały 2 karty: turn i river.' },
        { board: 4, mine: 'face', opps: 'back', banner: 'TURN!', action: 'reveal', label: 'Pokaż turn! 🥁',
          text: '<b>TURN</b>: czwarta karta wspólna.',
          after: 'Wyszła <b>2♦</b>.',
          q: { prompt: 'Masz już kolor?', opts: ['Nie, nadal 4 serduszka', 'Tak!'], a: 0,
            ok: 'Dokładnie: 2♦ to karo, nie kier. Nadal 4 ♥, czekamy dalej 🤞',
            no: 'Oj Dzidziunia! 2♦ to <b>karo</b>, nie kier. Też czerwona, ale inny znaczek! Nadal masz 4 ♥.' } },
        { board: 4, mine: 'face', opps: 'back', fold: [3],
          text: 'Suzie <b>pasuje</b> 🐩 i odkłada karty. Nie dowiemy się, co miała!<br>Zostajecie we trójkę: Ty, Bambek i Kleszcz.' },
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
          after: 'Kleszcz: <b>A♠ 10♦</b>, para asów. Bambek: <b>Q♣ J♣</b>, nic.',
          q: { prompt: 'Kto wygrywa?', opts: ['Ty, z kolorem!', 'Kleszcz: para asów', 'Bambek'], a: 0,
            ok: 'SUPER DZIDZIA! Wygrywasz z <b>kolorem</b>! 🏆 Kleszcz był pewny swojej pary asów, ale kolor jest dużo silniejszy.',
            no: 'A jednak Ty! <b>Kolor</b> bije parę asów. Wygrywasz! 🏆' } },
        { board: 5, mine: 'face', opps: 'face', fold: [3], winner: 0, end: true,
          text: 'Brrrawo! 🎉 Widzisz? Nawet 9 i 8 mogą wygrać, jeśli <b>karty wspólne</b> dobrze się ułożą.<br>Ale pamiętaj: 4 serduszka to jeszcze nie kolor. Trzeba było poczekać na piąte! ♥' }
      ]
    }
  ];

  let S = null;
  const sc = () => SCEN[S.sc];
  const st = () => sc().steps[S.i];

  function start(lesson, scIdx = 0) {
    S = { lesson, sc: scIdx, i: 0, done: false, ans: null, anim: null };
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
    return `<div class="${cls}"><div class="ohead"><span class="av">${NAMES[i][1]}</span><span class="nm">${NAMES[i][0]}</span></div>
      <div class="cards">${cards}</div><div class="last">${status}</div></div>`;
  }

  function render() {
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

    let ctrl = '';
    if (s.action && !S.done) {
      ctrl = s.action === 'tap' ? '<div class="tapnote">👆 Dotknij swoich kart</div>'
        : `<button class="btn wide" onclick="Guide.act()">${s.label}</button>`;
    } else if (s.q) {
      ctrl = `<div class="gq"><div class="gqp">${s.q.prompt}</div>
        <div class="gopts">${s.q.opts.map((o, k) => {
          const cls = S.ans === null ? '' : k === s.q.a ? ' right' : k === S.ans ? ' wrong' : '';
          return `<button class="opt${cls}" ${S.ans !== null ? 'disabled' : ''} onclick="Guide.answer(${k})">${o}</button>`;
        }).join('')}</div>
        ${S.ans !== null ? `<div class="feedback ${S.ans === s.q.a ? 'ok' : 'bad'}"><div>${S.ans === s.q.a ? s.q.ok : s.q.no}</div></div>` : ''}</div>`;
      if (S.ans !== null) ctrl += `<button class="btn wide" onclick="Guide.next()">Dalej →</button>`;
    } else if (s.end) {
      ctrl = S.sc < SCEN.length - 1
        ? `<div class="gend"><button class="btn" onclick="Guide.start(${S.lesson}, ${S.sc + 1})">Następne rozdanie ▶</button><button class="btn ghost" onclick="App.quiz(${S.lesson})">Quiz ✏️</button></div>`
        : `<div class="gend"><button class="btn" onclick="App.quiz(${S.lesson})">Sprawdźmy się! ✏️</button><button class="btn ghost" onclick="Guide.start(${S.lesson}, 0)">↺ Od początku</button></div>`;
    } else ctrl = `<button class="btn wide" onclick="Guide.next()">${s.btn || 'Dalej →'}</button>`;

    const text = s.action && S.done && s.after ? `${s.after}` : s.text;

    const txt = x => String(x).replace(/[♠♥♦♣](?!\uFE0E)/g, m => m + '\uFE0E');
    App.go(() => {
      document.getElementById('app').innerHTML = txt(`
      <div class="table-screen guide">
        <div class="ghead"><button class="link" onclick="App.home()">← Lekcje</button>
          <span>Rozdanie ${S.sc + 1}/${SCEN.length} · krok ${S.i + 1}/${n}</span></div>
        <div class="opps">${[1, 2, 3].map(i => oppHTML(i, v)).join('')}</div>
        <div class="rail"><div class="felt">
          ${v.banner ? `<div class="banner ${S.anim === 'board' || S.anim === 'show' || S.anim === 'enter' ? 'pop' : ''}">${v.banner}</div>` : ''}
          <div class="board">${boardHTML}</div>
        </div></div>
        <div class="me${v.winner === 0 ? ' win' : ''}"><div class="mycards">${mineHTML}</div>
          <div class="myinfo"><div class="nm">💖 Dzidziunia</div>${v.opps === 'face' ? `<div class="last"><b>${P.describe(P.best(hero.concat(board)))}</b></div>` : ''}</div></div>
        <div class="narr"><div class="ntext">🐾 ${text}</div>${ctrl}</div>
      </div>`);
    }, 'tablemode');
    S.anim = null;
  }

  function act() {
    const s = st();
    if (!s.action || S.done) return;
    S.done = true;
    S.anim = s.action === 'tap' ? 'flip' : s.action === 'reveal' ? 'board' : 'show';
    render();
    if (s.action === 'show' && s.winner === 0) App.pet(true, true);
  }
  function answer(k) {
    if (S.ans !== null) return;
    S.ans = k;
    const ok = k === st().q.a;
    render();
    App.pet(ok);
  }
  function next() {
    S.i++; S.done = false; S.ans = null;
    const s = st();
    S.anim = s.anim || (s.banner && !s.action ? 'enter' : null);
    render();
  }

  return { start, act, answer, next };
})();
