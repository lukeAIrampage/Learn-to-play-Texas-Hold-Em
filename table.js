/* Stół: Dzidziunia vs Bambek, Kleszcz i Suzie */
const Table = (function () {
  const P = Poker;
  const BIG_WIN = 600; // od tylu żetonów wygranej w jednym rozdaniu leci legendarny pączek
  const SB = 10, BB = 20, START = 1000;
  const SEATS = [
    { name: 'Dzidziunia', av: '💖', human: true },
    { name: 'Bambek', ins: 'Bambkiem', av: '😼', aggr: 0.2, loose: 0.02, ego: 0.06 },
    { name: 'Kleszcz', ins: 'Kleszczem', av: '🐶', aggr: 0.3, loose: 0.15, ego: 0.16 },
    { name: 'Suzie', ins: 'Suzie', av: '🐩', aggr: 0.55, loose: 0.05, ego: 0.1 }
  ];
  let G = null, root = null, active = false, timer = null, pending = null, walkTimer = null;
  const next = i => (i + 1) % 4;
  const pot = () => G.players.reduce((s, p) => s + p.total, 0);
  const r10 = x => Math.max(10, Math.round(x / 10) * 10);

  function schedule(fn, ms) {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; if (!active) { pending = fn; return; } fn(); }, ms);
  }

  // nagroda/kara tylko przy stole: jeśli ktoś zdążył wyjść, czeka na powrót do stołu
  let prizeLater = null;
  function reward(fn, ms) { setTimeout(() => { if (active) fn(); else prizeLater = fn; }, ms); }

  function init(el) {
    root = el; active = true;
    if (!G) newGame();
    else { render(); if (pending) { const f = pending; pending = null; f(); } }
    clearInterval(walkTimer);
    walkTimer = setInterval(walker, 40000);
    if (prizeLater) { const f = prizeLater; prizeLater = null; setTimeout(() => { if (active) f(); else prizeLater = f; }, 700); }
    setTimeout(walker, 5000);
  }
  function leave() { active = false; clearInterval(walkTimer); }

  function newGame() {
    clearTimeout(timer); pending = null;
    G = {
      players: SEATS.map(s => ({ ...s, chips: START, hand: [], bet: 0, total: 0, folded: false, allIn: false, acted: false, last: '' })),
      dealer: Math.floor(Math.random() * 4), board: [], deck: [], street: 0, currentBet: 0, minRaise: BB,
      toAct: 0, phase: 'betting', msg: '', raises: 0, humanTurn: false, thinking: -1, sheet: false, coach: null
    };
    startHand();
  }

  function put(p, amt) {
    amt = Math.min(amt, p.chips);
    p.chips -= amt; p.bet += amt; p.total += amt;
    if (p.chips === 0) p.allIn = true;
    return amt;
  }

  function startHand() {
    const notes = [];
    G.players.forEach(p => {
      if (p.chips <= 0) {
        p.chips = START; G.refills = (G.refills || 0) + 1;
        notes.push(p.human ? 'Żetony się skończyły — Kleszcz pożyczył Ci 1000! 🐶💸' : `${p.name} przynosi nowe żetony ${p.av}`);
      }
      Object.assign(p, { hand: [], bet: 0, total: 0, folded: false, allIn: false, acted: false, last: '', win: false, desc: '' }); G.result = null;
    });
    G.players.forEach(p => {
      if (!p.human && p.start !== undefined && p.start - p.chips >= 300) p.tilt = 3; else if (p.tilt) p.tilt--;
      p.start = p.chips;
    });
    G.dealer = next(G.dealer);
    G.myFold = null;
    G.deck = P.shuffle(P.newDeck()); G.board = []; G.street = 0; G.reveal = false; G.raises = 0; G.coach = null; G.peeked = false;
    const sb = next(G.dealer), bb = next(sb);
    put(G.players[sb], SB); G.players[sb].last = `Small blind ${SB}`;
    put(G.players[bb], BB); G.players[bb].last = `Big blind ${BB}`;
    G.currentBet = BB; G.minRaise = BB;
    for (let k = 0; k < 2; k++) G.players.forEach(p => p.hand.push(G.deck.pop()));
    G.toAct = next(bb); G.phase = 'betting';
    G.msg = notes.join('<br>') || P.pick(['Nowe rozdanie! Powodzenia, Dzidziunia 🍀', 'Tasujemy… rozdajemy! 🃏', 'Karty w drodze! Bambek już zaciera łapki 😼', 'Kleszcz merda ogonem — nowe rozdanie! 🐶', 'Suzie poprawia fryzurkę 🐩💅']);
    G.humanTurn = false; G.thinking = -1;
    G.anim = { deal: true };
    Sound.many('deal', 8, 0.13);
    render();
    schedule(step, 1300);
  }

  function roundDone() {
    const can = G.players.filter(p => !p.folded && !p.allIn);
    if (can.length === 0) return true;
    if (can.length === 1 && can[0].bet >= G.currentBet) return true;
    return can.every(p => p.acted && p.bet === G.currentBet);
  }

  function step() {
    G.humanTurn = false; G.thinking = -1;
    const alive = G.players.filter(p => !p.folded);
    if (alive.length === 1) { render(); return schedule(() => winUncontested(alive[0]), 600); }
    if (roundDone()) { render(); return schedule(G.street === 3 ? showdown : nextStreet, 1000); }
    const p = G.players[G.toAct];
    if (p.folded || p.allIn) { G.toAct = next(G.toAct); return step(); }
    if (p.human) { G.humanTurn = true; if (G.peeked) coach(); render(); }
    else {
      G.thinking = G.toAct; render();
      const fast = G.players[0].folded ? 350 : 0;
      schedule(() => botAct(p), 750 + Math.random() * 700 - fast);
    }
  }

  function nextStreet() {
    G.players.forEach(p => { p.bet = 0; p.acted = false; if (!p.folded && !p.allIn) p.last = ''; });
    G.currentBet = 0; G.minRaise = BB; G.raises = 0; G.street++;
    G.deck.pop();
    const n = G.street === 1 ? 3 : 1;
    for (let i = 0; i < n; i++) G.board.push(G.deck.pop());
    G.msg = ['', 'Flop! 3 karty wspólne 🃏', 'Turn! Czwarta karta 👀', 'River! Ostatnia karta 🥁'][G.street];
    G.toAct = next(G.dealer);
    G.humanTurn = false; G.thinking = -1;
    G.anim = { board: G.board.length - n, msg: true };
    Sound.many('flip', n, 0.45, 0.05);
    const me = G.players[0];
    if (G.peeked && !me.folded) { coach(); G.anim.meter = true; }
    render();
    schedule(step, 450 * n + 700);
  }

  function doAct(p, type, to) {
    const toCall = G.currentBet - p.bet;
    if (type === 'fold') { p.folded = true; p.last = 'Pas 🏳️'; Sound.play('fold'); if (p.human && toCall > 0) G.myFold = { toCall: Math.min(toCall, p.chips), street: G.street }; }
    else if (type === 'call') {
      if (toCall <= 0) p.last = 'Czekam ✋';
      else { const a = put(p, toCall); Sound.play('chip'); p.last = p.allIn ? `All in ${a}! 🔥` : `Sprawdzam ${a}`; }
    } else if (type === 'raise') {
      to = Math.min(to, p.bet + p.chips);
      if (to <= G.currentBet) return doAct(p, 'call');
      const wasBet = G.currentBet === 0, size = to - G.currentBet;
      if (size >= G.minRaise) G.minRaise = size;
      G.currentBet = to; put(p, to - p.bet); G.raises++; Sound.play('chip');
      G.players.forEach(o => { if (o !== p && !o.folded && !o.allIn) o.acted = false; });
      p.last = p.allIn ? `All in ${to}! 🔥` : wasBet ? `Stawiam ${to}` : `Podbijam do ${to}`;
    }
    p.acted = true;
    G.toAct = next(G.players.indexOf(p));
    step();
  }

  function human(type, to) {
    if (!G.humanTurn) return;
    G.humanTurn = false;
    doAct(G.players[0], type, to);
  }

  function botAct(p) {
    const others = G.players.filter(o => o !== p && !o.folded), opp = others.length;
    const toCall = G.currentBet - p.bet, pt = pot(), fair = 1 / (opp + 1), r = Math.random();
    const raiseTo = () => G.currentBet + Math.max(G.minRaise, r10(pt * 0.6));
    // podbijanie ma sens tylko, gdy ktoś jeszcze może odpowiedzieć (nie przebijamy cudzego all in)
    const canRaise = G.raises < 3 && p.chips > toCall && others.some(o => !o.allIn);
    if (toCall <= 0) {
      const e = P.equity(p.hand, G.board, opp, 220);
      if (canRaise && ((e > fair * 1.7 && r < 0.35 + p.aggr) || r < p.aggr * 0.2)) return doAct(p, 'raise', raiseTo());
      return doAct(p, 'call');
    }
    // duży zakład = sygnał siły: bot myśli o jednym rywalu (tym, kto postawił) i zakłada, że ma on coś lepszego niż losowe karty
    const before = Math.max(BB, pt - toCall), bf = Math.min(1.5, toCall / before);
    const big = toCall > Math.max(3 * BB, before * 0.5);
    const e = P.equity(p.hand, G.board, big ? 1 : opp, 220) - (big ? 0.12 * bf : 0);
    const odds = toCall / (pt + toCall);
    if (canRaise && toCall < p.chips * 0.35 && e > (big ? 0.68 : fair * 1.7) && r < 0.35 + p.aggr) return doAct(p, 'raise', raiseTo());
    if (e + p.loose * (big ? 0.5 : 1) >= odds * (big ? 1 : 0.8)) return doAct(p, 'call');
    // ambicja i nerwy: czasem bot „nie da się wystraszyć” i sprawdza wielki zakład (po dużej stracie częściej)
    if (big && Math.random() < (p.ego || 0) + (p.tilt ? 0.2 : 0)) return doAct(p, 'call');
    if (toCall <= BB && r < 0.25) return doAct(p, 'call');
    return doAct(p, 'fold');
  }

  function coach() {
    const me = G.players[0];
    const opp = G.players.filter(o => !o.human && !o.folded).length;
    const e = P.equity(me.hand, G.board, opp, 400);
    const toCall = G.currentBet - me.bet, pt = pot(), fair = 1 / (opp + 1);
    let made = `Twoje karty: <b>${P.startLabel(me.hand)}</b>`;
    if (G.board.length) {
      const ev = P.best(me.hand.concat(G.board));
      made = `Twój układ: <b>${P.describe(ev)}</b>`;
      if (ev.cat >= 1 && ev.cat === boardCat(G.board)) made += ' <span class="small">(leży na stole — mają to wszyscy 😉)</span>';
      if (G.board.length < 5) {
        const d = drawNote(me.hand.concat(G.board), ev.cat);
        if (d) made += `<div class="draw">${d}</div>`;
      }
    }
    let tip;
    if (e > fair * 1.7) tip = toCall > 0 ? 'Mocna ręka! 💪 Podbij albo przynajmniej sprawdź.' : 'Mocna ręka! 💪 Postaw coś — niech inni płacą.';
    else if (toCall <= 0) tip = 'Nic nie kosztuje, więc kliknij <b>Czekam</b> ✋ (nie pasuj za darmo!).';
    else {
      const odds = toCall / (pt + toCall);
      tip = e * 1.15 >= odds
        ? `Opłaca się <b>sprawdzić</b>: dokładasz ${Math.min(toCall, me.chips)}, a w puli jest ${pt}.`
        : 'Szanse małe, a stawka wysoka — najlepiej <b>spasować</b> 🏳️ i poczekać na lepsze karty.';
    }
    G.coach = { made, e, tip };
  }

  function drawNote(cards, cat) {
    const bySuit = {}; cards.forEach(c => bySuit[c.s] = (bySuit[c.s] || 0) + 1);
    if (cat < 5 && Object.values(bySuit).some(v => v === 4)) return '🤞 Masz 4 karty z tym samym znaczkiem: do koloru brakuje jeszcze 1. To jeszcze nie kolor!';
    const rs = new Set(cards.map(c => c.r)); if (rs.has(14)) rs.add(1);
    if (cat < 4) for (let lo = 1; lo <= 10; lo++) {
      let n = 0; for (let r = lo; r < lo + 5; r++) if (rs.has(r)) n++;
      if (n === 4) return '🤞 Masz 4 z 5 kart do strita: brakuje jeszcze 1. To jeszcze nie strit!';
    }
    return '';
  }

  function boardCat(board) {
    if (board.length >= 5) return P.best(board).cat;
    const cnt = {}; board.forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1);
    const v = Object.values(cnt).sort((x, y) => y - x);
    return v[0] >= 3 ? 3 : v[0] === 2 && v[1] === 2 ? 2 : v[0] === 2 ? 1 : 0;
  }

  // dobry pas: dokładamy resztę stołu z talii i sprawdzamy, czy Dzidzia by przegrała
  function foldCheck(winners) {
    const f = G.myFold, me = G.players[0];
    if (!f || !winners.length || winners.some(w => w.human)) return null;
    if (f.street === 0 && f.toCall < 2 * BB) return null; // zwykły pas śmieci przed flopem to nie wyczyn
    const deck = G.deck.slice(), board = G.board.slice();
    while (board.length < 5) { if (board.length === 0 || board.length >= 3) deck.pop(); const n = board.length === 0 ? 3 : 1; for (let i = 0; i < n; i++) board.push(deck.pop()); }
    const mine = P.best(me.hand.concat(board)).score;
    const best = winners.map(w => ({ w, s: P.best(w.hand.concat(board)).score })).sort((x, y) => y.s - x.s)[0];
    return best.s > mine ? { saved: f.toCall, who: `${best.w.ins || best.w.name} ${best.w.av}` } : null;
  }

  function winUncontested(w) {
    // nieopłacona nadwyżka własnego zakładu (np. all in na kogoś z mniejszym stackiem) to zwrot, nie wygrana
    const total = pot(), excess = Math.max(0, w.total - Math.max(0, ...G.players.filter(o => o !== w).map(o => o.total)));
    const amt = total - excess; w.chips += total; w.win = true; resetPot();
    G.phase = 'over';
    Sound.play(w.human ? 'cash' : 'chip');
    if (w.human) { G.msg = `<div class="res win">🎉 Wygrywasz! +${amt}</div><div class="res-sub">Wszyscy spasowali</div>`; G.result = 'win'; App.pet(true, true); setTimeout(() => { if (active) confetti(); }, 200); reward(() => amt >= BIG_WIN ? Prize.legendary(`Wielka wygrana: +${amt}!`) : Prize.win(), 1400); }
    else {
      const gf = foldCheck([w]);
      G.msg = `<div class="res lose">${w.name} ${w.av} wygrywa</div><div class="res-sub">Reszta spasowała · pula ${amt}${gf ? `<br><b>Dobry pas!</b> Przegrałabyś z ${gf.who} 👏` : ''}</div>`; G.result = 'lose';
      if (G.players[0].chips <= 0) reward(() => Prize.penalty(), 1400); else if (gf) reward(() => Prize.goodFold(gf.saved, gf.who), 1400);
    }
    render();
  }

  function showdown() {
    G.reveal = true;
    const alive = G.players.filter(p => !p.folded);
    alive.forEach(p => { p.ev = P.best(p.hand.concat(G.board)); p.desc = P.describe(p.ev); });
    const rem = G.players.map(p => ({ p, amt: p.total })), pots = [];
    while (rem.some(x => x.amt > 0)) {
      const live = rem.filter(x => x.amt > 0 && !x.p.folded);
      if (!live.length) { const left = rem.reduce((s, x) => s + x.amt, 0); rem.forEach(x => x.amt = 0); if (pots.length) pots[pots.length - 1].amount += left; break; }
      const m = Math.min(...live.map(x => x.amt));
      let amount = 0;
      rem.forEach(x => { const t = Math.min(x.amt, m); amount += t; x.amt -= t; });
      pots.push({ amount, elig: live.map(x => x.p) });
    }
    const lines = []; let humanWon = 0; const winners = new Set();
    pots.forEach(pt => {
      // pula z jednym uprawnionym to tylko zwrot nadwyżki — nikt jej nie „wygrywa”
      if (pt.elig.length < 2) { pt.elig[0].chips += pt.amount; return; }
      const top = Math.max(...pt.elig.map(p => p.ev.score));
      const ws = pt.elig.filter(p => p.ev.score === top);
      const share = Math.floor(pt.amount / ws.length); let extra = pt.amount - share * ws.length;
      ws.forEach(w => { const g = share + (extra-- > 0 ? 1 : 0); w.chips += g; w.win = true; winners.add(w); if (w.human) humanWon += g; });
      if (ws.length > 1) lines.push(`Remis! Podział ${pt.amount}: ${ws.map(w => w.human ? 'Ty' : w.name).join(' i ')} (${ws[0].desc})`);
      else if (ws[0].human) lines.push(`${ws[0].desc} · pula ${pt.amount}`);
      else lines.push(`${ws[0].name} ${ws[0].av}: ${ws[0].desc} · pula ${pt.amount}`);
    });
    resetPot();
    G.phase = 'over';
    const me = G.players[0];
    G.anim = { reveal: true };
    Sound.many('flip', 4, 0.12);
    if (humanWon > 0) Sound.play('cash', 0.6); else Sound.play('chip', 0.5);
    const others = [...winners].filter(w => !w.human).map(w => `${w.name} ${w.av}`);
    if (humanWon > 0) {
      const title = others.length ? `Remis! Dzielisz pulę (+${humanWon})` : `Wygrywasz! +${humanWon}`;
      G.msg = `<div class="res win">🎉 ${title}</div><div class="res-sub">${lines.join('<br>')}</div>`; G.result = 'win';
      App.pet(true, true); setTimeout(() => { if (active) confetti(); }, 700);
      // legendarny pączek: wielka wygrana albo all in, po którym odpadło co najmniej dwóch rywali
      const busted = G.players.filter(p => !p.human && !p.folded && p.chips <= 0).length;
      const legend = busted >= 2 ? `Ograłaś all in ${busted} rywali naraz!` : humanWon >= BIG_WIN ? `Wielka wygrana: +${humanWon}!` : '';
      reward(() => legend ? Prize.legendary(legend) : Prize.win(), 1700);
    } else {
      G.msg = `<div class="res lose">${others.join(' i ')} ${others.length > 1 ? 'wygrywają' : 'wygrywa'}</div><div class="res-sub">${lines.join('<br>')}${me.folded ? '' : `<br>Twój układ: ${me.desc}.${[...winners].some(w => w.desc === me.desc) ? ' Ten sam układ, ale rywal miał wyższą dodatkową kartę (kicker).' : ''} Następnym razem, Dzidziunia! 💪`}</div>`;
      G.result = 'lose';
      if (!me.folded) App.pet(false, true);
      const gf = me.folded ? foldCheck([...winners]) : null;
      if (gf) G.msg = G.msg.replace('</div><div class="res-sub">', `</div><div class="res-sub"><b>Dobry pas!</b> Przegrałabyś z ${gf.who} 👏<br>`);
      if (me.chips <= 0) reward(() => Prize.penalty(), 1700); else if (gf) reward(() => Prize.goodFold(gf.saved, gf.who), 1700);
    }
    render();
  }

  function resetPot() { G.players.forEach(p => { p.total = 0; p.bet = 0; }); }

  /* ---------- widok ---------- */
  function oppHTML(i) {
    const p = G.players[i];
    const face = G.reveal && !p.folded;
    const cards = p.hand.map((c, k) => wrapAnim(face ? P.cardHTML(c) : P.cardHTML(null, { back: true }), i, k, face)).join('');
    const cls = ['opp', G.thinking === i ? 'turn' : '', p.folded ? 'folded' : '', p.win ? 'win' : '', G.phase === 'over' && !p.win && !p.folded ? 'lost' : ''].join(' ');
    return `<div class="${cls}">
      ${p.win ? '<span class="wtag">👑 Wygrywa</span>' : ''}<div class="ohead"><span class="av">${p.av}</span><span class="nm">${p.name}</span>${G.thinking === i ? '<span class="think">💭</span>' : ''}</div>
      <div class="cards">${cards}${roleChip(i)}</div>
      <div class="ch"><i class="coin"></i> ${p.chips}</div>
      <div class="last">${G.reveal && !p.folded && p.desc ? `<b>${p.desc}</b>` : (p.last || '&nbsp;')}</div>
    </div>`;
  }

  function meHTML() {
    const p = G.players[0];
    const cls = ['me', G.humanTurn ? 'turn' : '', p.folded ? 'folded' : '', p.win ? 'win' : '', G.phase === 'over' && !p.win && !p.folded ? 'lost' : ''].join(' ');
    return `<div class="${cls}">
      <div class="mycards">${p.hand.map((c, k) => G.peeked || p.folded
        ? `<span class="cw ${G.anim && G.anim.peek ? 'flip-in' : ''}" style="animation-delay:${k * 0.18}s">${P.cardHTML(c)}</span>`
        : `<span class="cw tapme ${G.anim && G.anim.deal ? 'deal-in' : ''}" style="animation-delay:${dealDelay(0, k)}s" onclick="Table.peek()">${P.cardHTML(null, { back: true })}</span>`).join('')}${roleChip(0)}</div>
      <div class="myinfo">
        <div class="nm">💖 Dzidziunia${p.win ? ' <span class="wtag in">👑 Wygrywasz</span>' : ''}</div>
        <div class="ch"><i class="coin"></i> ${p.chips}</div>
        <div class="last">${G.reveal && !p.folded && p.desc ? `<b>${p.desc}</b>` : (p.last || '&nbsp;')}</div>
        <div class="tools"><button class="ico" onclick="Table.reset()" title="Nowa gra">🔄</button></div>
      </div>
    </div>`;
  }

  function controlsHTML() {
    const me = G.players[0];
    if (G.phase === 'over') return `<button class="btn wide" onclick="Table.deal()">Następne rozdanie ▶</button>`;
    if (!G.humanTurn) {
      if (me.folded) return `<div class="waiting wide">Spasowałaś — patrzymy, kto wygra 👀</div>`;
      const p = G.thinking >= 0 ? G.players[G.thinking] : null;
      return `<div class="waiting wide">${p ? `${p.av} ${p.name} myśli… 🤔` : 'Chwileczkę… 🃏'}</div>`;
    }
    if (!G.peeked) return `<div class="waiting wide peeknote">👆 Najpierw dotknij swoich kart, żeby je zobaczyć!</div>`;
    const toCall = G.currentBet - me.bet, maxTo = me.bet + me.chips;
    let b = `<button class="btn gray" onclick="Table.human('fold')">Pas<small>🏳️</small></button>`;
    b += toCall <= 0
      ? `<button class="btn" onclick="Table.human('call')">Czekam<small>✋</small></button>`
      : `<button class="btn" onclick="Table.human('call')">Sprawdzam<small>${Math.min(toCall, me.chips)}${toCall >= me.chips ? ' · all in' : ''}</small></button>`;
    if (me.chips > toCall) {
      const minTo = G.currentBet + Math.max(G.minRaise, BB);
      [minTo].filter(t => t < maxTo).forEach(t => {
        b += `<button class="btn ghost" onclick="Table.human('raise',${t})">${G.currentBet === 0 ? 'Stawiam' : 'Podbijam'}<small>${G.currentBet === 0 ? '' : 'do '}${t}</small></button>`;
      });
      b += `<button class="btn fire" onclick="Table.human('raise',${maxTo})">All in<small>🔥 ${maxTo}</small></button>`;
    }
    return b;
  }

  function coachHTML() {
    const me = G.players[0];
    if (!G.peeked && !me.folded && G.phase !== 'over') return `<div class="coach muted"><div class="crow"><span>🐾 Podejrzyj swoje karty, a powiem Ci, ile masz szans!</span></div></div>`;
    if (G.coach && !me.folded && G.phase !== 'over') {
      const pc = Math.round(G.coach.e * 100);
      const grow = G.anim && G.anim.meter ? ' grow' : '';
      return `<div class="coach"><div class="crow"><span>🐾 ${G.coach.made}</span><span class="pc${grow}">${pc}%</span></div>
        <div class="meter"><span class="${grow}" style="width:${pc}%"></span></div>
        <div class="tip">${G.humanTurn ? G.coach.tip : 'Czekamy na ruch innych… 🤔'}</div></div>`;
    }
    return `<div class="coach muted"><div class="crow"><span>🐾 Trener podpowie, gdy będzie Twój ruch.</span></div></div>`;
  }

  function sheetHTML() {
    if (!G.sheet) return '';
    const rows = P.HAND_INFO.map((h, i) => ({ h, i })).reverse().map(({ h, i }) =>
      `<div class="srow"><div><b>${10 - i}. ${P.HAND_NAMES[i]}</b> <span class="small">${h.desc}</span></div>${P.handHTML(P.parse(h.ex), { sm: true })}</div>`).join('');
    return `<div class="modal" onclick="Table.sheet()"><div class="panel sheet" onclick="event.stopPropagation()">
      <h2>📝 Ściągawka</h2><p class="small">Od najsilniejszego do najsłabszego</p>${rows}
      <button class="btn" onclick="Table.sheet()">Zamknij</button></div></div>`;
  }

  function render() {
    if (!active || !root) return;
    // po rozdaniu: na stole tylko krótki baner, szczegóły (kto czym wygrał, dobry pas) w ramce trenera — stół się nie rozpycha
    let msg = G.msg || '', sub = '';
    if (G.phase === 'over') { const m = msg.match(/<div class="res-sub">([\s\S]*)<\/div>\s*$/); if (m) { sub = m[1]; msg = msg.slice(0, m.index); } }
    root.innerHTML = `
    <div class="table-screen">
      <div class="opps">${[1, 2, 3].map(oppHTML).join('')}</div>
      <div class="rail"><div class="felt">
        <div class="board">${[0, 1, 2, 3, 4].map(i => {
          if (!G.board[i]) return '<span class="card slot"></span>';
          const isNew = G.anim && G.anim.board !== undefined && i >= G.anim.board;
          return `<span class="cw ${isNew ? 'flip-in' : ''}" style="animation-delay:${isNew ? (i - G.anim.board) * 0.45 : 0}s">${P.cardHTML(G.board[i])}</span>`;
        }).join('')}</div>
        <div class="pot">Pula: <b>${pot()}</b> <i class="coin"></i></div>
        <div class="msg${G.anim && G.anim.msg ? ' pop' : ''}${G.phase === 'over' && G.result ? ' res-' + G.result : ''}">${msg}</div>
      </div></div>
      ${meHTML()}
      <div class="controls">${controlsHTML()}</div>
      ${sub ? `<div class="coach result"><div class="tip">${sub}</div></div>` : coachHTML()}
    </div>${sheetHTML()}`;
    G.anim = null;
  }

  function roleChip(seat) {
    const sb = next(G.dealer), bb = next(sb);
    const n = seat === G.dealer ? 'd' : seat === sb ? 'sb' : seat === bb ? 'bb' : '';
    return n ? icon('chip-' + n, 'rolechip') : '';
  }
  function dealDelay(seat, k) {
    const order = (seat - G.dealer - 1 + 8) % 4;
    return ((k * 4 + order) * 0.13).toFixed(2);
  }
  function wrapAnim(html, seat, k, face) {
    const a = G.anim || {};
    if (a.deal) return `<span class="cw deal-in" style="animation-delay:${dealDelay(seat, k)}s">${html}</span>`;
    if (a.reveal && face) return `<span class="cw flip-in" style="animation-delay:${k * 0.15}s">${html}</span>`;
    return `<span class="cw">${html}</span>`;
  }
  function peek() {
    if (G.peeked) return;
    G.peeked = true;
    Sound.many('flip', 2, 0.18);
    coach();
    G.anim = { peek: true, meter: true };
    render();
  }
  function confetti() {
    for (let k = 0; k < 28; k++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.textContent = P.pick(['💖', '✨', '💰', '🎉', '💕', '⭐']);
      c.style.left = Math.random() * 100 + 'vw';
      c.style.animationDelay = (Math.random() * 0.6) + 's';
      c.style.fontSize = (1 + Math.random() * 1.2) + 'rem';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3200);
    }
  }

  function walker() {
    if (!active) return;
    const w = document.createElement('div');
    w.className = 'walker';
    w.textContent = P.pick(['🐈', '🐕', '🐈‍⬛', '🐩', '🐕‍🦺']);
    document.body.appendChild(w);
    setTimeout(() => w.remove(), 10000);
  }

  return {
    init, leave, human, peek,
    deal: () => { if (G.phase === 'over') startHand(); },
    reset: () => { if (confirm('Zacząć nową grę od 1000 żetonów?')) newGame(); },
    sheet: () => { G.sheet = !G.sheet; render(); },
    _state: () => G
  };
})();
