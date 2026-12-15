/* Úvod: překvapení. Klik na nohu police spustí zelený padající kód přes celou obrazovku.
   Padají samostatná zelená písmena (žádné obdélníky), za nimi plynule doznívá stopa a pozadí pod nimi pomalu
   tmavne, až kód pokryje celou obrazovku. Pak se objeví „we know how“ a po chvíli vše zmizí. Klik nebo Esc ukončí hned. */
(() => {
  const noha = document.querySelector('.u3__noha'); if (!noha) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ZN = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789CLARIX<>/=+*';
  const znak = () => ZN[(Math.random() * ZN.length) | 0];
  let bezi = null;
  noha.addEventListener('click', () => { if (!bezi) start(); });

  function start() {
    const bg = document.createElement('div'), cv = document.createElement('canvas'), ctx = cv.getContext('2d'), txt = document.createElement('p');
    bg.className = 'mtx__bg'; cv.className = 'mtx'; txt.className = 'mtx__t';
    document.body.append(bg, cv, txt); void bg.offsetWidth; bg.classList.add('is-on');
    const dpr = Math.min(2, devicePixelRatio || 1); let W, H, F, sl;
    const novy = (prvni) => ({ y: prvni ? -Math.random() * H * .7 : -Math.random() * H * .4, v: .8 + Math.random() * 1.1, r: -1, z: '' });
    const velikost = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      F = W < 600 ? 11 : 14; const n = Math.ceil(W / F); sl = Array.from({ length: n }, (_, i) => sl && sl[i] || novy(true)); };
    velikost(); addEventListener('resize', velikost);
    const t0 = performance.now(); let posl = t0, napsano = 0;
    const stop = () => { if (!bezi) return; cancelAnimationFrame(bezi.raf); removeEventListener('keydown', esc); removeEventListener('resize', velikost);
      [bg, cv, txt].forEach(e => e.classList.add('is-pryc')); setTimeout(() => { bg.remove(); cv.remove(); txt.remove(); }, 800); bezi = null; };
    const esc = e => { if (e.key === 'Escape') stop(); };
    addEventListener('keydown', esc); [bg, cv, txt].forEach(e => e.addEventListener('click', stop));
    bezi = { raf: 0 };
    if (still) { pis(); setTimeout(stop, 3500); return; }
    const snimek = () => { const t = performance.now(), dt = Math.min(3, (t - posl) / 16.7); posl = t;
      // starší písmena pomalu mizí (stopa), samotné plátno zůstává průhledné
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${.07 * dt})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
      ctx.font = `500 ${F}px "Roboto Mono", ui-monospace, monospace`; ctx.textBaseline = 'top'; ctx.textAlign = 'center';
      sl.forEach((s, i) => { const x = i * F + F / 2;
        s.y += s.v * F * .42 * dt; const r = Math.floor(s.y / F);
        for (let k = Math.max(s.r + 1, 0); k <= r; k++) { const yy = k * F;
          if (s.z && k > 0) { ctx.clearRect(x - F / 2, yy - F, F, F); ctx.shadowBlur = 0; ctx.fillStyle = '#00e83a'; ctx.fillText(s.z, x, yy - F); }
          s.z = znak(); ctx.shadowColor = '#00ff41'; ctx.shadowBlur = 10; ctx.fillStyle = '#d2ffdc'; ctx.fillText(s.z, x, yy); ctx.shadowBlur = 0; }
        s.r = Math.max(s.r, r);
        if (s.y > H + F * (6 + Math.random() * 20)) Object.assign(s, novy(false)); });
      if (!napsano && t - t0 > 3400) { napsano = t; pis(); }
      if (napsano && t - napsano > 3800) { stop(); return; }
      bezi && (bezi.raf = requestAnimationFrame(snimek)); };
    bezi.raf = requestAnimationFrame(snimek);
    function pis() { const r = 'we know how'; let i = 0; txt.classList.add('is-on');
      const k = () => { if (!bezi) return; txt.textContent = r.slice(0, ++i); if (i < r.length) setTimeout(k, 90); }; setTimeout(k, 250); }
  }
})();

/* Úvod: druhé překvapení. Klik na „+“ v liště okna: obrazovka zčervená, objeví se smějící se lebka se zkříženými kostmi
   a nápis „Váš počítač byl ovládnut společností CLARIX“. Po chvíli se ukáže, že je to jen vtip. Klik nebo Esc ukončí. */
