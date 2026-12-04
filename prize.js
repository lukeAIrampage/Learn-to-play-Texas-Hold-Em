/* Nagrody po wygranej i kara za przegranie całej kasy */
const Prize = (function () {
  // pączuszki: lokalne zdjęcia w art/paczki (p1.jpg … pN.jpg)
  const DONUTS = [
    'z różą, w cukrze pudrze',
    'z powidłami, w lukrze ze skórką pomarańczową',
    'z budyniem, w cukrze pudrze',
    'z wiśnią, w różowym lukrze',
    'z adwokatem',
    'z maliną, w różowym lukrze z posypką',
    'z kajmakiem, w GEPARDOWYM lukrze',
    'czekoladowy z kremem czekoladowym',
    'pistacjowy',
    'z powidłami śliwkowymi, w cukrze pudrze',
    'toffi z kajmakiem'
  ];
  const KINDS = [
    { id: 'pies', w: 4, title: 'Wygrywasz pieska!', em: '🐶' },
    { id: 'kot', w: 4, title: 'Wygrywasz kotka!', em: '🐱' },
    { id: 'paczek', w: 2, title: 'Wygrywasz pączuszka!', em: '🍩' }
  ];
  let lastKind = '';

  function pickKind() {
    const pool = KINDS.filter(k => k.id !== lastKind || Math.random() < .25);
    let r = Math.random() * pool.reduce((s, k) => s + k.w, 0);
    for (const k of pool) { if ((r -= k.w) < 0) return k; }
    return pool[0];
  }
  // losowy, dziwny piesek z random.dog (tylko zdjęcia, bez filmików)
  async function dogUrl() {
    for (let i = 0; i < 4; i++) {
      const r = await fetch('https://random.dog/woof.json?filter=mp4,webm', { cache: 'no-store' });
      const j = await r.json();
      if (/\.(jpe?g|png|gif)$/i.test(j.url)) return j.url;
    }
    throw new Error('brak');
  }
  // kotek ze stałym adresem (żeby dało się go zapisać w kolekcji)
  async function catUrl() {
    try {
      const r = await fetch('https://cataas.com/cat?json=true&_=' + Date.now(), { cache: 'no-store' });
      const j = await r.json(); const id = j._id || j.id;
      if (id) return `https://cataas.com/cat/${id}`;
    } catch (e) { }
    return `https://cataas.com/cat?width=640&_=${Date.now()}`;
  }


  // najpierw wczytujemy zdjęcie, a dopiero potem pokazujemy okienko (bez mignięcia ikonki)
  let token = 0;
  function show(opts, urlPromise) {
    const my = ++token;
    let done = false;
    const open = img => {
      if (done || my !== token) return; done = true;
      if (img && opts.save) Collection.add(Object.assign({ src: img.src }, opts.save));
      close();
      const { title, sub, em, btn, cls } = opts;
      const m = document.createElement('div');
      m.id = 'prize'; m.className = 'prize-modal ' + (cls || '');
      m.innerHTML = `<div class="prize-img">${img ? '' : `<span class="prize-em">${em}</span>`}</div>
        <div class="prize-top"><div class="prize-title">${title}</div></div>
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
    let src, sub = '';
    if (k.id === 'paczek') { const n = Math.floor(Math.random() * DONUTS.length); src = `art/paczki/p${n + 1}.jpg`; sub = `Pączek ${DONUTS[n]} 🍩`; }
    else src = k.id === 'pies' ? dogUrl() : catUrl();
    show({ title: k.title, em: k.em, btn: 'Biorę!', sub, save: { k: k.id, n: k.id === 'paczek' ? +src.match(/p(\d+)\.jpg/)[1] : undefined } }, src);
  }
  function penalty() {
    show({ title: 'Noo Dzidziuś! 🙈', sub: 'Przewaliłaś całą kasę.<br>Za karę: <b>pączuszek RÓŻANY!</b>', em: '🍩', btn: 'Trudno, zjem', cls: 'penalty', snd: 'bad' }, `art/paczki/rozany${Math.random() < .5 ? '' : '-2'}.jpg`);
  }
  // podgląd zdobytej nagrody z galerii
  function view(item) {
    const k = KINDS.find(x => x.id === item.k) || KINDS[0];
    const sub = item.k === 'paczek' && item.n ? `Pączek ${DONUTS[item.n - 1]} 🍩` : new Date(item.t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
    const title = { pies: 'Twój piesek', kot: 'Twój kotek', paczek: 'Twój pączuszek' }[item.k];
    show({ title, em: k.em, btn: 'Zamknij', sub, snd: 'click' }, item.src);
  }
  return { win, penalty, close, view, DONUTS, KINDS };
})();

/* Kolekcja zdobytych nagród — zapisana w pamięci telefonu (localStorage) */
const Collection = (function () {
  const KEY = 'dzidzia-kolekcja';
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  function add(item) {
    const list = all();
    if (list.some(x => x.src === item.src)) return;
    list.push(Object.assign({ t: Date.now() }, item));
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { }
  }
  return { all, add };
})();
