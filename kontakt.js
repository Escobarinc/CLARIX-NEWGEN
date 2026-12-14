/* Každé tlačítko „Nezávazná konzultace“ / „Kontakt“: dojede na formulář a kurzor rovnou stojí v prvním políčku */
(() => { const s = document.getElementById('kontakt'), f = document.getElementById('cform'); if (!s || !f) return;
  const mys = matchMedia('(hover:hover) and (pointer:fine)').matches, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let t = 0;
  const pis = () => { if (mys) f.elements.name.focus({ preventScroll: true }); };          // na telefonu by hned vyskočila klávesnice přes formulář
  const cil = () => Math.max(0, s.getBoundingClientRect().top + scrollY - Math.max(0, Math.min(20, innerHeight - s.offsetHeight)));
  /* stránka se může během jízdy prodloužit (doskočí obrázky a grafy), proto se po dojetí poloha zkontroluje a případně dojede */
  const dorovnej = n => { const y = cil(), max = document.documentElement.scrollHeight - innerHeight; if (n && Math.abs(Math.min(y, max) - scrollY) > 4) { if (window.lenis) { lenis.resize(); lenis.scrollTo(y, { duration: .5, force: true }); } else scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }); t = setTimeout(() => dorovnej(n - 1), 650); } else pis(); };
  const skoc = hned => { clearTimeout(t); const y = cil(); if (window.lenis) lenis.scrollTo(y, hned ? { immediate: true, force: true } : { duration: 1.3, force: true }); else scrollTo({ top: y, behavior: hned || still ? 'auto' : 'smooth' }); t = setTimeout(() => dorovnej(4), hned ? 120 : 1400); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#kontakt"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); document.querySelector('.nav.is-open #burger')?.click(); skoc(false); }, true);
  if (location.hash === '#kontakt') addEventListener('load', () => setTimeout(() => skoc(true), 150));
  /* nevyplněné povinné políčko: ukázat, které chybí */
  f.addEventListener('submit', () => setTimeout(() => { const b = f.querySelector('.is-bad'); f.querySelectorAll('input').forEach(x => x.toggleAttribute('aria-invalid', x.classList.contains('is-bad'))); if (b) b.focus(); }));
  f.addEventListener('input', e => { if (e.target.value.trim()) e.target.classList.remove('is-bad'); }); })();