(() => {
  const plus = document.querySelector('.u3__plus'); if (!plus) return;
  const en = () => document.documentElement.lang === 'en';
  let otevreno = null;
  plus.addEventListener('click', e => { e.stopPropagation(); if (!otevreno) otevri(); });
  function otevri() {
    const d = document.createElement('div'); d.className = 'hk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', en() ? 'Joke' : 'Vtip');
    const kost = r => `<g transform="rotate(${r} 120 222)"><rect x="22" y="213" width="196" height="18" rx="9"/><circle cx="24" cy="210" r="13"/><circle cx="24" cy="234" r="13"/><circle cx="216" cy="210" r="13"/><circle cx="216" cy="234" r="13"/></g>`;
    const zuby = (y, h) => Array.from({ length: 8 }, (_, i) => `<rect x="${74 + i * 12}" y="${y}" width="10" height="${h}" rx="2"/>`).join('');
    d.innerHTML = `<div class="hk__in">
      <svg class="hk__sk" viewBox="0 -4 240 290" aria-hidden="true">
        <g class="hk__kosti" fill="#f4ece0">${kost(32)}${kost(-32)}</g>
        <g class="hk__hlava">
          <path fill="#f4ece0" d="M120 18C58 18 28 62 28 110c0 30 14 52 34 62l2 14h112l2-14c20-10 34-32 34-62 0-48-30-92-92-92z"/>
          <ellipse class="hk__oko" cx="86" cy="114" rx="24" ry="27"/><ellipse class="hk__oko" cx="154" cy="114" rx="24" ry="27"/>
          <circle class="hk__zor" cx="86" cy="116" r="6"/><circle class="hk__zor" cx="154" cy="116" r="6"/>
          <path fill="#2a0505" d="M120 138l-11 22h22z"/>
          <g fill="#f4ece0" stroke="#2a0505" stroke-width="2">${zuby(176, 14)}</g>
          <g class="hk__celist"><path fill="#f4ece0" d="M66 190h108l-4 30c-18 16-82 16-100 0z"/><g fill="#f4ece0" stroke="#2a0505" stroke-width="2">${zuby(190, 13)}</g></g>
        </g>
      </svg>
      <p class="hk__t">${en() ? 'Your computer has been taken over by CLARIX' : 'Váš počítač byl ovládnut společností CLARIX'}</p>
      <p class="hk__s">${en() ? 'Just kidding 😉 Click anywhere to go back.' : 'Jen vtip 😉 Klikněte kamkoli a&nbsp;jste zpátky.'}</p></div>`;
    document.body.append(d); requestAnimationFrame(() => d.classList.add('is-on'));
    const smich = smej(); 
    const zavri = () => { if (!otevreno) return; smich && smich(); removeEventListener('keydown', esc); clearTimeout(otevreno.t); d.classList.remove('is-on'); setTimeout(() => d.remove(), 600); otevreno = null; };
    const esc = e => { if (e.key === 'Escape') zavri(); };
    addEventListener('keydown', esc); d.addEventListener('click', zavri);
    otevreno = { t: setTimeout(zavri, 9000) };
  }
  /* smích „HA HA HA HA“ složený přímo v prohlížeči (Web Audio, žádný zvukový soubor): krátký šum na „H“ a hlas přes dva formanty na „A“.
     Vrací funkci, která smích hned utiší. Při omezených animacích se nehraje. */
  function smej() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    const ac = new AC(), out = ac.createGain(); out.gain.value = .55;
    const ozvena = ac.createDelay(); ozvena.delayTime.value = .19; const zp = ac.createGain(); zp.gain.value = .28;
    out.connect(ac.destination); out.connect(ozvena); ozvena.connect(zp); zp.connect(ozvena); zp.connect(ac.destination);
    const sum = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate); const dd = sum.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
    const ha = (t, f0) => {
      const n = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = sum; nf.type = 'bandpass'; nf.frequency.value = 1600; nf.Q.value = .8;
      ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.35, t + .015); ng.gain.exponentialRampToValueAtTime(.001, t + .07); n.connect(nf); nf.connect(ng); ng.connect(out); n.start(t); n.stop(t + .08);
      const o = ac.createOscillator(), g = ac.createGain(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), sm = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t + .04); o.frequency.linearRampToValueAtTime(f0 * .82, t + .22);
      f1.type = f2.type = 'bandpass'; f1.frequency.value = 760; f2.frequency.value = 1250; f1.Q.value = 6; f2.Q.value = 7; sm.gain.value = 1;
      g.gain.setValueAtTime(0, t + .04); g.gain.linearRampToValueAtTime(.9, t + .07); g.gain.setValueAtTime(.9, t + .15); g.gain.exponentialRampToValueAtTime(.001, t + .25);
      o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(out); o.start(t + .04); o.stop(t + .27); };
    const t0 = ac.currentTime + .2; let t = t0;
    [[0, 175], [1, 160], [2, 150], [3, 140], [4.2, 190], [5.2, 172], [6.2, 158], [7.2, 145], [8.2, 132]].forEach(([k, f]) => ha(t0 + k * .27 + (k > 4 ? .35 : 0), f));
    const zavrit = () => { if (ac.state !== 'closed') ac.close().catch(() => {}); }, konec = setTimeout(zavrit, 5000);
    return () => { clearTimeout(konec); out.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(zavrit, 300); };
  }
})();
