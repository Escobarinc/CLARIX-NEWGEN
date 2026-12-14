/* Záložky služeb: místo všech služeb pod sebou se ukáže jen vybraná. Přepíná se řádkem 01–06 v úvodu, lištou, která při rolování drží nahoře,
   a odkazem „Další služba“ na konci. Odkaz s kotvou (growth.html#kampane) otevře rovnou správnou záložku. Bez JavaScriptu zůstane vše pod sebou.
   Delší služba se dělí na části: sekce s data-pod="Název" začíná novou část (druhý řádek lišty); sekce s data-k="id" patří k části, kterou ta sekce otevírá. */
(() => {
  const idx = document.querySelector('.svcidx'); if (!idx) return;
  const A = [...idx.querySelectorAll('a[href^="#"]')], ids = A.map(a => a.hash.slice(1)), hl = ids.map(i => document.getElementById(i));
  if (hl.length < 2 || hl.some(s => !s)) return;
  const uvod = document.querySelector('.ph'), koren = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches, DALSI = idx.dataset.dalsi || 'Další služba';

  /* pohledy: co je vidět najednou */
  const V = []; let g = -1;
  for (let s = hl[0]; s; s = s.nextElementSibling) { if (s.id === 'divize' || s.matches('.faq,.contact')) break; if (s.tagName !== 'SECTION') continue;
    const k = hl.indexOf(s); if (k >= 0) g = k;
    const kam = s.dataset.k && V.find(v => v.s.some(x => x.id === s.dataset.k)); if (kam) { kam.s.push(s); continue; }
    if (k >= 0 || s.dataset.pod) V.push({ g, pod: s.dataset.pod || '', id: s.id, s: [s] }); else V[V.length - 1].s.push(s); }
  const vsechny = V.flatMap(v => v.s), najdi = id => id ? V.findIndex(v => v.s.some(s => s.id === id)) : -1;

  /* lišta nahoře */
  const el = (t, c) => { const e = document.createElement(t); e.className = c; return e; };
  const bar = el('nav', 'zal'); bar.setAttribute('aria-label', 'Výběr služby'); bar.inert = true;
  const row = el('div', 'zal__in'); A.forEach(a => row.append(a.cloneNode(true))); bar.append(row);
  const pod = el('div', 'zal__pod'); V.forEach((v, i) => { if (!v.pod) return; const a = el('a', ''); a.href = '#' + v.id; a.textContent = v.pod; a.dataset.v = i; pod.append(a); }); if (pod.children.length) bar.append(pod);
  document.body.append(bar); koren.classList.add('ma-zal'); const B = [...row.children], P = [...pod.children];

  /* odkaz na další část nebo službu na konci každého pohledu */
  V.forEach((v, i) => { const n = V[(i + 1) % V.length], cast = n.g === v.g, p = v.s[v.s.length - 1], d = el('a', 'zal-dal'); d.href = '#' + n.id;
    d.innerHTML = `<span class="label">${cast ? 'Další část' : DALSI}</span><b>${cast ? n.pod : A[n.g].querySelector('.svcidx__t').innerHTML}</b>`; (p.querySelector('.sec__body') || p).append(d); });

  const z = najdi(location.hash.slice(1)); let cur = -1;
  const ukaz = i => { if (i === cur) return; const prvni = cur < 0, hned = prvni || still; cur = i; const v = V[i];
    vsechny.forEach(s => { const ano = v.s.includes(s); s.hidden = !ano; s.classList.toggle('zal-nova', ano && !hned); });
    v.s.forEach((s, k) => s.classList.toggle('zal-prvni', k === 0));
    const on = (l, t) => l.forEach(a => { const o = t(a); a.classList.toggle('is-on', o); o ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    on(A, a => A.indexOf(a) === v.g); on(B, b => B.indexOf(b) === v.g); on(P, a => +a.dataset.v === i);
    pod.hidden = !v.pod; P.forEach(a => { a.hidden = V[a.dataset.v].g !== v.g; }); koren.style.setProperty('--zalh', bar.offsetHeight + 'px');
    const b = B[v.g]; row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: hned ? 'auto' : 'smooth' });
    if (!prvni || z >= 0) { const rv = v.s.flatMap(s => [...s.querySelectorAll('.rv')]); window.gsap ? gsap.to(rv, { opacity: 1, y: 0, duration: hned ? 0 : .7, ease: 'expo.out', stagger: hned ? 0 : .02, overwrite: true }) : rv.forEach(e => { e.style.opacity = 1; }); }   // obsah vybrané záložky se ukáže hned, nečeká na rolování
    if (window.lenis) lenis.resize(); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  const cil = id => { const s = (id && document.getElementById(id)) || V[cur].s[0], p = parseFloat(getComputedStyle(s).paddingTop); return Math.max(0, s.getBoundingClientRect().top + scrollY + p - bar.offsetHeight - (innerWidth < 768 ? 31 : 51)); };
  const jed = (hned, id) => { const y = cil(id); if (window.lenis) lenis.scrollTo(y, hned ? { immediate: true, force: true } : { duration: 1.1, force: true }); else scrollTo({ top: y, behavior: hned || still ? 'auto' : 'smooth' }); requestAnimationFrame(() => dispatchEvent(new Event('scroll'))); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.hash.slice(1), i = najdi(id); if (i < 0) return;
    e.preventDefault(); e.stopPropagation(); ukaz(i); history.replaceState(null, '', '#' + id); jed(!uvod.contains(a), id); }, true);
  addEventListener('hashchange', () => { const id = location.hash.slice(1), i = najdi(id); if (i >= 0) { ukaz(i); jed(true, id); } });

  /* lišta: ukáže se, jakmile úvod odjede nahoru, a zmizí pod službou */
  const kde = () => { const l = V[cur].s, r = l[l.length - 1].getBoundingClientRect(), v = uvod.getBoundingClientRect().bottom < bar.offsetHeight && r.bottom > bar.offsetHeight + 20; bar.classList.toggle('is-on', v); bar.inert = !v; };
  addEventListener('scroll', kde, { passive: true }); addEventListener('resize', () => { koren.style.setProperty('--zalh', bar.offsetHeight + 'px'); kde(); });

  ukaz(Math.max(0, z)); kde();
  if (z >= 0) { const d = () => setTimeout(() => { jed(true, location.hash.slice(1)); kde(); }, 150); document.readyState === 'complete' ? d() : addEventListener('load', d); }
})();
