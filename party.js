/* Úvod: PARTY. Klik na červené kolečko v liště okna: web přejde do večerního režimu, monitor zmizí, v okně vyjede DJ pult
   s gramofony a přehrávači, za ním LED obrazovka „DJ CLARIX“, shora pomalu sjede disko koule a začne hrát hudba. Web zůstává vidět.
   Ostatní světla si návštěvník zapíná sám na světelném pultu dole (20 typů). Všechna světla svítí shora (z konstrukce nebo z koule). Konstrukce se světly pomalu sjede shora,
   jakmile zapne první světlo, které na ní visí. Ukončení: tlačítko v pultu, Esc nebo znovu červené kolečko.
   Světla se kreslí do jednoho plátna: kužely jsou měkké a procházejí mlhou (textura mlhy je „prořezává“), lasery mají záři,
   na údery basy (Web Audio analyzátor) se mění barvy a vzorce. Hudba: PISNICKA (načítá se až po kliknutí). */
(() => {
  const root = document.getElementById('u3'), tlac = document.querySelector('.u3__tl i'), page = document.querySelector('.u3__page');
  if (!root || !tlac || !page) return;
  const PISNICKA = 'audio/one-more-time.mp3?v=2', DOBA = 60 / 123;
  const KLID = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = () => document.documentElement.lang === 'en';
  // [cz, en, barva tečky, visí na konstrukci]
  const TYPY = [
    ['Disko koule', 'Mirror ball', '#fff'], ['Otočné hlavy', 'Moving heads', '#ff4fd8', 1], ['Zelený laser', 'Green laser', '#2bff88', 1], ['Červený laser', 'Red laser', '#ff3b3b', 1],
    ['Modrý laser', 'Blue laser', '#4d7dff'], ['Stroboskop', 'Strobe', '#fff', 1], ['Barevné reflektory', 'Colour wash', '#ff8a2b', 1], ['LED pás', 'LED strip', '#7b2bff', 1],
    ['Blindery', 'Blinders', '#ffc56b', 1], ['Skenery', 'Scanners', '#2be4ff', 1], ['UV světlo', 'UV light', '#8a3cff'], ['Mlha', 'Haze', '#cfd3ff'],
    ['Jiskry', 'Sparks', '#ffb547'], ['Konfety', 'Confetti', '#ff2bd6'], ['Spot na DJe', 'DJ spot', '#fff'], ['Reflektory na pódium', 'Stage spots', '#2bffd0'],
    ['LED obrazovka', 'LED wall', '#ff1fb8'], ['Blikání do rytmu', 'Beat flash', '#ffe62b'], ['Laserová show', 'Laser show', '#ff4fd8'], ['Majáky', 'Beacons', '#ff7a1a', 1]];
  const PALETY = [['#ff2bd6', '#7b2bff'], ['#2be4ff', '#2b6bff'], ['#ff3b6b', '#ffb02b'], ['#7b2bff', '#2be4ff'], ['#2bff88', '#2be4ff'], ['#ff2bd6', '#ffe62b']];
  // světla na konstrukci zleva doprava (x v podílu šířky)
  const RADA = ['lz', 'mh', 'sc', 'mh', 'st', 'mh', 'sc', 'mj', 'mh', 'lz', 'mh', 'bl', 'par', 'bl', 'mh', 'lz', 'mh', 'mj', 'sc', 'mh', 'st', 'mh', 'sc', 'mh', 'lz'];   // uprostřed visí koule
  const FIX = RADA.map((t, i) => ({ t, i, x: .03 + .94 * i / (RADA.length - 1) }));
  const malo = f => innerWidth >= 700 || f.i % 2 === 0;                     // na mobilu svítí jen každé druhé světlo, ať to není bílá stěna
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const R = (a, b) => a + Math.random() * (b - a);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const BILA = [255, 255, 255];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a < 0 ? 0 : a})`;
  let P = null;

  tlac.addEventListener('click', e => { e.stopPropagation(); P ? stop() : start(); });

  /* textura mlhy: měkké chuchvalce, vodorovně navazující (dá se posouvat donekonečna) */
  function mlhaTextura() {
    const W = 320, H = 200, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 70; n++) { const x = R(0, W), y = R(0, H), r = R(18, 64), a = R(.06, .2);
      for (const dx of [-W, 0, W]) { const rg = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); rg.addColorStop(0, `rgba(255,255,255,${a})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(x + dx - r, y - r, r * 2, r * 2); } }
    return c;
  }
  /* bod se září (odlesky koule, jiskry, čočky světel); hotové body se pamatují */
  const BODY = new Map();
  function tecka(barva, r) {
    const k = barva.join() + '/' + r; let c = BODY.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = r * 2; const g = c.getContext('2d'), rg = g.createRadialGradient(r, r, 0, r, r, r);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.18, rgba(barva, .9)); rg.addColorStop(1, rgba(barva, 0)); g.fillStyle = rg; g.fillRect(0, 0, r * 2, r * 2);
    BODY.set(k, c); return c;
  }

  function start() {
    const lampa = document.querySelector('.u3__lamp'), bylTma = root.classList.contains('is-lamp');
    if (!bylTma && lampa) lampa.click();
    const pt = el('div', 'pt'), cv = el('canvas', 'pt__cv'), ctx = cv.getContext('2d');
    const vr = document.createElement('canvas'), vc = vr.getContext('2d');            // vrstva kuželů (poloviční rozlišení: měkčí a rychlejší)
    const MLHA = mlhaTextura(), VZOR = vc.createPattern(MLHA, 'repeat');
    const truss = el('div', 'pt__truss', '<i class="pt__ledpas"></i>');
    FIX.forEach(f => { f.el = el('span', 'pt__f pt__f--' + f.t, f.t === 'mh' || f.t === 'sc' ? '<b></b>' : ''); f.el.style.left = (f.x * 100) + '%'; f.hl = f.el.firstChild; truss.append(f.el); });
    const BARVY = ['#ff2bd6', '#7b2bff', '#2be4ff', '#2bff88', '#ffe62b', '#ff4b2b', '#ffffff'];
    const konfety = Array.from({ length: 40 }, (_, i) => `<span style="left:${R(0, 100).toFixed(1)}%;--c:${BARVY[i % 7]};--x:${R(-140, 140).toFixed(0)}px;--d:${R(3.5, 7).toFixed(2)}s;--z:${(-R(0, 7)).toFixed(2)}s"></span>`).join('');
    const koule = el('div', 'pt__koule', '<i></i><b></b>'), kouleB = koule.querySelector('b');
    pt.append(el('div', 'pt__tma'), cv, el('div', 'pt__konfety', konfety), truss, koule);

    // pódium v okně
    const st = el('div', 'pt-st'); st.style.setProperty('--bpm', DOBA.toFixed(3) + 's');
    const eq = Array.from({ length: 28 }, () => `<i style="--h:${R(.25, 1).toFixed(2)};--d:${R(.18, .5).toFixed(2)}s;--z:${(-R(0, .5)).toFixed(2)}s"></i>`).join('');
    /* DJ: tělo, hlava se sluchátky a ruce jsou zvlášť, hýbe s nimi snimek() do rytmu basů */
    const dj = '<svg viewBox="0 0 200 200" aria-hidden="true"><g class="dj-telo"><g fill="#07070d"><path d="M34 200C34 152 58 122 100 120c42 2 66 32 66 80z"/></g>'
      + '<g class="dj-ruka-l"><path d="M54 146L30 180" stroke="#07070d" stroke-width="17" stroke-linecap="round"/></g>'
      + '<g class="dj-ruka-p"><path d="M150 142L186 70" stroke="#07070d" stroke-width="17" stroke-linecap="round"/><circle cx="187" cy="64" r="11" fill="#07070d"/></g>'
      + '<g class="dj-hlava"><circle cx="100" cy="86" r="29" fill="#07070d"/><path d="M69 88a31 31 0 0 1 62 0" fill="none" stroke="#1c1d26" stroke-width="8"/><rect x="60" y="78" width="14" height="26" rx="6" fill="#1c1d26"/><rect x="126" y="78" width="14" height="26" rx="6" fill="#1c1d26"/></g></g></svg>';
    /* go-go tanečnice: silueta s rukama, nohama a hlavou zvlášť (tančí v CSS do tempa písničky) */
    const tanecnice = '<svg viewBox="0 0 140 280" aria-hidden="true"><g class="tn-tel" fill="#07070d" stroke="#07070d" stroke-linecap="round" stroke-linejoin="round">'
      + '<g class="tn-noha tn-l"><path d="M63 150L57 206L55 264" fill="none" stroke-width="11"/></g><g class="tn-noha tn-p"><path d="M77 150L83 206L87 264" fill="none" stroke-width="11"/></g>'
      + '<path d="M58 64Q70 58 82 64L80 100Q70 107 60 100Z"/><path d="M60 97L80 97L93 156L47 156Z"/>'
      + '<g class="tn-ruka tn-l"><path d="M60 70L42 46L36 18" fill="none" stroke-width="8"/></g><g class="tn-ruka tn-p"><path d="M80 70L101 90L113 68" fill="none" stroke-width="8"/></g>'
      + '<g class="tn-hlava"><circle cx="70" cy="47" r="11"/><path d="M77 40Q97 44 90 76" fill="none" stroke-width="6"/></g></g></svg>';
    const gogo = s => `<div class="pt-gogo pt-gogo--${s}"><i class="pt-podium"></i><i class="pt-tyc"></i><div class="pt-tan">${tanecnice}</div></div>`;
    st.innerHTML = `<div class="pt-led"><i class="blesk"></i><b>DJ CLARIX</b><div class="pt-eq">${eq}</div></div>`;
    const booth = el('div', 'pt-booth', `${gogo('l')}${gogo('p')}<div class="pt-dj">${dj}</div>
      <div class="pt-pult"><div class="pt-pult__deska"><span class="pt-gr"><i></i></span><span class="pt-cdj"><i></i></span><span class="pt-mix"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><b></b><b></b></span><span class="pt-cdj"><i></i></span><span class="pt-gr"><i></i></span></div><div class="pt-pult__cel"><b>CLARIX</b></div></div>`);
    page.append(st);

    // světelný pult
    const on = TYPY.map(() => false);
    const panel = el('div', 'pt__panel'), sw = el('div', 'pt__sw'), ctl = el('div', 'pt__ctl'), rad = el('div');
    panel.append(el('h3', '', en() ? 'Light desk' : 'Světelný pult'), sw, ctl);
    const B = TYPY.map(([cz, eng, c], i) => { const b = el('button', '', `<i></i><span>${en() ? eng : cz}</span>`); b.type = 'button'; b.style.setProperty('--c', c);
      b.addEventListener('click', () => prepni(i, !on[i])); sw.append(b); return b; });
    const prepni = (i, z) => { on[i] = z; B[i].setAttribute('aria-pressed', z); pt.classList.toggle('v' + (i + 1), !z); st.classList.toggle('v' + (i + 1), !z); if (z && TYPY[i][3]) pt.classList.add('is-sv'); };
    TYPY.forEach((_, i) => prepni(i, i === 0 || i === 16));                    // na začátku jen koule a LED obrazovka s DJem
    const tl = (t, c, f, kam) => { const b = el('button', c, t); b.type = 'button'; b.addEventListener('click', f); kam.append(b); };
    tl(en() ? 'All on' : 'Vše zapnout', '', () => TYPY.forEach((_, i) => prepni(i, true)), rad);
    tl(en() ? 'All off' : 'Vše vypnout', '', () => TYPY.forEach((_, i) => prepni(i, false)), rad);
    ctl.append(rad); tl(en() ? 'End the party' : 'Ukončit party', 'konec', stop, ctl);
    pt.append(booth, panel);
    const DJ = ['dj-telo', 'dj-hlava', 'dj-ruka-l', 'dj-ruka-p'].map(c => booth.querySelector('.' + c)), EQ = [...st.querySelectorAll('.pt-eq i')];
    const tanec = setTimeout(() => booth.classList.add('is-gogo'), 3500);    // jak se písnička rozjede, vyjedou tyče a přijdou tanečnice

    document.body.append(pt); void pt.offsetWidth; pt.classList.add('is-on'); root.classList.add('is-party'); document.documentElement.classList.add('is-party');

    // hudba + analyzátor basů
    const audio = new Audio(PISNICKA); let ac = null, an = null, gain = null, data = null;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaElementSource(audio); gain = ac.createGain(); an = ac.createAnalyser();
      an.fftSize = 512; an.smoothingTimeConstant = .5; src.connect(gain); gain.connect(an); an.connect(ac.destination); data = new Uint8Array(an.frequencyBinCount); ac.resume(); } catch (e) { ac = an = gain = null; }
    audio.volume = .85; audio.play().catch(() => {}); audio.addEventListener('ended', stop);

    // stav show
    let jas = 1, W = 0, H = 0, raf = 0, t = 0, last = performance.now(), bas = 0, prumer = .3, kick = 0, posledni = -1, udery = 0, pal = 0, palK = 1, strob = 0, blind = 0, vzor = 0;
    let barvaA = hex(PALETY[0][0]), barvaB = hex(PALETY[0][1]), cilA = barvaA, cilB = barvaB;
    const jiskry = [];
    const odlesky = Array.from({ length: 150 }, () => ({ lon: R(0, Math.PI * 2), lat: R(-1.1, 1.1), r: R(.5, 1.15), c: Math.random() < .8 ? -1 : Math.floor(R(0, 6)) }));
    const velikost = () => { booth.style.bottom = (panel.offsetHeight + 16) + 'px'; W = innerWidth; H = innerHeight; cv.width = W; cv.height = H; vr.width = Math.ceil(W / 2); vr.height = Math.ceil(H / 2); };
    velikost(); addEventListener('resize', velikost);

    function uder() {
      udery++; kick = 1; posledni = t;
      if (on[5] && !KLID) strob = 1;
      if (udery % 8 === 0) { pal = (pal + 1) % PALETY.length; cilA = hex(PALETY[pal][0]); cilB = hex(PALETY[pal][1]); palK = 0; vzor = (vzor + 1) % 4; }
      if (on[8] && udery % 16 === 15 && !KLID) blind = 1;
    }

    /* měkký kužel: tři vrstvy (okraj je měkký, jádro jasnější), slábne do dálky */
    function kuzel(g, x, y, ang, sir, del, c, a) {
      const dx = Math.sin(ang), dy = Math.cos(ang), px = dy, py = -dx;
      const rg = g.createRadialGradient(x, y, 0, x, y, del); rg.addColorStop(0, rgba(c, a)); rg.addColorStop(.35, rgba(c, a * .45)); rg.addColorStop(1, rgba(c, 0)); g.fillStyle = rg;
      for (const k of [1, .55, .22]) { const w = Math.tan(sir * k) * del, w0 = 3 + 3 * k;
        g.globalAlpha = .62; g.beginPath(); g.moveTo(x + px * w0, y + py * w0); g.lineTo(x + dx * del + px * w, y + dy * del + py * w); g.lineTo(x + dx * del - px * w, y + dy * del - py * w); g.lineTo(x - px * w0, y - py * w0); g.fill(); }
      g.globalAlpha = 1;
    }
    /* laser: tenké bílé jádro, kolem barevná záře, slábne se vzdáleností */
    /* laserový vějíř: všechny paprsky z jednoho bodu jedním tahem (rychlé i při stovkách paprsků); tenké bílé jádro, barevná záře,
       slábnou se vzdáleností (kruhový přechod od zdroje) */
    function vejir(x, y, uhly, c, a) {
      if (!uhly.length) return;
      const L = Math.hypot(W, H) * 1.2, jadro = mix(c, BILA, .55);
      ctx.beginPath(); for (const u of uhly) { ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(u) * L, y + Math.cos(u) * L); }
      const lg = ctx.createRadialGradient(x, y, 0, x, y, L * .8); lg.addColorStop(0, rgba(c, a)); lg.addColorStop(.45, rgba(c, a * .3)); lg.addColorStop(1, rgba(c, 0));
      ctx.strokeStyle = lg; ctx.globalAlpha = .09; ctx.lineWidth = 26; ctx.stroke(); ctx.globalAlpha = .18; ctx.lineWidth = 10; ctx.stroke(); ctx.globalAlpha = .4; ctx.lineWidth = 4; ctx.stroke();
      const jg = ctx.createRadialGradient(x, y, 0, x, y, L * .75); jg.addColorStop(0, rgba(jadro, a)); jg.addColorStop(.4, rgba(c, a * .45)); jg.addColorStop(1, rgba(c, 0));
      ctx.strokeStyle = jg; ctx.globalAlpha = .95; ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1;
    }
    const cocka = (x, y, c, a, r) => { if (a <= .02) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(tecka(c, r), x - r, y - r); ctx.globalAlpha = 1; };
    
    function snimek(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      // basy z hudby; když analyzátor nic nedává, jede metronom
      let b = 0;
      if (an && !audio.paused) { an.getByteFrequencyData(data); for (let i = 1; i < 7; i++) b += data[i]; b /= 6 * 255; }
      if (b > 0) { bas = b; prumer += (b - prumer) * .04; if (b > prumer * 1.12 && b > .5 && t - posledni > .28) uder(); }
      else { bas = .55 + .35 * Math.max(0, Math.cos((t % DOBA) / DOBA * Math.PI * 2)); if (t - posledni >= DOBA) uder(); }
      kick *= Math.pow(.02, dt); strob *= Math.pow(.0005, dt); blind *= Math.pow(.03, dt);
      if (palK < 1) { palK = Math.min(1, palK + dt * 1.5); barvaA = mix(barvaA, cilA, palK); barvaB = mix(barvaB, cilB, palK); }
      const energie = .55 + .45 * kick;

      const tr = truss.getBoundingClientRect(), T = tr.top, oy = T + 44, kr = kouleB.getBoundingClientRect(), kx = kr.left + kr.width / 2, ky = kr.top + kr.height / 2;
      const pg = page.getBoundingClientRect();
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      vc.setTransform(1, 0, 0, 1, 0, 0); vc.globalCompositeOperation = 'source-over'; vc.clearRect(0, 0, vr.width, vr.height); vc.setTransform(.5, 0, 0, .5, 0, 0); vc.globalCompositeOperation = 'lighter';
      const naKonstrukci = tr.bottom > 0;

      // 11 UV
      if (on[10]) { ctx.fillStyle = 'rgba(80,20,220,.2)'; ctx.fillRect(0, 0, W, H); }
      // 7 barevné reflektory: velké měkké skvrny, pomalu putují
      if (on[6]) for (let i = 0; i < 4; i++) { const x = W * (.5 + .42 * Math.sin(t * .13 + i * 1.7)), y = H * (.55 + .3 * Math.cos(t * .11 + i * 2.3)), r = Math.max(W, H) * .38, c = i % 2 ? barvaB : barvaA;
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, rgba(c, .3 * energie)); rg.addColorStop(1, rgba(c, 0)); ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

      if (naKonstrukci) {
        // 2 otočné hlavy: široké kužely, plynule krouží, barva podle palety
        // hlava se natáčí stejně jako paprsek (i když je typ vypnutý, hlavy pomalu „dýchají“)
        FIX.filter(f => f.t === 'mh' && malo(f)).forEach((f, i, a) => { const k = i / (a.length - 1) * 2 - 1, x = f.x * W;
          const v = vzor % 4, ang = v === 0 ? -k * .45 + .28 * Math.sin(t * .8 + (i % 2) * Math.PI) : v === 1 ? .6 * Math.sin(t * 1.1 + i * .7) : v === 2 ? (i % 2 ? 1 : -1) * (.25 + .3 * Math.sin(t * 1.4)) : -k * .1 + .5 * Math.sin(t * .6 + k * 2);
          f.hl.style.transform = `rotate(${(-ang).toFixed(3)}rad)`;
          if (!on[1]) return;
          const px = x, py = T + 36, ox = px + Math.sin(ang) * 18, oy2 = py + Math.cos(ang) * 18, c = i % 2 ? barvaB : barvaA;
          kuzel(vc, ox, oy2, ang, .055, H * 1.2, mix(c, BILA, .35), 1.1 * energie); kuzel(vc, ox, oy2, ang, .012, H * 1.2, BILA, .3 * energie); cocka(ox, oy2, mix(c, BILA, .5), 1, 24); });
        // 10 skenery: úzké ostré paprsky, zrcadlově, přeskakují do rytmu
        if (on[9]) FIX.filter(f => f.t === 'sc' && malo(f)).forEach((f, i) => { const x = f.x * W, strana = f.x < .5 ? 1 : -1;
          const krok = Math.floor(udery / 2) % 4, ang = [.25, .6, -.2, .9][krok] * strana + .12 * Math.sin(t * 3 + i); f.hl.style.transform = `rotate(${(-ang).toFixed(3)}rad)`;
          kuzel(vc, x + Math.sin(ang) * 14, T + 36 + Math.cos(ang) * 14, ang, .022, H * 1.15, mix(barvaB, BILA, .4), 1); cocka(x + Math.sin(ang) * 14, T + 36 + Math.cos(ang) * 14, [200, 240, 255], 1, 14); });
        // 20 majáky: dvojitý otáčivý paprsek
        if (on[19]) FIX.filter(f => f.t === 'mj').forEach((f, i) => { const x = f.x * W, a = t * 4.2 + i * 1.3, c = [255, 122, 26];
          for (const p of [0, Math.PI]) { const ang = a + p, vid = Math.cos(ang); if (vid > -.2) kuzel(vc, x, oy, ang, .16, Math.min(W, H) * .8, c, .9 * (vid + .2)); }
          cocka(x, oy, c, .6 + .4 * Math.abs(Math.sin(a)), 16); });
        // 6 stroboskop, 9 blindery: záblesk čoček
        if (on[5] && strob > .02) FIX.filter(f => f.t === 'st').forEach(f => cocka(f.x * W, oy, BILA, strob, 60));
        if (on[8] && blind > .02) FIX.filter(f => f.t === 'bl').forEach(f => cocka(f.x * W, oy, [255, 200, 120], blind, 110));
        // 3 a 4 lasery z konců konstrukce
        // 3 a 4 lasery: husté vějíře z laserových jednotek (konce + střed konstrukce), vzory se střídají po 8 úderech
        const vej = (x, y, zaklad, n, roz, c, a) => { const u = []; for (let i = 0; i < n; i++) { if (vzor === 2 && (i + udery) % 3) continue; u.push(zaklad + (i / (n - 1) - .5) * roz); } vejir(x, y, u, c, a); };
        const LZ = FIX.filter(f => f.t === 'lz'), ly = T + 40;
        if (on[2]) { vej(LZ[0].x * W, ly, .62 + .32 * Math.sin(t * .8), 18, .55 + .45 * Math.sin(t * 1.3), [43, 255, 136], .85);
          vej(LZ[1].x * W, ly, .45 * Math.sin(t * .7), 14, .8 + .4 * Math.sin(t * .9), [43, 255, 200], .6); }
        if (on[3]) { vej(LZ[3].x * W, ly, -.62 - .32 * Math.sin(t * .8 + 1), 18, .55 + .45 * Math.sin(t * 1.3 + 1), [255, 59, 90], .85);
          vej(LZ[2].x * W, ly, -.45 * Math.sin(t * .7), 14, .8 + .4 * Math.sin(t * .9 + 2), [255, 40, 160], .6); }
        // 5 modrý laser: dva velké vějíře ze středu konstrukce dolů, střídají vějíř, překřížení a přejíždění
        if (on[4]) [LZ[1], LZ[2]].forEach((f, j) => { const x = f.x * W, n = 24, v = vzor % 3, sm = j ? -1 : 1, u1 = [], u2 = [];
          for (let i = 0; i < n; i++) { if (vzor === 3 && (i + udery) % 2) continue; const k = i / (n - 1) - .5;
            const ang = v === 0 ? k * 2.3 + .2 * Math.sin(t * 1.1) * sm : v === 1 ? sm * (.35 + k * 1.1) + .25 * Math.sin(t * .9) : k * .7 + sm * .8 * Math.sin(t * .8);
            (i % 3 ? u1 : u2).push(ang); }
          vejir(x, ly, u1, [110, 90, 255], .7); vejir(x, ly, u2, [70, 150, 255], .7);
          cocka(x, ly, [150, 160, 255], .9, 30); });
      }
      // 5 modrý laser: vějíř z DJ pultu nahoru
      // 19 laserová plocha: hustý vějíř z boku = svítící rovina
      // 19 laserová show: plocha z boku + promítané laserové obrazce (mandaly), které se točí do rytmu
      if (on[18] && naKonstrukci) { const x = W / 2, y = T + 40, n = 56, roz = 1.2 + .6 * Math.sin(t * .5), L = H * 1.3; ctx.lineWidth = 1;   // hustá laserová opona shora
        ctx.beginPath(); for (let i = 0; i < n; i++) { const ang = (i / (n - 1) - .5) * roz + .25 * Math.sin(t * .7); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang) * L, y + Math.cos(ang) * L); }
        const lg = ctx.createRadialGradient(x, y, 0, x, y, L); lg.addColorStop(0, 'rgba(93,255,176,.5)'); lg.addColorStop(1, 'rgba(93,255,176,0)'); ctx.strokeStyle = lg; ctx.stroke();
        [[.14, .3, 1], [.86, .3, -1], [.3, .62, -1], [.7, .62, 1]].forEach(([fx, fy, sm], j) => { const cx = W * fx, cy = H * fy, r = Math.min(W, H) * (.07 + .015 * kick) * (j < 2 ? 1 : .7), c = j % 2 ? [255, 60, 200] : [190, 80, 255];
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .6 * sm); ctx.scale(1, .55);
          const tah = (w, a) => { ctx.lineWidth = w; ctx.globalAlpha = a; ctx.stroke(); };
          ctx.strokeStyle = rgba(c, 1); ctx.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24 * Math.PI * 2, rr = r * (k % 2 ? .55 : 1); ctx.lineTo(Math.cos(u) * rr, Math.sin(u) * rr); }
          tah(8, .12); tah(3, .3); tah(1.2, .9);
          ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2); tah(6, .1); tah(1.2, .7);
          ctx.beginPath(); for (let k = 0; k < 6; k++) { const u = k / 6 * Math.PI * 2 + t * sm; ctx.moveTo(Math.cos(u) * r * .55, Math.sin(u) * r * .55); ctx.arc(Math.cos(u) * r * .55, Math.sin(u) * r * .55, r * .3, 0, Math.PI * 2); } tah(1, .5);
          ctx.restore(); ctx.globalAlpha = 1; }); }
      // 16 světla zespodu
      // 15 spot na DJe: bílý kužel ze středu konstrukce na pult
      const bo = booth.getBoundingClientRect();
      if (on[14] && naKonstrukci) { const x = W / 2 + 70, y = T + 40, cx = bo.left + bo.width / 2, cy = bo.bottom - bo.height * .35;
        kuzel(vc, x, y, Math.atan2(cx - x, cy - y), .1, Math.hypot(cx - x, cy - y) * 1.15, [255, 250, 235], .9); cocka(x, y, BILA, .9, 18); }
      // 16 reflektory na pódium: z konstrukce míří na DJe
      if (on[15] && naKonstrukci) [.18, .34, .66, .82].forEach((fx, i) => { const x = W * fx, y = T + 40, cx = bo.left + bo.width * (.5 + .2 * Math.sin(t * .6 + i)), cy = bo.bottom - bo.height * .4;
        kuzel(vc, x, y, Math.atan2(cx - x, cy - y), .07, Math.hypot(cx - x, cy - y) * 1.25, i % 2 ? mix(barvaA, BILA, .5) : [255, 235, 200], .8); cocka(x, y, BILA, .8, 16); });

      const svetelKuzelu = [1, 9, 15, 19].reduce((n, i) => n + (on[i] ? 1 : 0), 0);
      // mlha: kužely v mlze (textura je prořezává) + samotný opar
      const posun = (t * 14) % 320;
      if (on[11]) { vc.setTransform(1, 0, 0, 1, 0, 0); vc.globalCompositeOperation = 'destination-in'; const sx = vr.width / 320 * 1.6;   // jedním tahem, jinak by destination-in smazal zbytek
        VZOR.setTransform(new DOMMatrix().translate(-posun * sx, 0).scale(sx, vr.height / 200)); vc.fillStyle = VZOR; vc.fillRect(0, 0, vr.width, vr.height); }
      ctx.drawImage(vr, 0, 0, W, H); if (on[11] && svetelKuzelu < 3) ctx.drawImage(vr, 0, 0, W, H);   // v mlze dvakrát: mlha paprsky prořeže, ale nesmí je ztlumit
      if (on[11]) { ctx.globalAlpha = .16 + .08 * bas; const sx = W / 320 * 1.6, w = 320 * sx; for (let k = -1; k < 2; k++) ctx.drawImage(MLHA, -posun * sx * .6 + k * w, H * .35, w, H * .75); ctx.globalAlpha = 1; }

      // 1 disko koule: odlesky krouží po stěnách, v mlze jsou vidět i paprsky
      if (on[0] && ky > 0) { const rot = t * .35, ref = Math.max(W, H) * .75; ctx.lineWidth = 1;
        for (const o of odlesky) { const a = o.lon + rot, z = Math.cos(a); if (z <= 0) continue;
          const x = kx + Math.sin(a) * Math.cos(o.lat) * ref * o.r, y = ky + 40 + Math.sin(o.lat) * ref * .6 * o.r + Math.cos(o.lat) * 30;
          if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
          const c = o.c < 0 ? BILA : hex(PALETY[(pal + o.c) % PALETY.length][0]), s = 5 + 7 * z;
          if (on[11]) { ctx.globalAlpha = 1; ctx.strokeStyle = rgba(c, .035 * z); ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(x, y); ctx.stroke(); }
          ctx.globalAlpha = .85 * z; ctx.drawImage(tecka(c, 16), x - s, y - s, s * 2, s * 2); }
        ctx.globalAlpha = 1; cocka(kx - 18, ky - 20, BILA, .5 + .4 * kick, 26); }

            // 13 jiskry: zlatý vodopád z konstrukce
      if (on[12] && naKonstrukci) for (const fx of [.12, .3, .7, .88]) for (let k = 0; k < 2 + 3 * kick; k++)
        if (jiskry.length < 360) jiskry.push({ x: W * fx + R(-30, 30), y: T + 24, vx: R(-40, 40), vy: R(0, 120), z: R(1, 1.7) });
      const JIS = tecka([255, 190, 90], 10);
      for (let i = jiskry.length - 1; i >= 0; i--) { const j = jiskry[i]; j.vy += 900 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.z -= dt;
        if (j.z <= 0 || j.y > H) { jiskry.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, j.z); ctx.drawImage(JIS, j.x - 5, j.y - 5, 10, 10);
        ctx.strokeStyle = 'rgba(255,190,90,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(j.x, j.y); ctx.lineTo(j.x - j.vx * .025, j.y - j.vy * .025); ctx.stroke(); }
      ctx.globalAlpha = 1;

      // 18 blikání do rytmu, 6 stroboskop a 9 blindery přes celou plochu
      if (on[17] && kick > .03) { const rg = ctx.createRadialGradient(W / 2, H * .55, 0, W / 2, H * .55, Math.max(W, H) * .7); rg.addColorStop(0, rgba(barvaA, .32 * kick)); rg.addColorStop(1, rgba(barvaA, 0)); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
      if (on[5] && strob > .02) { ctx.fillStyle = `rgba(255,255,255,${.22 * strob})`; ctx.fillRect(0, 0, W, H); }
      if (on[8] && blind > .02) { ctx.fillStyle = `rgba(255,190,110,${.25 * blind})`; ctx.fillRect(0, 0, W, H); }

      // čím víc světel svítí najednou, tím víc se celé plátno ztlumí: i při „Vše zapnout“ musí být web vidět
      const svetel = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 15, 17, 18, 19].reduce((n, i) => n + (on[i] ? 1 : 0), 0);
      jas += (Math.min(1, Math.max(.45, 3.6 / (svetel + .5))) - jas) * Math.min(1, dt * 3); cv.style.opacity = jas.toFixed(3);
      // DJ do rytmu: pokyvuje hlavou, poskakuje, pravou rukou pumpuje nahoru, levou scratchuje
      const faze = ((t - posledni) / DOBA) % 1;
      DJ[0].setAttribute('transform', `translate(0 ${(kick * 7).toFixed(2)})`);
      DJ[1].setAttribute('transform', `rotate(${(-kick * 14 + 3 * Math.sin(t * 2)).toFixed(2)} 100 114)`);
      DJ[2].setAttribute('transform', `rotate(${(9 * Math.sin(t * 13)).toFixed(2)} 54 146)`);
      DJ[3].setAttribute('transform', `rotate(${(vzor % 2 ? -kick * 34 : -22 + 30 * Math.sin(t * Math.PI / DOBA)).toFixed(2)} 150 142)`);
      // LED obrazovka: ekvalizér podle skutečné hudby
      if (an && b > 0 && on[16]) { st.classList.add('je-zive'); for (let i = 0; i < EQ.length; i++) { const k = Math.floor(2 + Math.pow(i / EQ.length, 1.6) * 110); EQ[i].style.transform = `scaleY(${Math.max(.04, data[k] / 255).toFixed(3)})`; } }
      root.classList.toggle('is-beat', kick > .6);
      raf = requestAnimationFrame(snimek);
    }
    raf = requestAnimationFrame(snimek);

    window.clarixParty = { audio, prepni };
    const esc = e => { if (e.key === 'Escape') stop(); };
    addEventListener('keydown', esc);
    P = { pt, st, audio, ac, gain, esc, bylTma, lampa, konec: () => { clearTimeout(tanec); cancelAnimationFrame(raf); removeEventListener('resize', velikost); } };
  }

  function stop() {
    if (!P) return; const { pt, st, audio, ac, gain, esc, bylTma, lampa, konec } = P; P = null;
    removeEventListener('keydown', esc); delete window.clarixParty;
    const tz = performance.now(), v0 = gain ? gain.gain.value : audio.volume;
    const ztis = () => { const k = (performance.now() - tz) / 700;
      if (k >= 1) { audio.pause(); audio.removeAttribute('src'); if (ac && ac.state !== 'closed') ac.close().catch(() => {}); return; }
      if (gain) gain.gain.value = v0 * (1 - k); else audio.volume = v0 * (1 - k); requestAnimationFrame(ztis); };
    ztis();
    pt.classList.remove('is-on', 'is-sv'); pt.style.transition = 'opacity 1.2s'; pt.style.opacity = '0';
    root.classList.remove('is-party', 'is-beat'); document.documentElement.classList.remove('is-party');
    if (!bylTma && lampa && root.classList.contains('is-lamp')) lampa.click();
    setTimeout(() => { konec(); pt.remove(); st.remove(); }, 1400);
  }
})();
