/* Stół: Dzidziunia vs Mruczek, Burek i Pani Puszek */
const Table = (function () {
  const P = Poker;
  const SB = 10, BB = 20, START = 1000;
  const SEATS = [
    { name: 'Dzidziunia', av: '💖', human: true },
    { name: 'Mruczek', av: '😼', aggr: 0.2, loose: 0.02 },
    { name: 'Burek', av: '🐶', aggr: 0.55, loose: 0.06 },
    { name: 'Pani Puszek', av: '🐩', aggr: 0.35, loose: 0.12 }
  ];
  let G = null, root = null, active = false, timer = null, pending = null, walkTimer = null;
  const next = i => (i + 1) % 4;
  const pot = () => G.players.reduce((s, p) => s + p.total, 0);
  const r10 = x => Math.max(10, Math.round(x / 10) * 10);

  function schedule(fn, ms) {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; if (!active) { pending = fn; return; } fn(); }, ms);
  }

  function init(el) {
    root = el; active = true;
    if (!G) newGame();
    else { render(); if (pending) { const f = pending; pending = null; f(); } }
    clearInterval(walkTimer);
    walkTimer = setInterval(walker, 40000);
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
        notes.push(p.human ? 'Żetony się skończyły — Burek pożyczył Ci 1000! 🐶💸' : `${p.name} przynosi nowe żetony ${p.av}`);
      }
      Object.assign(p, { hand: [], bet: 0, total: 0, folded: false, allIn: false, acted: false, last: '', win: false, desc: '' });
    });
    G.dealer = next(G.dealer);
    G.deck = P.shuffle(P.newDeck()); G.board = []; G.street = 0; G.reveal = false; G.raises = 0; G.coach = null;
    const sb = next(G.dealer), bb = next(sb);
    put(G.players[sb], SB); G.players[sb].last = `Mała ciemna ${SB}`;
    put(G.players[bb], BB); G.players[bb].last = `Duża ciemna ${BB}`;
    G.currentBet = BB; G.minRaise = BB;
    for (let k = 0; k < 2; k++) G.players.forEach(p => p.hand.push(G.deck.pop()));
    G.toAct = next(bb); G.phase = 'betting';
    G.msg = notes.join('<br>') || P.pick(['Nowe rozdanie! Powodzenia, Dzidziunia 🍀', 'Tasujemy… rozdajemy! 🃏', 'Karty w drodze! Mruczek już zaciera łapki 😼', 'Burek merda ogonem — nowe rozdanie! 🐶']);
    step();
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
    if (p.human) { G.humanTurn = true; coach(); render(); }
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
    step();
  }

  function doAct(p, type, to) {
    const toCall = G.currentBet - p.bet;
    if (type === 'fold') { p.folded = true; p.last = 'Pas 🏳️'; }
    else if (type === 'call') {
      if (toCall <= 0) p.last = 'Czekam ✋';
      else { const a = put(p, toCall); p.last = p.allIn ? `Va banque ${a}! 🔥` : `Sprawdzam ${a}`; }
    } else if (type === 'raise') {
      to = Math.min(to, p.bet + p.chips);
      if (to <= G.currentBet) return doAct(p, 'call');
      const wasBet = G.currentBet === 0, size = to - G.currentBet;
      if (size >= G.minRaise) G.minRaise = size;
      G.currentBet = to; put(p, to - p.bet); G.raises++;
      G.players.forEach(o => { if (o !== p && !o.folded && !o.allIn) o.acted = false; });
      p.last = p.allIn ? `Va banque ${to}! 🔥` : wasBet ? `Stawiam ${to}` : `Podbijam do ${to}`;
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
    const opp = G.players.filter(o => o !== p && !o.folded).length;
    const e = P.equity(p.hand, G.board, opp, 220);
    const toCall = G.currentBet - p.bet, pt = pot(), fair = 1 / (opp + 1), r = Math.random();
    const raiseTo = () => G.currentBet + Math.max(G.minRaise, r10(pt * 0.6));
    const canRaise = G.raises < 3 && p.chips > toCall;
    if (canRaise && e > fair * 1.7 && r < 0.35 + p.aggr) return doAct(p, 'raise', raiseTo());
    if (toCall <= 0) {
      if (canRaise && r < p.aggr * 0.2) return doAct(p, 'raise', raiseTo());
      return doAct(p, 'call');
    }
    const odds = toCall / (pt + toCall);
    if (e * 1.25 + p.loose >= odds) return doAct(p, 'call');
    if (toCall <= BB && Math.random() < 0.25) return doAct(p, 'call');
    return doAct(p, 'fold');
  }

  function coach() {
    const me = G.players[0];
    const opp = G.players.filter(o => !o.human && !o.folded).length;
    const e = P.equity(me.hand, G.board, opp, 400);
    const toCall = G.currentBet - me.bet, pt = pot(), fair = 1 / (opp + 1);
    const made = G.board.length
      ? `Twój układ: <b>${P.describe(P.best(me.hand.concat(G.board)))}</b>`
      : `Twoje karty: <b>${P.startLabel(me.hand)}</b>`;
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

  function winUncontested(w) {
    const amt = pot(); w.chips += amt; w.win = true; resetPot();
    G.phase = 'over';
    if (w.human) { G.msg = `${App.cheer()} Wszyscy spasowali — zgarniasz ${amt} 🪙`; App.pet(true); }
    else G.msg = `${w.name} ${w.av} zgarnia ${amt} — reszta spasowała.`;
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
    const lines = []; let humanWon = 0;
    pots.forEach(pt => {
      const top = Math.max(...pt.elig.map(p => p.ev.score));
      const ws = pt.elig.filter(p => p.ev.score === top);
      const share = Math.floor(pt.amount / ws.length); let extra = pt.amount - share * ws.length;
      ws.forEach(w => { const g = share + (extra-- > 0 ? 1 : 0); w.chips += g; w.win = true; if (w.human) humanWon += g; });
      if (pt.elig.length < 2) return;
      if (ws.length > 1) lines.push(`Remis! Podział ${pt.amount}: ${ws.map(w => w.name).join(' i ')} — ${ws[0].desc}`);
      else if (ws[0].human) lines.push(`🎉 Wygrywasz ${pt.amount}! (${ws[0].desc})`);
      else lines.push(`${ws[0].name} ${ws[0].av} wygrywa ${pt.amount} — ${ws[0].desc}`);
    });
    resetPot();
    G.phase = 'over';
    const me = G.players[0];
    if (humanWon > 0) { G.msg = `${App.cheer()}<br>${lines.join('<br>')}`; App.pet(true); }
    else if (!me.folded) { G.msg = `${lines.join('<br>')}<br>Twój układ: ${me.desc}. Następnym razem, Dzidziunia! 💪`; App.pet(false); }
    else G.msg = lines.join('<br>');
    render();
  }

  function resetPot() { G.players.forEach(p => { p.total = 0; p.bet = 0; }); }

  /* ---------- widok ---------- */
  function seatHTML(p, i) {
    const face = p.human || (G.reveal && !p.folded);
    const cards = p.hand.map(c => face ? P.cardHTML(c) : P.cardHTML(null, { back: true })).join('');
    const turn = (G.humanTurn && i === 0) || G.thinking === i;
    const cls = ['seat', 'seat-' + i, turn ? 'turn' : '', p.folded ? 'folded' : '', p.win ? 'win' : ''].join(' ');
    return `<div class="${cls}">
      <div class="cards">${cards}${i === G.dealer ? '<span class="dbtn" title="Dealer">D</span>' : ''}</div>
      <div class="pod">
        <div class="av">${p.av}${G.thinking === i ? '<span class="dots">💭</span>' : ''}</div>
        <div class="nm">${p.name}</div>
        <div class="ch">🪙 ${p.chips}</div>
        ${p.bet ? `<div class="bet">w tej rundzie: ${p.bet}</div>` : ''}
        ${p.last ? `<div class="last">${p.last}</div>` : ''}
        ${G.reveal && !p.folded && p.desc ? `<div class="desc">${p.desc}</div>` : ''}
      </div>
    </div>`;
  }

  function controlsHTML() {
    const me = G.players[0];
    if (G.phase === 'over') return `<button class="btn big" onclick="Table.deal()">Następne rozdanie ▶</button>`;
    if (!G.humanTurn) {
      if (me.folded) return `<div class="waiting">Spasowałaś — patrzymy, kto wygra 👀</div>`;
      const p = G.thinking >= 0 ? G.players[G.thinking] : null;
      return `<div class="waiting">${p ? `${p.name} ${p.av} myśli… 🤔` : 'Chwileczkę… 🃏'}</div>`;
    }
    const toCall = G.currentBet - me.bet, maxTo = me.bet + me.chips;
    let b = `<button class="btn gray" onclick="Table.human('fold')">Pas 🏳️</button>`;
    b += toCall <= 0
      ? `<button class="btn" onclick="Table.human('call')">Czekam ✋</button>`
      : `<button class="btn" onclick="Table.human('call')">Sprawdzam ${Math.min(toCall, me.chips)}${toCall >= me.chips ? ' (va banque)' : ''}</button>`;
    if (me.chips > toCall) {
      const minTo = G.currentBet + Math.max(G.minRaise, BB);
      const potTo = G.currentBet + r10(pot() + toCall);
      [...new Set([minTo, potTo])].filter(t => t < maxTo).forEach(t => {
        b += `<button class="btn ghost" onclick="Table.human('raise',${t})">${G.currentBet === 0 ? 'Stawiam' : 'Podbijam do'} ${t}</button>`;
      });
      b += `<button class="btn fire" onclick="Table.human('raise',${maxTo})">Va banque ${maxTo} 🔥</button>`;
    }
    return b;
  }

  function coachHTML() {
    if (G.humanTurn && G.coach) {
      const pc = Math.round(G.coach.e * 100);
      return `<div class="coach"><div class="ct">🐾 Trener mówi:</div>
        <div>${G.coach.made}</div>
        <div class="meter"><span style="width:${pc}%"></span></div>
        <div class="small">Szansa na wygraną: ok. ${pc}%</div>
        <div class="tip">${G.coach.tip}</div></div>`;
    }
    return `<div class="coach muted"><div class="ct">🐾 Trener</div><div>Podpowiem Ci, co zrobić, gdy będzie Twój ruch.</div></div>`;
  }

  function sheetHTML() {
    if (!G.sheet) return '';
    const rows = P.HAND_INFO.map((h, i) => ({ h, i })).reverse().map(({ h, i }) =>
      `<div class="srow"><b>${10 - i}. ${P.HAND_NAMES[i]}</b>${P.handHTML(P.parse(h.ex), { sm: true })}<span>${h.desc}</span></div>`).join('');
    return `<div class="modal" onclick="Table.sheet()"><div class="panel sheet" onclick="event.stopPropagation()">
      <h2>📝 Ściągawka: układy od najsilniejszego</h2>${rows}
      <button class="btn" onclick="Table.sheet()">Zamknij</button></div></div>`;
  }

  function render() {
    if (!active || !root) return;
    const P_ = G.players;
    root.innerHTML = `
    <div class="table-screen">
      <div class="tbar">
        <button class="btn ghost sm" onclick="Table.sheet()">📝 Ściągawka</button>
        <span class="blinds">Ciemne: ${SB}/${BB}</span>
        <button class="btn ghost sm" onclick="Table.reset()">🔄 Nowa gra</button>
      </div>
      <div class="rail"><div class="felt">
        <div class="center">
          <div class="board">${[0, 1, 2, 3, 4].map(i => G.board[i] ? P.cardHTML(G.board[i]) : '<span class="card slot"></span>').join('')}</div>
          <div class="pot">Pula: <b>${pot()}</b> 🪙</div>
        </div>
        ${P_.map(seatHTML).join('')}
      </div></div>
      <div class="msg">${G.msg}</div>
      <div class="controls">${controlsHTML()}</div>
      ${coachHTML()}
    </div>${sheetHTML()}`;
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
    init, leave, human,
    deal: () => { if (G.phase === 'over') startHand(); },
    reset: () => { if (confirm('Zacząć nową grę od 1000 żetonów?')) newGame(); },
    sheet: () => { G.sheet = !G.sheet; render(); },
    _state: () => G
  };
})();
