/* Nagrody po wygranej, legendarne pączki i kara za przegranie całej kasy */
const Prize = (function () {
  // zwykłe pączuszki: art/paczki/<f>.jpg
  const DONUTS = [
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
  const KINDS = [
    { id: 'pies', w: 4, title: 'Wygrywasz pieska!', em: '🐶' },
    { id: 'kot', w: 4, title: 'Wygrywasz kotka!', em: '🐱' },
    { id: 'paczek', w: 2, title: 'Wygrywasz pączuszka!', em: '<i class="pz"></i>' }
  ];
  let lastKind = '';
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  // czego jeszcze brakuje w kolekcji (gdy wszystko zebrane, popup się już nie pokazuje)
  const owned = () => { const l = Collection.all(); return { ids: new Set(l.map(x => x.id)), fs: new Set(l.filter(x => x.k === 'paczek' || x.k === 'legend').map(x => x.k + x.f)) }; };
  function missing(kind) {
    const o = owned();
    if (kind === 'paczek') return DONUTS.filter(d => !o.fs.has('paczek' + d.f));
    if (kind === 'legend') return LEGENDARY.filter(d => !o.fs.has('legend' + d.f));
    if (kind === 'stary') return PETS.filter(p => p.old && !o.ids.has(p.id));
    return PETS.filter(p => p.k === kind && !p.old && !o.ids.has(p.id));
  }
  function pickKind() {
    const open = KINDS.filter(k => missing(k.id).length);
    if (!open.length) return null;
    const pool = open.filter(k => k.id !== lastKind || Math.random() < .25);
    const use = pool.length ? pool : open;
    let r = Math.random() * use.reduce((s, k) => s + k.w, 0);
    for (const k of use) { if ((r -= k.w) < 0) return k; }
    return use[0];
  }
  const pickPet = kind => rnd(missing(kind));
  const fmtDate = t => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  const donutSrc = d => `art/paczki/${d.f}.jpg`;
  const findDonut = f => DONUTS.find(d => d.f === f) || LEGENDARY.find(d => d.f === f);

  // najpierw wczytujemy zdjęcie, a dopiero potem pokazujemy okienko (bez mignięcia ikonki)
  let token = 0, after = null;
  function show(opts, urlPromise) {
    const my = ++token;
    after = opts.after || null;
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
          <button class="prize-btn" onclick="Prize.btn()"><span class="heart">💖</span>${btn}</button></div>`;
      if (img) { const bg = img.cloneNode(); bg.className = 'bg'; img.className = 'fg'; const box = m.querySelector('.prize-img'); box.appendChild(bg); box.appendChild(img); }
      document.body.appendChild(m);
      requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('in')));
      if (typeof Sound !== 'undefined') Sound.play(opts.snd || 'ok');
    };
    if (!urlPromise) return open(null);
    // gdyby internet był bardzo wolny: po 4 s pokaż okienko z emotką
    setTimeout(() => open(null), 4000);
    Promise.resolve(urlPromise).then(url => {
      const img = new Image(); img.alt = '';
      img.onload = () => open(img);
      img.onerror = () => { if (opts.fallback && img.src.indexOf(opts.fallback) < 0) { img.src = opts.fallback; } else open(null); };
      img.src = url;
    }).catch(() => open(null));
  }
  function close() { const m = document.getElementById('prize'); if (m) m.remove(); }
  function btn() { const f = after; after = null; close(); if (f) setTimeout(f, 250); }

  /* ---------- wielki finał: wszystkie pieski → złota Liszka ---------- */
  const LISZKA = { k: 'gold', id: 'liszka', name: 'Liszka', src: 'art/liszka.jpg', thumb: 'art/liszka-sq.jpg' };
  const hasLiszka = () => Collection.all().some(x => x.id === 'liszka');
  function finale(demo) {
    // stos zdjęć zdobytych piesków (rozrzucone polaroidy)
    const dogs = PETS.filter(p => p.k === 'pies').slice().sort(() => Math.random() - .5).slice(0, 8);
    // najpierw wczytaj miniaturki (małe pliki), dopiero potem pokaż slajd
    if (!finale.ready) {
      finale.ready = true;
      let left = dogs.length; const go = () => { if (--left === 0) finale(demo); };
      dogs.forEach(p => { const im = new Image(); im.onload = im.onerror = go; im.src = p.thumb; });
      setTimeout(() => { if (left > 0) { left = 1; go(); } }, 2500);
      finale.dogs = dogs; return;
    }
    finale.ready = false;
    dogs.splice(0, dogs.length, ...finale.dogs);
    const pos = [[-70, -60, -14], [60, -70, 11], [-90, 40, 8], [80, 35, -9], [-20, -10, -5], [30, 80, 14], [-55, 110, -12], [10, -120, 6]];
    const stack = `<div class="pstack">${dogs.map((p, i) => `<span class="pol" style="--x:${pos[i][0]}px;--y:${pos[i][1]}px;--r:${pos[i][2]}deg;--d:${(i * .13).toFixed(2)}s"><img src="${p.thumb}" alt="" onerror="if(this.dataset.w!=='x'){this.dataset.w='x';this.src='${p.web}'}"></span>`).join('')}</div>`;
    show({ kicker: '★ 50 / 50 ★', title: 'ŁAUUU!!', sub: '<b>Zdobyłaś wszystkie pieski!</b><br>Cała psia ferajna jest Twoja', em: stack,
      btn: 'Dalej', cls: 'legend finale', snd: 'cash', after: () => liszka(demo) }, null);
  }
  function liszka(demo) {
    show({ kicker: '★ ZŁOTY PIESEK ★', title: 'Jest jeszcze jeden piesek,<br>który Cię bardzo kocha', em: '🐶',
      sub: '<span class="liszka-name">LISZKA</span>', btn: 'Kocham!', cls: 'legend liszka', snd: 'cash',
      save: demo ? null : { k: LISZKA.k, id: LISZKA.id, name: LISZKA.name }, after: demo ? demoEnd : null }, LISZKA.src);
  }
  function demoEnd() {
    show({ title: 'To był podgląd', sub: 'W prawdziwej grze Liszka trafi na samą górę kolekcji jako złoty piesek.', em: '💛', btn: 'Jeszcze raz', snd: 'click', after: () => finale(true) }, null);
  }

  function win() {
    const k = pickKind(); if (!k) return; lastKind = k.id;
    if (k.id === 'paczek') {
      const d = rnd(missing('paczek'));
      return show({ title: k.title, em: k.em, btn: 'Biorę!', sub: `<b>${d.name}</b><br>${d.desc}`, save: { k: 'paczek', f: d.f } }, donutSrc(d));
    }
    const p = pickPet(k.id);
    const last = p.k === 'pies' && isLastDog(p.id);
    show({ title: k.title, em: k.em, btn: 'Biorę!', sub: `Ma na imię <b>${p.name.toUpperCase()}</b>`, save: { k: p.k, id: p.id, name: p.name }, fallback: p.web, after: last ? () => finale(false) : null }, p.src);
  }
  // legendarny pączek: najpierw te, których jeszcze nie ma w kolekcji
  function legendary(reason) {
    const left = missing('legend');
    if (!left.length) return win(); // wszystkie legendarne już są: zwykła nagroda (o ile coś jeszcze brakuje)
    const d = rnd(left);
    show({ kicker: '★ LEGENDARNY ★', title: d.name, em: '<i class="pz"></i>', btn: 'Biorę!', cls: 'legend', snd: 'cash',
      sub: `${reason ? reason + '<br>' : ''}${d.desc}`, save: { k: 'legend', f: d.f } }, donutSrc(d));
  }
  // staruszki za dobry pas: należą do 50 piesków, ale wpadają tylko za dobre pasy
  const dogIds = () => new Set(PETS.filter(x => x.k === 'pies').map(x => x.id));
  const isLastDog = id => { const all = dogIds(), have = new Set(Collection.all().filter(x => x.k === 'pies' && all.has(x.id)).map(x => x.id)); return !have.has(id) && have.size === all.size - 1 && !hasLiszka(); };
  function goodFold(saved, who) {
    const left = missing('stary');
    if (!left.length) return;
    const o = rnd(left);
    show({ kicker: 'DOBRY PAS 👏', title: 'Twój piesek', cls: 'oldie', em: '🐶', btn: 'Hehe, dzięki!',
      sub: `Ma na imię <b>${o.name.toUpperCase()}</b><br>${who ? `Przegrałabyś z ${who}. ` : ''}Uratowałaś <b>${saved}</b> żetonów!`,
      save: { k: 'pies', id: o.id, name: o.name }, after: isLastDog(o.id) ? () => finale(false) : null }, o.src);
  }
  function penalty() {
    show({ title: 'Noo Dzidziuś!', sub: 'Przewaliłaś całą kasę.<br>Za karę: <b>pączuszek RÓŻANY!</b>', em: '<i class="pz"></i>', btn: 'Trudno, zjem', cls: 'penalty', snd: 'bad' },
      `art/paczki/rozany${Math.random() < .5 ? '' : '-2'}.jpg`);
  }
  // podgląd zdobytej nagrody z galerii
  function view(item) {
    if (item.k === 'paczek' || item.k === 'legend') {
      const d = findDonut(item.f) || {};
      return show({ title: d.name || 'Pączuszek', sub: `${d.desc}<br><small>zdobyty ${fmtDate(item.t)}</small>`, em: '<i class="pz"></i>', btn: 'Zamknij', snd: 'click',
        kicker: item.k === 'legend' ? '★ LEGENDARNY ★' : '', cls: item.k === 'legend' ? 'legend' : '' }, item.src);
    }
    if (item.k === 'gold') return show({ kicker: '★ ZŁOTY PIESEK ★', title: 'Liszka', sub: `Twój najukochańszy piesek<br><small>zdobyta ${fmtDate(item.t)}</small>`, em: '🐶', btn: 'Zamknij', cls: 'legend liszka', snd: 'click' }, LISZKA.src);
    const who = item.k === 'pies' ? 'Twój piesek' : 'Twój kotek';
    show({ title: `${who}<br><span class="pname">${(item.name || '').toUpperCase()}</span>`, sub: `zdobyty ${(PETS.find(p => p.id === item.id) || {}).old ? 'za dobry pas · ' : ''}${fmtDate(item.t)}`, em: item.k === 'pies' ? '🐶' : '🐱', btn: 'Zamknij', snd: 'click', fallback: (PETS.find(p => p.id === item.id) || {}).web }, item.src);
  }
  return { win, legendary, penalty, goodFold, close, btn, view, finale, DONUTS, LEGENDARY, donutSrc, PETS, LISZKA };
})();

/* Kolekcja zdobytych nagród — zapisana w pamięci telefonu (localStorage) */
const Collection = (function () {
  const KEY = 'dzidzia-kolekcja';
  const all = () => {
    try {
      const byId = {}, srcById = {}; (typeof PETS !== 'undefined' ? PETS : []).forEach(p => { byId[p.id] = p.name; srcById[p.id] = p.src; });
      return JSON.parse(localStorage.getItem(KEY) || '[]')
        .map(x => (x.k === 'paczek' && !x.f && x.n ? Object.assign(x, { f: 'p' + x.n }) : x))
        .map(x => (x.id && byId[x.id] ? Object.assign(x, { name: byId[x.id], src: srcById[x.id] }) : x));
    } catch (e) { return []; }
  };
  // starsze zwierzaki (sprzed stałej puli) dostają imię i zostają w kolekcji
  (function migrate() {
    let list; try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return; }
    const used = new Set(list.map(x => x.name).filter(Boolean)); let changed = false;
    const free = ['Pikselek', 'Kluchson', 'Śledzik', 'Mordka', 'Gnocchi', 'Bigos'].filter(n => !used.has(n));
    list.forEach(x => { if ((x.k === 'pies' || x.k === 'kot') && !x.name) { x.name = free.shift() || 'Bingo'; changed = true; } });
    if (changed) try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { }
  })();
  function add(item) {
    const list = all();
    if (list.some(x => x.src === item.src || (item.id && x.id === item.id))) return;
    list.push(Object.assign({ t: Date.now() }, item));
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { }
  }
  return { all, add };
})();

/* podgląd finału: dodaj ?demo=liszka do adresu */
if (/[?&]demo=liszka/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  const sp = document.getElementById('splash'); if (sp) sp.remove(); Prize.finale(true);
}, 300));

/* podgląd galerii po zdobyciu Liszki: ?demo=kolekcja (nic nie zapisuje w prawdziwej kolekcji) */
if (/[?&]demo=kolekcja/.test(location.search)) {
  const t0 = Date.now();
  const fake = PETS.filter(p => p.k === 'pies' || p.id === 'c1' || p.id === 'c2' || p.id === 'c3')
    .map((p, i) => ({ k: p.k, id: p.id, name: p.name, src: p.src, t: t0 - (60 - i) * 3600e3 }))
    .concat([{ k: 'gold', id: 'liszka', name: 'Liszka', t: t0 }]);
  Collection.all = () => fake.map(x => Object.assign({}, x));
  Collection.add = () => { };
  window.addEventListener('load', () => setTimeout(() => {
    const sp = document.getElementById('splash'); if (sp) sp.remove(); App.collection('all');
  }, 300));
}
