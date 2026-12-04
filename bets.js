/* Lekcja „Zakłady” krok po kroku: 4 miejsca przy stole */
const Bets = (function () {
  const P = Poker;
  const DCHIP = icon('chip-d', 'ichip');
  const cs = s => P.parse(s);
  const WHO = { 0: ['Dzidziunia', '💖'], 1: ['Bambek', '😼'], 2: ['Kleszcz', '🐶'], 3: ['Suzie', '🐩'] };
  const INTRO = 'Każdy ma <b>żetony</b> <i class="coin"></i>. Żeby <b>grać dalej</b> w rozdaniu, trzeba dorzucać żetony na środek, do <b>puli</b>. Kto wygra rozdanie, zgarnia całą pulę!';

  const POS = [
    {
      id: 'dealer', title: 'Dealer', icon: 'chip-d', dealer: 0, hero: 'Kh Qh', board: 'Qs 7d 2c',
      steps: [
        { text: 'Widzisz krążek ' + DCHIP + '? To <b>przycisk dealera</b>. Teraz leży przy Tobie, więc <b>Ty jesteś dealerem</b>! 🎩<br>Dealer <b>nic nie płaci</b> na start. Ale ktoś musi…' },
        { do: [['post', 1, 10]], act: 1, text: 'Osoba po <b>lewej</b> od dealera jest na <b>small blindzie</b>. Bambek musi dorzucić <b>10</b>, jeszcze zanim zobaczy karty.' },
        { do: [['post', 2, 20]], act: 2, text: 'Następna osoba jest na <b>big blindzie</b>. Kleszcz dorzuca <b>20</b>.<br>Dzięki tym dwóm stawkom w puli od razu coś jest, i jest o co walczyć!' },
        { do: [['deal']], text: 'Rozdajemy karty! Masz <b>K♥ Q♥</b>, całkiem ładne 😊' },
        { do: [['call', 3]], act: 3, text: 'Pierwsza mówi osoba <b>po lewej od big blinda</b>, czyli Suzie. Najwyższa stawka to 20, więc żeby grać dalej, Suzie musi dać tyle samo. Suzie <b>sprawdza</b>: dorzuca 20.' },
        { act: 0, text: 'Teraz Ty! Najwyższa stawka to <b>20</b>, a Ty jeszcze nic nie dałaś.',
          q: { prompt: 'Co robisz, żeby grać dalej?', opts: ['Sprawdzam: dorzucam 20', 'Czekam ✋', 'Pas 🏳️'], a: 0,
            ok: 'Tak! Żeby grać dalej, <b>dorównujesz do 20</b>. Czekać można tylko wtedy, gdy nie musisz nic dopłacać.',
            no: 'Czekać możesz tylko wtedy, gdy <b>nie musisz nic dopłacać</b>, a tu jest stawka 20. Pas też się da, ale wtedy wypadasz z gry, a masz fajne karty! Dorzucamy 20.',
            then: [['call', 0]] } },
        { do: [['call', 1]], act: 1, text: 'Bambek dał już 10 (small blind). Żeby grać dalej, <b>dopłaca tylko 10</b>, do 20.' },
        { do: [['check', 2]], act: 2, text: 'Kleszcz dał już 20 (big blind) i nikt nie podbił, więc <b>nic nie musi dopłacać</b>. Mówi <b>czekam</b> ✋' },
        { do: [['collect']], text: 'Wszyscy dali po 20, więc runda zakładów się kończy. Żetony jadą na środek, do <b>puli</b> <i class="coin"></i>' },
        { do: [['flop']], banner: 'FLOP!', text: 'Flop: <b>Q♠ 7♦ 2♣</b>. Masz <b>parę dam</b>! 👑<br>Po flopie zaczyna osoba po lewej od dealera: Bambek, potem Kleszcz, Suzie… a <b>Ty mówisz na końcu</b>, bo jesteś dealerem. Widzisz, co zrobili wszyscy!' },
        { do: [['check', 1], ['check', 2], ['check', 3]], text: 'Bambek czeka ✋, Kleszcz czeka ✋, Suzie czeka ✋. Nikt nic nie postawił!' },
        { act: 0, text: 'Twoja kolej. Wszyscy czekali, a Ty masz parę dam.',
          q: { prompt: 'Co robisz?', opts: ['Stawiam 40 💪', 'Pas 🏳️'], a: 0,
            ok: 'Brawo! Z mocną parą <b>stawiasz</b>. Teraz inni muszą dopłacić 40, jeśli chcą grać dalej.',
            no: 'Pas, kiedy <b>nikt nic nie postawił</b>, to wyrzucanie kart za darmo! Z parą dam warto <b>postawić</b>.',
            then: [['bet', 0, 40]] } },
        { do: [['fold', 1], ['call', 2], ['fold', 3]], text: 'Bambek <b>pasuje</b> 🏳️, Kleszcz <b>sprawdza</b> 40, Suzie <b>pasuje</b> 🏳️.<br>Kto spasował, odpada z rozdania, a jego żetony zostają w puli.' },
        { do: [['collect']], end: true, text: 'Do puli! Potem byłby turn i river, a po każdej karcie znowu taka runda zakładów.<br><br><b>Dealer w skrócie:</b><br>✔ na start nic nie płacisz<br>✔ po flopie mówisz <b>ostatnia</b>, więc wiesz, co zrobili inni. Najlepsze miejsce przy stole! 😎' }
      ]
    },
    {
      id: 'sb', title: 'Small blind', icon: 'chip-sb', dealer: 3, hero: '9c 8c', board: 'Kd 5h 2s',
      steps: [
        { text: 'Przycisk dealera ' + DCHIP + ' leży przy Suzie. Ty siedzisz <b>zaraz po jej lewej</b>, więc jesteś na <b>small blindzie</b>.' },
        { act: 0, text: 'Small blind musi dorzucić żetony <b>przed zobaczeniem kart</b>. To obowiązkowe!',
          q: { prompt: 'Ile dorzucasz na small blindzie?', opts: ['10', '20', 'Nic'], a: 0,
            ok: 'Tak! <b>Small blind = 10</b>, a big blind = 20.', no: 'Small blind to <b>10</b> (big blind to 20).',
            then: [['post', 0, 10]] } },
        { do: [['post', 1, 20]], act: 1, text: 'Bambek, po Twojej lewej, jest na <b>big blindzie</b>: dorzuca <b>20</b>.' },
        { do: [['deal']], text: 'Rozdajemy karty! Masz <b>9♣ 8♣</b>.' },
        { do: [['call', 2], ['call', 3]], text: 'Kleszcz mówi pierwszy i <b>sprawdza</b> 20. Suzie też <b>sprawdza</b> 20.' },
        { act: 0, text: 'Teraz Ty. Najwyższa stawka to <b>20</b>, a Ty dałaś już <b>10</b>.',
          q: { prompt: 'Ile musisz dopłacić, żeby grać dalej?', opts: ['10', '20', 'Nic'], a: 0,
            ok: 'Dokładnie! Twoje 10 już leży, więc do 20 <b>dopłacasz tylko 10</b> 🧮', no: 'Pamiętaj, że Twoje 10 już leży na stole! Do 20 brakuje <b>tylko 10</b>.',
            then: [['call', 0]] } },
        { do: [['check', 1]], act: 1, text: 'Bambek (big blind) dał już 20, więc nic nie dopłaca: <b>czeka</b> ✋' },
        { do: [['collect']], text: 'Wszyscy dali po 20. Żetony jadą do <b>puli</b> <i class="coin"></i>' },
        { do: [['flop']], banner: 'FLOP!', text: 'Flop: <b>K♦ 5♥ 2♠</b>. Nic nie trafiłaś 😕<br>Po flopie zaczyna osoba po lewej od dealera, czyli… <b>Ty!</b> Small blind mówi pierwszy. To trudne, bo nie wiesz jeszcze, co zrobią inni.' },
        { act: 0, text: 'Nikt jeszcze nic nie postawił.',
          q: { prompt: 'Nic nie masz. Co robisz?', opts: ['Czekam ✋', 'Pas 🏳️', 'All in 🔥'], a: 0,
            ok: 'Tak! Czekanie <b>nic nie kosztuje</b>. Zobaczmy, co zrobią inni.', no: 'Najlepiej <b>czekać</b>, bo to nic nie kosztuje! Pas za darmo marnuje szansę, a all in z niczym to szaleństwo 😹',
            then: [['check', 0]] } },
        { do: [['bet', 1, 40], ['fold', 2], ['fold', 3]], act: 1, text: 'Bambek <b>stawia 40</b>! Kleszcz i Suzie <b>pasują</b> 🏳️' },
        { act: 0, text: 'Zostaliście tylko Ty i Bambek. On postawił 40, a Ty masz tylko 9 i 8.',
          q: { prompt: 'Co robisz?', opts: ['Pas 🏳️', 'Sprawdzam 40', 'Podbijam do 120'], a: 0,
            ok: 'Mądrze! Bez niczego nie warto płacić 40. Tracisz tylko te 20, które już dałaś 👍', no: 'Szkoda żetonów! Nic nie masz, a Bambek postawił, czyli pewnie coś ma. Tu najlepszy jest <b>pas</b>.',
            then: [['fold', 0]] } },
        { do: [['collect'], ['win', 1]], end: true, text: 'Bambek zgarnia pulę bez pokazywania kart 😼<br><br><b>Small blind w skrócie:</b><br>✔ płacisz <b>10</b> przed kartami<br>✔ żeby grać dalej, dopłacasz już tylko 10<br>✔ po flopie mówisz <b>pierwsza</b>, a to trudne miejsce, więc graj ostrożnie!' }
      ]
    },
    {
      id: 'bb', title: 'Big blind', icon: 'chip-bb', dealer: 2, hero: 'Js 4d', board: 'Jd 9c 3h',
      steps: [
        { text: 'Dealerem ' + DCHIP + ' jest Kleszcz. Suzie siedzi po jego lewej, więc jest na <b>small blindzie</b>. A Ty siedzisz zaraz za nią, więc jesteś na <b>big blindzie</b>!' },
        { do: [['post', 3, 10]], act: 3, text: 'Suzie dorzuca <b>10</b> na small blindzie.' },
        { act: 0, text: 'Teraz Ty, jeszcze przed kartami!',
          q: { prompt: 'Ile dorzucasz na big blindzie?', opts: ['20', '10', 'Nic'], a: 0,
            ok: 'Tak! <b>Big blind = 20</b>, dwa razy tyle co small blind.', no: 'Big blind to <b>20</b>, dwa razy tyle co small blind (10).',
            then: [['post', 0, 20]] } },
        { do: [['deal']], text: 'Rozdajemy karty! Masz <b>J♠ 4♦</b>. Takie sobie…' },
        { do: [['call', 1], ['call', 2], ['call', 3]], text: 'Bambek <b>sprawdza</b> 20. Kleszcz <b>sprawdza</b> 20. Suzie miała już 10, więc <b>dopłaca 10</b>.' },
        { act: 0, text: 'Wszyscy dorównali do 20. Ty dałaś już 20 na big blindzie.',
          q: { prompt: 'Musisz coś dopłacać?', opts: ['Nie, czekam ✋', 'Tak, dorzucam 20', 'Pasuję 🏳️'], a: 0,
            ok: 'Tak! Masz już 20, tyle co wszyscy. Możesz <b>czekać</b> i zobaczyć flop za darmo 🎉', no: 'Nic nie musisz dopłacać, bo Twoje 20 już leży, a nikt nie dał więcej. Możesz <b>czekać</b>! Pas teraz to szkoda, flop masz za darmo.',
            then: [['check', 0]] } },
        { do: [['collect']], text: 'Wszyscy po 20. Do <b>puli</b>! <i class="coin"></i>' },
        { do: [['flop']], banner: 'FLOP!', text: 'Flop: <b>J♦ 9♣ 3♥</b>. Masz <b>parę waletów</b>, najwyższą parę na stole! 💪<br>Po flopie zaczyna Suzie (po lewej od dealera), potem Ty.' },
        { do: [['check', 3]], act: 3, text: 'Suzie <b>czeka</b> ✋' },
        { act: 0, text: 'Twoja kolej. Nikt nic nie postawił, a Ty masz parę waletów.',
          q: { prompt: 'Co robisz?', opts: ['Stawiam 40 💪', 'Pas 🏳️'], a: 0,
            ok: 'Super! Z parą waletów warto <b>postawić</b>.', no: 'Pas, kiedy nikt nic nie postawił, to oddawanie kart za darmo! Z parą waletów <b>stawiamy</b>.',
            then: [['bet', 0, 40]] } },
        { do: [['fold', 1], ['bet', 2, 120]], act: 2, text: 'Bambek pasuje 🏳️. Ale Kleszcz <b>podbija do 120</b>! 😮<br>Podbić znaczy postawić <b>więcej</b> niż poprzednia osoba. Teraz każdy, kto chce grać dalej, musi dorównać do 120.' },
        { do: [['fold', 3]], act: 3, text: 'Suzie nie chce płacić 120 i <b>pasuje</b> 🏳️' },
        { act: 0, text: 'Kleszcz podbił do <b>120</b>. Ty dałaś już <b>40</b>.',
          q: { prompt: 'Ile musisz dopłacić, żeby grać dalej?', opts: ['80', '120', '40'], a: 0,
            ok: 'Brawo za liczenie! 120 − 40 = <b>80</b> 🧮', no: 'Twoje 40 już leży na stole! Do 120 brakuje <b>80</b>.',
            then: [['call', 0]] } },
        { do: [['collect']], end: true, text: 'Dopłaciłaś 80. Do puli! Potem byłby turn i river.<br><br><b>Big blind w skrócie:</b><br>✔ płacisz <b>20</b> przed kartami<br>✔ jeśli nikt nie podbił, <b>nic nie dopłacasz</b> i możesz czekać<br>✔ przed flopem mówisz <b>ostatnia</b><br>✔ gdy ktoś podbija, dopłacasz tylko <b>różnicę</b>' }
      ]
    },
    {
      id: 'utg', title: '😌 Zwykłe miejsce', dealer: 1, hero: 'Ad Ac', board: '',
      steps: [
        { text: 'Dealerem ' + DCHIP + ' jest Bambek. Kleszcz jest na <b>small blindzie</b>, Suzie na <b>big blindzie</b>.<br>A Ty? Nie masz <b>żadnej</b> specjalnej roli, więc na start nic nie płacisz 😌' },
        { do: [['post', 2, 10], ['post', 3, 20]], text: 'Kleszcz dorzuca <b>10</b>, Suzie dorzuca <b>20</b>.' },
        { do: [['deal']], text: 'Rozdajemy karty! Masz… <b>dwa asy</b>!!! 🔥🔥' },
        { act: 0, text: 'Mówisz <b>pierwsza</b>, bo siedzisz zaraz po lewej od big blinda. Najwyższa stawka to <b>20</b>.',
          q: { prompt: 'Co musisz zrobić, żeby zostać w grze?', opts: ['Dorzucić co najmniej 20', 'Nic, czekam ✋', 'Dorzucić 10'], a: 0,
            ok: 'Tak! Kto nie jest na blindzie, musi <b>dorównać do big blinda</b>, czyli dać 20. Albo więcej, jeśli chcesz podbić!', no: 'Czekać nie możesz, bo jest już stawka 20 (big blind). Żeby grać dalej, trzeba dorzucić <b>co najmniej 20</b>.' } },
        { act: 0, text: 'Masz dwa asy, <b>najlepszą rękę startową</b>!',
          q: { prompt: 'Co wybierasz?', opts: ['Podbijam do 60 💪', 'Sprawdzam 20', 'Pas 🏳️'], a: 0,
            ok: 'Świetnie! Z najlepszymi kartami warto <b>podbić</b>: inni muszą zapłacić więcej, żeby grać dalej.', no: 'Z dwoma asami warto <b>podbić</b>, niech inni płacą więcej! Sprawdzić też można, ale szkoda takich kart. A pas z asami… Jeeezu, Dzidziuś! 😹',
            then: [['bet', 0, 60]] } },
        { do: [['fold', 1], ['call', 2], ['fold', 3]], text: 'Bambek <b>pasuje</b>. Kleszcz miał już 10, więc <b>dopłaca 50</b> do 60. Suzie miała 20, ale nie chce dopłacać 40 i <b>pasuje</b>. Jej 20 zostaje w puli!' },
        { do: [['collect']], end: true, text: 'Do puli! Sporo w niej, i to dzięki Twojemu podbiciu 😎<br><br><b>Zwykłe miejsce w skrócie:</b><br>✔ na start <b>nic nie płacisz</b><br>✔ ale żeby grać, musisz <b>dorównać do big blinda</b> (20)<br>✔ z dobrymi kartami możesz <b>podbić</b>' }
      ]
    }
  ];

  /* ---------- wstęp: żetony ---------- */
  const CHIPS_INTRO = {
    id: 'intro', title: '<i class="coin"></i> Żetony: o co chodzi?', dealer: -1, hero: 'As Ks', board: '',
    steps: [
      { card: { img: 'monety', title: 'Żetony', cap: 'To Twoja <b>kasa w grze</b> 💰<br>Każdy przy stole zaczyna z <b>taką samą</b> liczbą żetonów. Stawiasz je, żeby grać dalej, a kto wygra rozdanie, <b>zgarnia wszystkie</b> postawione żetony!' } },
      { card: { img: 'chip-d', title: 'Dealer', cap: 'Biały krążek z literą <b>D</b> pokazuje, kto jest <b>dealerem</b> w tym rozdaniu.<br>Dealer <b>nic nie płaci</b> na start, a po flopie mówi <b>ostatni</b>.<br>Po każdym rozdaniu krążek przechodzi do następnej osoby po lewej ↻' } },
      { card: { img: 'chip-sb', title: 'Small blind', cap: '<b>Niebieski</b> żeton dostaje osoba <b>zaraz po lewej</b> od dealera.<br>Musi dać <b>10</b> jeszcze <b>przed</b> zobaczeniem kart. To obowiązkowe!' } },
      { card: { img: 'chip-bb', title: 'Big blind', cap: '<b>Żółty</b> żeton dostaje <b>następna</b> osoba.<br>Daje <b>20</b>, czyli dwa razy więcej niż small blind.<br>Dzięki blindom w puli od razu coś jest, i jest o co grać!' } },
      { card: { img: 'coin', title: 'A nominały?', cap: 'W prawdziwym kasynie żetony mają różne kolory i <b>nominały</b> (np. 5, 25, 100).<br>Tutaj <b>nie musisz ich liczyć</b>: wybierasz akcję, np. <b>Sprawdzam</b>, a gra <b>sama</b> wystawia odpowiednią kwotę ✨' }, btn: 'Zobaczmy to przy stole →' },
      { text: 'Każdy ma na start <b>1000</b> <i class="coin"></i>, zobacz pod imionami 👀', btn: 'Dalej →' },
      { do: [['bet', 0, 50]], act: 0, text: 'Żetony stawiasz <b>przed sobą</b> na stole. Na przykład stawiasz <b>50</b>: żetony wyskakują przed Tobą, a Twoich 1000 robi się 950 👇' },
      { do: [['call', 1], ['call', 2], ['call', 3]], text: 'Inni, jeśli chcą <b>grać dalej</b>, muszą dać <b>tyle samo</b>, czyli też 50. To się nazywa <b>sprawdzanie</b>.' },
      { do: [['collect']], text: 'Na koniec rundy wszystkie żetony jadą na środek stołu. Ta kupka to <b>pula</b>: 4 × 50 = 200 <i class="coin"></i>' },
      { do: [['win', 0]], text: 'Kto wygra rozdanie (bo ma najlepszy układ albo bo wszyscy inni spasowali), <b>zgarnia całą pulę</b>! 🎉 Masz teraz 1150!' },
      { text: '<b>Po co to wszystko?</b> 🤔<br>• Żetony sprawiają, że <b>decyzje mają znaczenie</b>: z dobrymi kartami stawiasz więcej, a ze słabymi możesz odpuścić i nic nie tracisz.<br>• Kto straci wszystkie żetony, kończy grę.<br>• Mądre stawianie = wygrywanie! 💪',
        q: { prompt: 'Kto zgarnia pulę?', opts: ['Zwycięzca rozdania', 'Dealer', 'Każdy po równo'], a: 0,
          ok: 'Tak! Cała pula idzie do <b>zwycięzcy</b> 🏆', no: 'Pula idzie w całości do <b>zwycięzcy rozdania</b> 🏆' } },
      { end: true, text: 'Super! Teraz już wiesz, po co są żetony <i class="coin"></i><br>Ale <b>kto i kiedy</b> musi coś dorzucić? To zależy od tego, <b>gdzie siedzisz</b> przy stole. Zobaczmy na przykładach!' }
    ]
  };

  /* ---------- blefowanie ---------- */
  const BLUFF = [
    {
      id: 'blef', title: '😎 Mądry blef', dealer: 0, hero: '7c 2d', board: 'Kh 9h 4h',
      steps: [
        { text: '<b>Blef</b> to udawanie, że masz mocne karty, choć ich nie masz 😎<br>Jeśli inni Ci uwierzą i spasują, <b>wygrywasz pulę, nawet z niczym</b>!', btn: 'Pokaż! 😎' },
        { do: [['post', 1, 10], ['post', 2, 20], ['deal']], text: 'Jesteś dealerem, więc po flopie mówisz <b>ostatnia</b>. To idealne miejsce na blef! Bambek i Kleszcz płacą blindy.<br>Masz… <b>7♣ 2♦</b>. Najgorsze karty w pokerze 🙈' },
        { do: [['fold', 3], ['call', 0], ['call', 1], ['check', 2], ['collect']], text: 'Suzie pasuje. Ty, Bambek i Kleszcz dorównujecie do 20, żeby zobaczyć flop. Do puli!' },
        { do: [['flop']], banner: 'FLOP!', text: 'Flop: <b>K♥ 9♥ 4♥</b>. Trzy serduszka! Ty nic nie masz… ale <b>inni o tym nie wiedzą</b> 🤫' },
        { do: [['check', 1], ['check', 2]], text: 'Bambek czeka ✋, Kleszcz czeka ✋.<br>Kiedy ktoś czeka, często znaczy to: <b>nie mam nic wielkiego</b>.' },
        { act: 0, text: 'Mówisz ostatnia. Wszyscy czekali, a na stole leżą 3 serduszka…',
          q: { prompt: 'Co, jeśli postawisz?', opts: ['Stawiam 40: blef! 😎', 'Czekam ✋', 'All in 🔥'], a: 0,
            ok: 'Super blef! Wyglądasz, jakbyś miała <b>kolor</b> ♥. Inni czekali, więc pewnie są słabi, a przy trzech serduszkach na stole mało kto zaryzykuje.',
            no: 'Czekać też można, ale to <b>świetna okazja na blef</b>: inni czekali (są słabi), na stole straszne serduszka, a Ty mówisz ostatnia. All in to za dużo, bo blef ma być <b>mały i przekonujący</b>!',
            then: [['bet', 0, 40]] } },
        { do: [['fold', 1], ['fold', 2], ['collect'], ['win', 0]], text: 'Bambek pasuje… Kleszcz pasuje… <b>Wygrałaś z 7 i 2!</b> 🎉<br>I nikt nie zobaczy Twoich kart: gdy wszyscy spasują, <b>nie musisz ich pokazywać</b> 🤫' },
        { end: true, text: '<b>Kiedy blef ma sens?</b><br>✔ gdy inni <b>czekają</b> (wyglądają na słabych)<br>✔ gdy na stole leżą <b>straszne karty</b>: 3 w jednym kolorze, as, karty po kolei<br>✔ gdy masz <b>mało przeciwników</b> (1–2, nie 5!)<br>✔ gdy mówisz <b>ostatnia</b><br>❌ i <b>nie za często</b>, bo inni się połapią! 😉' }
      ]
    },
    {
      id: 'czytanie', title: '🕵️‍♀️ Czytanie innych', dealer: 2, hero: '9s 9d', board: 'Ad Qd Jc',
      steps: [
        { text: 'W pokerze patrzysz nie tylko na karty, ale też na <b>ludzi</b> 🕵️‍♀️<br>Jak grają <b>zwykle</b>? Co nagle <b>zmieniają</b>? To się nazywa <b>czytanie</b> przeciwników.', btn: 'Dalej →' },
        { text: 'Poznaj zwyczaje graczy przy stole:<br>😼 <b>Bambek</b> rzadko stawia. Gdy nagle stawia dużo, zwykle ma coś mocnego.<br>🐶 <b>Kleszcz</b> sprawdza prawie wszystko, przyczepia się jak kleszcz!<br>🐩 <b>Suzie</b> lubi podbijać i czasem blefuje.' },
        { do: [['post', 3, 10], ['post', 0, 20], ['deal']], text: 'Jesteś na big blindzie. Masz <b>parę dziewiątek</b>, nieźle!' },
        { do: [['call', 1], ['call', 2], ['call', 3], ['check', 0], ['collect']], text: 'Wszyscy dorównują do 20, a Ty czekasz. Do puli!' },
        { do: [['flop']], banner: 'FLOP!', text: 'Flop: <b>A♦ Q♦ J♣</b>. Same wysokie karty… a Twoje dziewiątki są małe 😬' },
        { do: [['check', 3], ['check', 0], ['bet', 1, 120]], act: 1, text: 'Suzie czeka, Ty czekasz… i nagle <b>Bambek stawia 120</b>! 😮<br>A przecież Bambek prawie nigdy nie stawia…' },
        { text: 'Hmm…',
          q: { prompt: 'Co to może znaczyć?', opts: ['Bambek pewnie ma mocne karty', 'Bambek blefuje', 'Nic to nie znaczy'], a: 0,
            ok: 'Tak! Ostrożny gracz, który <b>nagle stawia dużo</b>, zwykle ma coś mocnego, np. asa albo damę. <b>Zmiana zachowania</b> to ważna wskazówka!',
            no: 'Pamiętasz? Bambek <b>rzadko stawia</b>. Gdy ostrożny gracz nagle stawia dużo, zwykle ma <b>mocne karty</b>.' } },
        { do: [['call', 2]], act: 2, text: 'Kleszcz oczywiście <b>sprawdza</b>, bo on sprawdza wszystko 🐶 To nic nie mówi o jego kartach!' },
        { do: [['fold', 3]], act: 3, text: 'Suzie pasuje 🏳️' },
        { act: 0, text: 'Twoja kolej. Bambek pewnie ma coś mocnego, a na stole same wysokie karty. Ty masz parę 9.',
          q: { prompt: 'Co robisz?', opts: ['Pas 🏳️', 'Sprawdzam 120', 'Podbijam!'], a: 0,
            ok: 'Mądrze! Twoje dziewiątki przegrywają z każdym asem, damą czy waletem. Czytanie Bambka uratowało Ci żetony 💰',
            no: 'Ryzykownie! Bambek, który rzadko stawia, nagle daje 120, a na stole leżą A, Q i J. Twoje dziewiątki są tu słabe. Lepiej <b>spasować</b>.',
            then: [['fold', 0]] } },
        { end: true, text: '<b>Jak czytać innych?</b><br>👀 zapamiętuj, jak kto gra <b>zwykle</b><br>⚡ <b>zmiana</b> zachowania to sygnał: cichy gracz nagle stawia dużo = pewnie mocne karty<br>🐶 kto sprawdza wszystko, swoim sprawdzaniem <b>nic nie zdradza</b><br>🐩 kto często podbija, ten czasem blefuje' }
      ]
    },
    {
      id: 'twarz', title: '😐 Poker face', dealer: 1, hero: 'Ah Ad', board: '',
      steps: [
        { text: 'Inni też próbują <b>czytać Ciebie</b>! 👀<br>Dlatego musisz być jak kot w ciemnych okularach: <b>spokojna i nieprzewidywalna</b> 😎', btn: 'Dalej →' },
        { do: [['post', 2, 10], ['post', 3, 20], ['deal']], text: 'Rozdajemy… Masz <b>DWA ASY</b>!!! 🔥🔥' },
        { text: 'Wszyscy patrzą na Ciebie…',
          q: { prompt: 'Jak zareagujesz?', opts: ['😐 Spokojna mina, jakby nic', '😍 Wielki uśmiech i piszczenie', '😰 Udaję przerażenie', '🎭 Gadam: „Łaaał, no to macie pozamiatane!”'], a: [0, 2, 3],
            fb: [
              'Tak! <b>Poker face</b>: zawsze ta sama, spokojna mina, czy masz asy, czy 7 i 2. Nikt nic nie wyczyta 😎<br>Inny dobry sposób to <b>aktorstwo</b> 🎭',
              'Prawdziwy, radosny uśmiech od razu zdradza, że masz coś super 😍 Wszyscy spasują i wygrasz malutką pulę. Lepiej <b>spokojna mina</b> albo <b>aktorstwo</b> 🎭',
              'Też dobrze! 🎭 Udawane przerażenie to sprytna gra: inni <b>nie wiedzą</b>, czy naprawdę jest źle, czy tylko udajesz. Działa najlepiej, gdy czasem robisz to samo ze słabymi kartami.',
              'Też dobrze! 🎭 Gadanie przy stole to stara sztuczka. Takie „Łaaał, pozamiatane!” brzmi jak blef, więc ktoś może sprawdzić, a Ty masz asy 😼 Działa, gdy czasem mówisz tak samo ze słabymi kartami.'
            ] } },
        { act: 0, text: 'Wyobraź sobie, że zwykle, gdy masz dobre karty, podbijasz do 60.',
          q: { prompt: 'Ile postawisz teraz, z asami?', opts: ['Tak jak zwykle: podbijam do 60', 'All in, żeby na pewno wygrać!', 'Tylko sprawdzam 20, żeby nikt się nie domyślił'], a: 0,
            ok: 'Świetnie! Stawiaj <b>podobnie</b> z różnymi kartami, wtedy Twoja stawka nic nie zdradza. All in z asami wystraszy wszystkich i pula będzie malutka.',
            no: 'Najlepiej grać <b>tak jak zwykle</b>. Nagłe all in krzyczy: MAM COŚ SUPER! A samo sprawdzanie z asami to marnowanie super kart.',
            then: [['bet', 0, 60]] } },
        { do: [['call', 1], ['fold', 2], ['call', 3], ['collect']], text: 'Bambek sprawdza, Kleszcz pasuje, Suzie dopłaca 40. <b>Nikt nie wie, że masz asy</b> 🤫 A pula urosła!' },
        { text: 'Ostatnia sztuczka: <b>nieprzewidywalność</b> 🎲',
          q: { prompt: 'Co jest lepsze?', opts: ['Czasem stawiam ze słabymi kartami, a czasem czekam z mocnymi', 'Zawsze stawiam tylko z mocnymi kartami'], a: 0,
            ok: 'Tak! Jeśli stawiasz <b>tylko</b> z mocnymi kartami, inni szybko się połapią i będą pasować. Trochę <b>mieszaj</b>, a nikt Cię nie rozgryzie 😼',
            no: 'Jeśli zawsze stawiasz tylko z mocnymi kartami, <b>łatwo Cię przeczytać</b>: inni spasują za każdym razem, gdy postawisz. Trzeba trochę <b>mieszać</b>!' } },
        { end: true, text: '<b>Bądź kotem w okularach 😎</b><br>😐 spokojna mina albo 🎭 aktorstwo, ale zawsze z różnymi kartami<br><i class="coin"></i> podobne stawki z różnymi kartami<br>⏱️ myśl zawsze podobnie długo, nie odpowiadaj błyskawicznie tylko z super kartami<br>🎲 czasem zaskocz: mały blef albo czekanie z mocną ręką' }
      ]
    }
  ];
  const SETS = { bets: POS, bluff: BLUFF, intro: [CHIPS_INTRO] };

  /* ---------- silnik stanu ---------- */
  const role = (sc, seat) => {
    const d = sc.dealer;
    if (d < 0) return '';
    if (seat === d) return 'D';
    if (seat === (d + 1) % 4) return 'MC';
    if (seat === (d + 2) % 4) return 'DC';
    return '';
  };
  function init() { return { chips: [1000, 1000, 1000, 1000], bet: [0, 0, 0, 0], pot: 0, folded: [], last: ['', '', '', ''], dealt: false, board: 0, winner: -1 }; }
  function apply(st, acts, sc) {
    const s = JSON.parse(JSON.stringify(st));
    for (const [t, seat, amt] of acts || []) {
      const max = Math.max(...s.bet);
      if (t === 'post') { s.chips[seat] -= amt; s.bet[seat] += amt; s.last[seat] = (role(sc, seat) === 'MC' ? 'Small blind ' : 'Big blind ') + amt; }
      if (t === 'call') { const d = max - s.bet[seat]; s.chips[seat] -= d; s.bet[seat] += d; s.last[seat] = s.bet[seat] > d && d > 0 ? `Dopłaca ${d}` : `Sprawdzam ${d}`; }
      if (t === 'check') s.last[seat] = 'Czekam ✋';
      if (t === 'bet') { const d = amt - s.bet[seat]; s.chips[seat] -= d; s.bet[seat] = amt; s.last[seat] = max === 0 ? `Stawiam ${amt}` : `Podbijam do ${amt}`; }
      if (t === 'fold') { s.folded.push(seat); s.last[seat] = 'Pas 🏳️'; }
      if (t === 'collect') { s.pot += s.bet.reduce((a, b) => a + b, 0); s.bet = [0, 0, 0, 0]; s.last = s.last.map((l, i) => s.folded.includes(i) ? l : ''); }
      if (t === 'deal') s.dealt = true;
      if (t === 'flop') s.board = 3;
      if (t === 'win') { s.chips[seat] += s.pot; s.pot = 0; s.winner = seat; }
    }
    return s;
  }
  Object.values(SETS).flat().forEach(sc => {
    let st = init();
    sc.steps.forEach(step => {
      step.pre = apply(st, step.do, sc);
      step.post = step.q ? apply(step.pre, step.q.then, sc) : step.pre;
      st = step.post;
    });
  });

  /* ---------- losowanie ---------- */
  const key = set => 'dzidzia-' + set + '-seen';
  const seenGet = set => { try { return JSON.parse(localStorage.getItem(key(set)) || '[]'); } catch (e) { return []; } };
  function pick(set) {
    const L = SETS[set], seen = seenGet(set);
    let pool = L.map((_, i) => i).filter(i => !seen.includes(i));
    if (!pool.length) pool = L.map((_, i) => i).filter(i => i !== seen[seen.length - 1]);
    if (!pool.length) pool = [0];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function mark(set, i) {
    try { let seen = seenGet(set); if (!seen.includes(i)) seen.push(i); if (seen.length >= SETS[set].length) seen = [i]; localStorage.setItem(key(set), JSON.stringify(seen)); } catch (e) { }
  }

  /* ---------- widok ---------- */
  let S = null, prevShown = null;
  const sc = () => SETS[S.set][S.sc], step = () => sc().steps[S.i];
  function start(lesson, i, set = 'bets') {
    if (i === undefined) i = pick(set);
    mark(set, i);
    S = { lesson, sc: i, set, i: 0, ans: null, anim: null };
    prevShown = init();
    render();
  }
  function shown() { const s = step(); return s.q && S.ans !== null ? s.post : s.pre; }

  const badge = r => r ? `<span class="rchip">${icon('chip-' + (r === 'D' ? 'd' : r === 'MC' ? 'sb' : 'bb'))}${r === 'D' ? 'Dealer' : r === 'MC' ? 'Small blind' : 'Big blind'}</span>` : '';
  function betHTML(st, seat) {
    if (!st.bet[seat]) return '<div class="chipbet empty">&nbsp;</div>';
    const changed = prevShown && prevShown.bet[seat] !== st.bet[seat];
    return `<div class="chipbet${changed ? ' pop' : ''}"><i class="coin"></i> ${st.bet[seat]}</div>`;
  }
  function oppHTML(st, seat) {
    const s = step(), folded = st.folded.includes(seat);
    const cards = st.dealt ? [0, 1].map(k => `<span class="cw ${S.anim === 'deal' ? 'deal-in' : ''}" style="animation-delay:${(k * 4 + seat) * 0.12}s">${P.cardHTML(null, { back: true })}</span>`).join('') : sc().dealer < 0 ? '' : '<span class="card slot"></span><span class="card slot"></span>';
    const cls = ['opp', s.act === seat ? 'turn' : '', folded ? 'folded' : '', st.winner === seat ? 'win' : ''].join(' ');
    return `<div class="${cls}"><div class="ohead"><span class="av">${WHO[seat][1]}</span><span class="nm">${WHO[seat][0]}</span></div>
      <div class="roleline">${badge(role(sc(), seat)) || '&nbsp;'}</div>
      <div class="cards">${cards}</div><div class="ch"><i class="coin"></i> ${st.chips[seat]}</div>${betHTML(st, seat)}
      <div class="last">${st.last[seat] || '&nbsp;'}</div></div>`;
  }

  function render(keep = false) {
    const s = step(), st = shown(), n = sc().steps.length;
    const hero = cs(sc().hero), board = sc().board ? cs(sc().board) : [];
    const mine = st.dealt
      ? hero.map((c, k) => `<span class="cw ${S.anim === 'deal' ? 'deal-in' : ''}" style="animation-delay:${(k * 4) * 0.12}s">${P.cardHTML(c)}</span>`).join('')
      : sc().dealer < 0 ? '' : '<span class="card slot"></span><span class="card slot"></span>';
    const boardHTML = [0, 1, 2, 3, 4].map(k => k < st.board
      ? `<span class="cw ${S.anim === 'flop' ? 'flip-in' : ''}" style="animation-delay:${k * 0.4}s">${P.cardHTML(board[k])}</span>`
      : '<span class="card slot"></span>').join('');
    const potPop = prevShown && prevShown.pot !== st.pot ? ' pop' : '';

    // pytanie zostaje w dymku, a główny przycisk siedzi w przyklejonym pasku na dole (zamiast menu)
    let ctrl = '', dock;
    if (s.q) {
      ctrl = `<div class="gq"><div class="gqp">${s.q.prompt}</div><div class="gopts">${s.q.opts.map((o, k) => {
        const cls = S.ans === null ? '' : good(s.q, k) && (k === S.ans || !good(s.q, S.ans)) ? ' right' : k === S.ans ? ' wrong' : '';
        return `<button class="opt${cls}" ${S.ans !== null ? 'disabled' : ''} onclick="Bets.answer(${k})">${o}</button>`;
      }).join('')}</div>
      ${S.ans !== null ? `<div class="feedback ${good(s.q, S.ans) ? 'ok' : 'bad'}"><div>${fbText(s.q, S.ans)}</div></div>` : ''}</div>`;
      dock = S.ans !== null ? `<button class="btn wide" onclick="Bets.next()">Dalej</button>` : '<div class="dock-hint">Wybierz odpowiedź ↑</div>';
    } else if (s.end) {
      dock = S.set === 'intro'
        ? `<button class="btn wide" onclick="Bets.start(${S.lesson})">Zagrajmy! Losuj miejsce 🎲</button>`
        : `<div class="gend"><button class="btn ghost" onclick="App.quiz(${S.lesson})">Quiz ✏️</button><button class="btn" onclick="Bets.start(${S.lesson}, undefined, '${S.set}')">${S.set === 'bluff' ? 'Następna historia' : 'Inne miejsce'}</button></div>`;
    } else dock = `<button class="btn wide" onclick="Bets.next()">${(s.btn || 'Dalej').replace(/\s*→$/, '')}</button>`;
    dock = `<div class="gdock">${dock}</div>`;

    const txt = x => String(x).replace(/[♠♥♦♣](?!︎)/g, m => m + '︎');
    if (s.card) {
      App.go(() => {
        document.getElementById('app').innerHTML = `
        <div class="table-screen guide bets">
          <div class="ghead"><button class="backbtn" onclick="App.home()">← Lekcje</button><span class="gstep">krok ${S.i + 1}/${n}</span></div>
          <div class="introcard">${ICONS[s.card.img] ? icon(s.card.img, 'ic-img') : `<img class="ic-img" src="icons/${s.card.img}.svg" alt="">`}<div class="ic-title">${s.card.title}</div><div class="ic-cap">${s.card.cap}</div></div>
          ${dock}
        </div>`;
      }, 'tablemode'); App.teach();
      prevShown = st; S.anim = null;
      return;
    }
    App.go(() => {
      document.getElementById('app').innerHTML = txt(`
      <div class="table-screen guide bets">
        <div class="ghead"><button class="backbtn" onclick="App.home()">← Lekcje</button><span class="gstep">krok ${S.i + 1}/${n}</span></div>
        <div class="gtitle">${sc().icon ? icon(sc().icon, 'ichip big') : ''}${sc().title}</div>
        <div class="opps">${[1, 2, 3].map(i => oppHTML(st, i)).join('')}</div>
        <div class="rail"><div class="felt">
          ${s.banner ? `<div class="banner ${S.anim === 'flop' ? 'pop' : ''}">${s.banner}</div>` : ''}
          ${st.board ? `<div class="board">${boardHTML}</div>` : ''}
          <div class="pot big${potPop}">Pula: <b>${st.pot}</b> <i class="coin"></i></div>
        </div></div>
        <div class="me${s.act === 0 ? ' turn' : ''}${st.folded.includes(0) ? ' folded' : ''}">
          <div class="mycards">${mine}</div>
          <div class="myinfo"><div class="nm">💖 Dzidziunia</div><div class="roleline">${badge(role(sc(), 0)) || (sc().dealer < 0 ? '' : '<span class="rb none">Bez roli</span>')}</div>
            <div class="ch"><i class="coin"></i> ${st.chips[0]}</div>${betHTML(st, 0)}<div class="last">${st.last[0] || '&nbsp;'}</div></div>
        </div>
        <div class="narr"><div class="ntext">🐾 ${s.text}</div>${ctrl}</div>
        ${dock}
      </div>`);
    }, 'tablemode', keep);
    App.teach(keep);
    if (prevShown) {
      if (st.winner >= 0 && prevShown.winner !== st.winner) Sound.play('cash', 0.1);
      else if (st.pot !== prevShown.pot || st.bet.some((b, k) => b !== prevShown.bet[k])) Sound.play('chip', 0.05);
      if (st.dealt && !prevShown.dealt) Sound.many('deal', 8, 0.12);
      if (st.board > prevShown.board) Sound.many('flip', st.board - prevShown.board, 0.4, 0.05);
      if (st.folded.length > prevShown.folded.length) Sound.play('fold');
    }
    prevShown = st; S.anim = null;
    if (keep) requestAnimationFrame(() => { const el = document.querySelector('.narr'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'end' }); });
  }

  const good = (q, k) => Array.isArray(q.a) ? q.a.includes(k) : k === q.a;
  const fbText = (q, k) => (q.fb && q.fb[k]) || (good(q, k) ? q.ok : q.no);
  function answer(k) {
    if (S.ans !== null) return;
    S.ans = k;
    Sound.play(good(step().q, k) ? 'ok' : 'bad');
    render(true);
    App.pet(good(step().q, k));
  }
  function next() {
    S.i++; S.ans = null;
    const acts = (step().do || []).map(a => a[0]);
    S.anim = acts.includes('deal') ? 'deal' : acts.includes('flop') ? 'flop' : null;
    render(true);
  }

  return { start, answer, next, _sets: SETS };
})();
