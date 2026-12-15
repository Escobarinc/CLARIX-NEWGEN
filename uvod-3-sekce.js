/* Úvod 3: rozházené věci firmy se při rolování srovnají a napojí na jeden systém (--p: 0 = rozházené, 1 = srovnané).
   Bez skriptu nebo s omezeným pohybem zůstává hotová, srovnaná podoba. */
(() => { const sc = document.querySelector('.n3-sc'); if (!sc || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let p = -1, ceka = false;
  const spocti = () => { ceka = false; const r = sc.getBoundingClientRect(), v = innerHeight; if (r.bottom < -v || r.top > v * 2) return;
    let t = Math.min(1, Math.max(0, (v * .72 - r.top) / (v * .58))); t = t * t * (3 - 2 * t); if (Math.abs(t - p) > .001) { p = t; sc.style.setProperty('--p', t.toFixed(3)); } };
  const naplanuj = () => { if (!ceka) { ceka = true; requestAnimationFrame(spocti); } };
  addEventListener('scroll', naplanuj, { passive: true }); addEventListener('resize', naplanuj); spocti(); })();

/* „Jak přemýšlíme“: obrázky v kartách se ve výhledu přehrávají stále dokola (složí se a začnou znovu), každá karta v jinou chvíli */
(() => { const s = [...document.querySelectorAll('.n3-s')]; if (!s.length || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const hraj = e => { e.classList.remove('n3-cek'); e.t = setTimeout(() => { e.classList.add('n3-cek'); e.t = setTimeout(() => hraj(e), 850); }, e.drz); };
  const io = new IntersectionObserver(z => z.forEach(({ target: e, intersectionRatio: r, isIntersecting: v }) => {
    if (r > .4 && !e.jede) { e.jede = true; hraj(e); } else if (!v && e.jede !== false) { e.jede = false; clearTimeout(e.t); e.classList.add('n3-cek'); } }), { threshold: [0, .45] });
  s.forEach((e, i) => { e.drz = 4600 + i * 700; e.classList.add('n3-cek'); io.observe(e); }); })();

/* „Co potřebujete?“: na počítači se sekce při rolování zastaví a divize se v ní postupně rozbalují, obrázek vlevo se mění s nimi.
   Na mobilu, na nízkém okně a s omezeným pohybem jsou všechny divize rozbalené pod sebou. */
(() => { const s = document.querySelector('.dvs'); if (!s) return; const d = [...s.querySelectorAll('.dv')], o = [...s.querySelectorAll('.secshot img')], vn = s.querySelector('.dvs__in'); let cur = -1, w = 0, h = 0;
  const ukaz = n => { if (n === cur) return; cur = n; d.forEach((x, i) => x.classList.toggle('is-on', i === n)); o.forEach((x, i) => x.classList.toggle('is-on', i === n)); };
  const podle = () => { if (s.classList.contains('dvs--st')) { const r = s.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight); ukaz(Math.min(d.length - 1, Math.max(0, Math.floor(p * d.length)))); }
    else { let n = 0; d.forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight * .5) n = i; }); ukaz(n); } };
  const uprav = () => { if (innerWidth === w && Math.abs(innerHeight - h) < 90) return; w = innerWidth; h = innerHeight;
    s.classList.toggle('dvs--st', matchMedia('(min-width:1101px) and (min-height:660px) and (prefers-reduced-motion:no-preference)').matches); podle(); window.ScrollTrigger && ScrollTrigger.refresh(); };
  addEventListener('scroll', podle, { passive: true }); addEventListener('resize', uprav); uprav(); })();

/* Co potřebujete?: výběr řádku přebarví sekci, ukáže práci divize v okně a napíše její adresu písmeno po písmenu */
(() => { const s = document.querySelector('.cp'); if (!s) return; const rows = [...s.querySelectorAll('.cp__r')], imgs = [...s.querySelectorAll('.cp__scr img')], url = s.querySelector('.cp__url'), w = s.querySelector('.cp__w'), tn = s.querySelector('.cp__tn');
  const A = ['systems', 'growth', 'digital', 'products'].map(a => 'clarix.cz/clarix-' + a), N = ['CLARIX Systems', 'CLARIX Growth', 'CLARIX Digital', 'CLARIX Products'];
  const klid = matchMedia('(prefers-reduced-motion: reduce)').matches; let cur = 0, id = 0;
  const napis = i => { const cil = A[i], my = ++id; if (klid) { url.textContent = cil; return; } w.classList.add('is-pise');
    const k = () => { if (my !== id) return; const t = url.textContent;
      if (!cil.startsWith(t)) { url.textContent = t.length > 9 ? t.slice(0, -1) : 'clarix.cz'; setTimeout(k, 20); }
      else if (t !== cil) { url.textContent = cil.slice(0, t.length + 1); setTimeout(k, 40 + Math.random() * 50); }
      else w.classList.remove('is-pise'); }; k(); };
  const vyber = i => { if (i === cur) return; cur = i; s.dataset.i = i; tn.textContent = N[i];
    rows.forEach((r, k) => { r.classList.toggle('is-on', k === i); r.querySelector('.cp__b').setAttribute('aria-expanded', k === i); });
    imgs.forEach((m, k) => m.classList.toggle('is-on', k === i)); napis(i); };
  const mys = matchMedia('(hover:hover) and (pointer:fine)');
  rows.forEach((r, i) => { r.querySelector('.cp__b').addEventListener('click', () => vyber(i)); r.addEventListener('mouseenter', () => mys.matches && vyber(i)); }); })();
