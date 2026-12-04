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
  const catUrl = () => `https://cataas.com/cat?width=640&_=${Date.now()}`;


  // najpierw wczytujemy zdjęcie, a dopiero potem pokazujemy okienko (bez mignięcia ikonki)
  let token = 0;
  function show(opts, urlPromise) {
    const my = ++token;
    let done = false;
    const open = img => {
      if (done || my !== token) return; done = true;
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
    show({ title: k.title, em: k.em, btn: 'Biorę!', sub }, src);
  }
  function penalty() {
    show({ title: 'Noo Dzidziuś! 🙈', sub: 'Przewaliłaś całą kasę.<br>Za karę: <b>pączuszek RÓŻANY!</b>', em: '🍩', btn: 'Trudno, zjem', cls: 'penalty', snd: 'bad' }, `art/paczki/rozany${Math.random() < .5 ? '' : '-2'}.jpg`);
  }
  return { win, penalty, close };
})();
