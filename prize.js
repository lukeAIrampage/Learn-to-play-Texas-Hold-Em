/* Nagrody po wygranej, legendarne pączki i kara za przegranie całej kasy */
const Prize = (function () {
  // zwykłe pączuszki: art/paczki/<f>.jpg
  const DONUTS = [
    { f: 'p1', name: 'Pączek z różą', desc: 'w cukrze pudrze' },
    { f: 'p2', name: 'Pączek z powidłami', desc: 'w lukrze ze skórką pomarańczową' },
    { f: 'p3', name: 'Pączek z budyniem', desc: 'w cukrze pudrze' },
    { f: 'p4', name: 'Pączek z wiśnią', desc: 'w różowym lukrze' },
    { f: 'p5', name: 'Pączek z adwokatem', desc: 'w lukrze z adwokatem' },
    { f: 'p6', name: 'Pączek z maliną', desc: 'w różowym lukrze z posypką' },
    { f: 'p8', name: 'Pączek czekoladowy', desc: 'z kremem czekoladowym' },
    { f: 'p9', name: 'Pączek pistacjowy', desc: 'z kremem pistacjowym' },
    { f: 'p10', name: 'Pączek ze śliwką', desc: 'z powidłami, w cukrze pudrze' },
    { f: 'p11', name: 'Pączek z kajmakiem', desc: 'z orzeszkami w karmelu' },
    { f: 'p12', name: 'Pączek makowy', desc: 'z masą makową i rodzynkami' },
    { f: 'p13', name: 'Pączek porzeczkowy', desc: 'z czarną porzeczką' },
    { f: 'p14', name: 'Pączek serowy', desc: 'z twarożkiem waniliowym' },
    { f: 'p15', name: 'Pączek jagodowy', desc: 'z leśnymi jagodami' },
    { f: 'p16', name: 'Pączek morelowy', desc: 'z konfiturą morelową' },
    { f: 'p17', name: 'Pączek cytrynowy', desc: 'z kremem cytrynowym' },
    { f: 'p18', name: 'Pączek kokosowy', desc: 'z kremem kokosowym' },
    { f: 'p19', name: 'Pączek rabarbarowy', desc: 'z rabarbarem i kruszonką' },
    { f: 'p20', name: 'Pączek kawowy', desc: 'z kremem kawowym' }
  ];
  // legendarna seria w panterkę — tylko za wielkie wygrane
  const LEGENDARY = [
    { f: 'l1', name: 'Truskawkowy Leopard', desc: 'różowa panterka, nadzienie truskawkowe' },
    { f: 'l2', name: 'Śliwkowy Leopard', desc: 'fioletowa panterka, powidła śliwkowe' },
    { f: 'l3', name: 'Adwokatowy Leopard', desc: 'żółta panterka, krem adwokatowy' },
    { f: 'l4', name: 'Czekoladowy Leopard', desc: 'czekoladowa panterka, krem czekoladowy' },
    { f: 'l5', name: 'Kinder Bueno Leopard', desc: 'mleczna panterka, krem orzechowy z wafelkiem' }
  ];
  const NAMES = ['Bingo', 'Bubel', 'Dżudi', 'Suzie', 'Bongo', 'Jessie', 'Flapper', 'Trampek', 'Kluska', 'Pimpuś', 'Fikoł', 'Bąbel',
    'Dyzio', 'Gucio', 'Pusia', 'Fredek', 'Kapsel', 'Klapek', 'Bajtek', 'Ziutek', 'Mela', 'Tosia', 'Rumcajs', 'Biszkopt', 'Ogórek',
    'Szprotka', 'Pyza', 'Fasolka', 'Bobo', 'Ramzes', 'Lulu', 'Bambo', 'Muffin', 'Benek', 'Gizmo', 'Feluś', 'Wafel', 'Kropka',
    'Plamka', 'Dixi', 'Kajtek', 'Zgredek', 'Bimbuś', 'Pipi', 'Frytka', 'Kokos', 'Florek', 'Mimi', 'Teodor', 'Bzyk', 'Czesio',
    'Lola', 'Pchełka', 'Kiełbaska', 'Bruno', 'Gaja', 'Pikuś', 'Tofik', 'Dropsik', 'Mufka'];
  const KINDS = [
    { id: 'pies', w: 4, title: 'Wygrywasz pieska!', em: '🐶' },
    { id: 'kot', w: 4, title: 'Wygrywasz kotka!', em: '🐱' },
    { id: 'paczek', w: 2, title: 'Wygrywasz pączuszka!', em: '<i class="pz"></i>' }
  ];
  let lastKind = '';
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  function pickKind() {
    const pool = KINDS.filter(k => k.id !== lastKind || Math.random() < .25);
    let r = Math.random() * pool.reduce((s, k) => s + k.w, 0);
    for (const k of pool) { if ((r -= k.w) < 0) return k; }
    return pool[0];
  }
  function pickName() {
    const used = new Set(Collection.all().map(x => x.name));
    const free = NAMES.filter(n => !used.has(n));
    return rnd(free.length ? free : NAMES);
  }
  // losowy prawdziwy piesek z random.dog (tylko zdjęcia, bez filmików)
  async function dogUrl() {
    for (let i = 0; i < 4; i++) {
      const r = await fetch('https://random.dog/woof.json?filter=mp4,webm', { cache: 'no-store' });
      const j = await r.json();
      if (/\.(jpe?g|png|gif)$/i.test(j.url)) return j.url;
    }
    throw new Error('brak');
  }
  // prawdziwy kotek z cataas.com, ze stałym adresem (żeby dało się go zapisać w kolekcji)
  async function catUrl() {
    try {
      const r = await fetch('https://cataas.com/cat?json=true&_=' + Date.now(), { cache: 'no-store' });
      const j = await r.json(); const id = j._id || j.id;
      if (id) return `https://cataas.com/cat/${id}`;
    } catch (e) { }
    return `https://cataas.com/cat?width=640&_=${Date.now()}`;
  }
  const donutSrc = d => `art/paczki/${d.f}.jpg`;
  const findDonut = f => DONUTS.find(d => d.f === f) || LEGENDARY.find(d => d.f === f);

  // najpierw wczytujemy zdjęcie, a dopiero potem pokazujemy okienko (bez mignięcia ikonki)
  let token = 0;
  function show(opts, urlPromise) {
    const my = ++token;
    let done = false;
    const open = img => {
      if (done || my !== token) return; done = true;
      if (img && opts.save) Collection.add(Object.assign({ src: img.src }, opts.save));
      close();
      const { title, sub, em, btn, cls, kicker } = opts;
      const m = document.createElement('div');
      m.id = 'prize'; m.className = 'prize-modal ' + (cls || '');
      m.innerHTML = `<div class="prize-img">${img ? '' : `<span class="prize-em">${em}</span>`}</div>
        <div class="prize-top">${kicker ? `<div class="prize-kick">${kicker}</div>` : ''}<div class="prize-title">${title}</div></div>
        <div class="prize-bottom">${sub ? `<div class="prize-sub">${sub}</div>` : ''}
          <button class="prize-btn" onclick="Prize.close()"><span class="heart">💖</span>${btn}</button></div>`;
      if (img) { const bg = img.cloneNode(); bg.className = 'bg'; img.className = 'fg'; const box = m.querySelector('.prize-img'); box.appendChild(bg); box.appendChild(img); }
      document.body.appendChild(m);
      requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('in')));
      if (typeof Sound !== 'undefined') Sound.play(opts.snd || 'ok');
    };
    // gdyby internet był bardzo wolny: po 4 s pokaż okienko z emotką
    setTimeout(() => open(null), 4000);
    Promise.resolve(urlPromise).then(url => {
      const img = new Image(); img.alt = '';
      img.onload = () => open(img);
      img.onerror = () => open(null);
      img.src = url;
    }).catch(() => open(null));
  }
  function close() { const m = document.getElementById('prize'); if (m) m.remove(); }

  function win() {
    const k = pickKind(); lastKind = k.id;
    if (k.id === 'paczek') {
      const d = rnd(DONUTS);
      return show({ title: k.title, em: k.em, btn: 'Biorę!', sub: `<b>${d.name}</b><br>${d.desc}`, save: { k: 'paczek', f: d.f } }, donutSrc(d));
    }
    const name = pickName();
    show({ title: k.title, em: k.em, btn: 'Biorę!', sub: `Ma na imię <b>${name}</b>`, save: { k: k.id, name } }, k.id === 'pies' ? dogUrl() : catUrl());
  }
  // legendarny pączek: najpierw te, których jeszcze nie ma w kolekcji
  function legendary(reason) {
    const have = new Set(Collection.all().filter(x => x.k === 'legend').map(x => x.f));
    const d = rnd(LEGENDARY.filter(x => !have.has(x.f)).length ? LEGENDARY.filter(x => !have.has(x.f)) : LEGENDARY);
    show({ kicker: '★ LEGENDARNY ★', title: d.name, em: '<i class="pz"></i>', btn: 'Biorę!', cls: 'legend', snd: 'cash',
      sub: `${reason ? reason + '<br>' : ''}${d.desc}`, save: { k: 'legend', f: d.f } }, donutSrc(d));
  }
  function penalty() {
    show({ title: 'Noo Dzidziuś!', sub: 'Przewaliłaś całą kasę.<br>Za karę: <b>pączuszek RÓŻANY!</b>', em: '<i class="pz"></i>', btn: 'Trudno, zjem', cls: 'penalty', snd: 'bad' },
      `art/paczki/rozany${Math.random() < .5 ? '' : '-2'}.jpg`);
  }
  // podgląd zdobytej nagrody z galerii
  function view(item) {
    if (item.k === 'paczek' || item.k === 'legend') {
      const d = findDonut(item.f) || {};
      return show({ title: d.name || 'Pączuszek', sub: d.desc, em: '<i class="pz"></i>', btn: 'Zamknij', snd: 'click',
        kicker: item.k === 'legend' ? '★ LEGENDARNY ★' : '', cls: item.k === 'legend' ? 'legend' : '' }, item.src);
    }
    const date = new Date(item.t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
    show({ title: item.name || (item.k === 'pies' ? 'Twój piesek' : 'Twój kotek'), sub: `Zdobyty ${date}`, em: item.k === 'pies' ? '🐶' : '🐱', btn: 'Zamknij', snd: 'click' }, item.src);
  }
  return { win, legendary, penalty, close, view, DONUTS, LEGENDARY, donutSrc };
})();

/* Kolekcja zdobytych nagród — zapisana w pamięci telefonu (localStorage) */
const Collection = (function () {
  const KEY = 'dzidzia-kolekcja';
  const all = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]').map(x => (x.k === 'paczek' && !x.f && x.n ? Object.assign(x, { f: 'p' + x.n }) : x));
    } catch (e) { return []; }
  };
  function add(item) {
    const list = all();
    if (list.some(x => x.src === item.src)) return;
    list.push(Object.assign({ t: Date.now() }, item));
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { }
  }
  return { all, add };
})();
