/* Nagrody po wygranej i kara za przegranie całej kasy */
const Prize = (function () {
  // pączuszki: lokalne zdjęcia w art/paczki (p1.jpg … pN.jpg)
  const DONUTS = 11;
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
  const donutUrl = () => `art/paczki/p${1 + Math.floor(Math.random() * DONUTS)}.jpg`;

  function show({ title, sub, em, btn, cls }, urlPromise) {
    close();
    const m = document.createElement('div');
    m.id = 'prize'; m.className = 'prize-modal ' + (cls || '');
    m.innerHTML = `<div class="prize-card">
      <div class="prize-title">${title}</div>
      <div class="prize-img loading"><span class="prize-em">${em}</span></div>
      ${sub ? `<div class="prize-sub">${sub}</div>` : ''}
      <button class="prize-btn" onclick="Prize.close()"><span class="heart">💖</span>${btn}</button>
    </div>`;
    document.body.appendChild(m);
    const box = m.querySelector('.prize-img');
    Promise.resolve(urlPromise).then(url => {
      const img = new Image();
      img.onload = () => { box.classList.remove('loading'); box.innerHTML = ''; box.appendChild(img); };
      img.onerror = () => box.classList.remove('loading');
      img.alt = ''; img.src = url;
    }).catch(() => box.classList.remove('loading'));
    setTimeout(() => m.classList.add('in'), 10);
  }
  function close() { const m = document.getElementById('prize'); if (m) m.remove(); }

  function win() {
    const k = pickKind(); lastKind = k.id;
    const src = k.id === 'pies' ? dogUrl() : k.id === 'kot' ? catUrl() : donutUrl();
    show({ title: k.title, em: k.em, btn: 'Biorę!', sub: '' }, src);
    if (typeof Sound !== 'undefined') Sound.play('ok', 0.1);
  }
  function penalty() {
    show({ title: 'Noo Dzidziuś! 🙈', sub: 'Przewaliłaś całą kasę.<br>Za karę: <b>pączuszek RÓŻANY!</b> 🌹', em: '🍩', btn: 'Trudno, zjem', cls: 'penalty' }, 'art/paczki/rozany.jpg');
    if (typeof Sound !== 'undefined') Sound.play('bad', 0.1);
  }
  return { win, penalty, close };
})();
