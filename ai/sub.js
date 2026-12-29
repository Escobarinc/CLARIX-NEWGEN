/* CLARIX subpages: hero shader, project filter, contact form */
(() => {
  if (/[?&]shot\b/.test(location.search)) document.documentElement.classList.add('shot');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* hero background (palette per page) */
  const blue = (mode, seed) => ({ c: ['#0a2cff', '#2f6bff', '#7fd4ff'], mode, seed });
  const PAL = { p1: blue(0, 1), p2: blue(0, 3), p3: blue(0, 7), p4: blue(0, 2), p5: blue(0, 9), p6: blue(0, 5) };
  const gl = $('#phGL');
  if (gl && window.clarixGL) window.clarixGL(gl, PAL[document.body.dataset.pal] || PAL.p1);

  /* hero intro */
  if (window.gsap && $('.ph')) {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.ph__k', { y: 20, opacity: 0, duration: 1 })
      .from('.ph__t', { yPercent: 35, opacity: 0, duration: 1.4 }, '<.05')
      .from('.ph__card', { clipPath: 'inset(14% 4% 0% 4% round 32px)', y: 60, duration: 1.6, ease: 'expo.inOut' }, '<.05')
      .from(['.ph__lead', '.ph__ctas', '.ph__extra'], { y: 36, opacity: 0, duration: 1.1, stagger: .08 }, '-=.9');
    $$('.sec__head').forEach(h => gsap.from(h.querySelector('.sec__k'), { opacity: 0, x: -16, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
  }

  /* charts: animate in when visible */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .25 });
  $$('[data-chart]').forEach(c => io.observe(c));

  /* interactive budget model */
  $$('[data-mb]').forEach(box => {
    const D = box.dataset.mb.split(';').map(r => r.split('|').map(Number));
    const fmt = n => n.toLocaleString('cs-CZ').replace(/\u00a0/g, ' ');
    const set = i => {
      $$('[data-i]', box).forEach(el => el.classList.toggle('is-on', +el.dataset.i === i));
      const [b, o, c, cpo] = D[i];
      const en = document.documentElement.lang === 'en', kc = n => en ? 'CZK ' + n.toLocaleString('en-US') : fmt(n) + ' Kč';
      $('[data-mb-b]', box).textContent = kc(b * 1000); $('[data-mb-o]', box).textContent = o;
      $('[data-mb-c]', box).textContent = kc(cpo); $('[data-mb-p]', box).textContent = kc(c);
    };
    box.addEventListener('click', e => { const el = e.target.closest('[data-i]'); if (el) set(+el.dataset.i); });
  });

  /* project filter */
  const chips = $('#chips');
  if (chips) chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('.chip', chips).forEach(c => c.classList.toggle('is-on', c === b));
    const f = b.dataset.f;
    $$('.pcard').forEach(p => p.classList.toggle('is-off', f !== 'all' && p.dataset.c !== f));
    if (window.gsap) gsap.fromTo('.pcard:not(.is-off)', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, ease: 'expo.out', stagger: .04, overwrite: true });
    window.ScrollTrigger && ScrollTrigger.refresh();
  });

  /* Kontaktní formulář → CRM. Klíč webu není tajný (CRM: Nastavení → Weby a měření). Když CRM neodpoví, nabídne se telefon a e-mail. */
  const CRM = 'https://clarix-crm.onrender.com/api/t/lead', CRM_KLIC = '';
  const form = $('#cform');
  if (form) {
    const btn = form.querySelector('[type=submit]'), en = () => (document.documentElement.lang || '').startsWith('en');
    const past = document.createElement('input');   // past na roboty: člověk pole nevidí
    Object.assign(past, { type: 'text', name: 'cf_x', tabIndex: -1, autocomplete: 'off' }); past.className = 'cform__past'; past.setAttribute('aria-hidden', 'true'); form.append(past);
    const zprava = document.createElement('div'); zprava.className = 'cform__stav cform__full'; zprava.setAttribute('role', 'status'); zprava.setAttribute('data-no-i18n', ''); btn.after(zprava);
    const v = n => form.elements[n] ? form.elements[n].value.replace(/\s+$|^\s+/g, '') : '';
    let bezi = false;
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (bezi) return;
      const tel = v('phone').replace(/[.\u00a0]/g, ' ').trim();
      const spatne = { name: !v('name'), phone: !/^\+?[\d\s()\/-]{6,30}$/.test(tel), email: !!v('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email')) };
      Object.keys(spatne).filter(n => form.elements[n]).forEach(n => { form.elements[n].classList.toggle('is-bad', spatne[n]); form.elements[n].setAttribute('aria-invalid', spatne[n]); });
      zprava.className = 'cform__stav cform__full'; zprava.textContent = '';
      const prvni = Object.keys(spatne).find(n => spatne[n]);
      if (prvni) { form.elements[prvni].focus(); zprava.classList.add('is-chyba');
        zprava.textContent = en() ? 'Please check the highlighted fields.' : 'Zkontrolujte prosím označená pole.'; return; }
      bezi = true; btn.disabled = true; zprava.textContent = en() ? 'Sending…' : 'Odesílám…';
      const q = new URLSearchParams(location.search), g = k => q.get(k) || '', w = innerWidth;
      const text = [v('company') && `Firma / web: ${v('company').slice(0, 200)}`, v('kdy') && `Kdy zavolat: ${v('kdy')}`, v('msg').slice(0, 1500), `Stránka: ${document.title}`].filter(Boolean).join('\n');
      const data = { k: CRM_KLIC, name: v('name').slice(0, 120), phone: tel, email: v('email'), message: text, formular: v('divize') ? `Poptávka ${v('divize')}` : 'Poptávka', company_website: past.value,
        h: location.host, p: location.pathname, lp: location.pathname, rf: document.referrer && !document.referrer.includes(location.host) ? document.referrer.slice(0, 300) : '', dv: w < 768 ? 'm' : w < 1100 ? 't' : 'd', gc: g('gclid'), fc: g('fbclid'),
        u: { source: g('utm_source'), medium: g('utm_medium'), campaign: g('utm_campaign'), content: g('utm_content'), term: g('utm_term') } };
      let ok = false;
      const stop = new AbortController(), cas = setTimeout(() => stop.abort(), 20000);
      try {
        if (!CRM_KLIC) throw new Error('chybí klíč webu');
        const r = await fetch(CRM, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: stop.signal });
        ok = r.ok && (await r.json()).ok === true;
      } catch (err) { ok = false; }
      clearTimeout(cas); bezi = false; btn.disabled = false;
      if (ok) { form.reset(); zprava.classList.add('is-ok'); zprava.textContent = en() ? 'Thank you, we will get back to you.' : 'Děkujeme, ozveme se vám.'; return; }
      const mail = `mailto:info@clarix.cz?subject=${encodeURIComponent('Nezávazná poptávka – ' + v('name'))}&body=${encodeURIComponent(`Jméno: ${v('name')}\nTelefon: ${tel}\n${v('email') ? `E-mail: ${v('email')}\n` : ''}\n${text}`)}`;
      zprava.classList.add('is-chyba');
      zprava.innerHTML = en() ? 'We could not send it. Please call <a href="tel:+420606589032">+420 606 589 032</a> or <a class="js-mail">send it by e-mail</a>.' : 'Odeslání se nepovedlo. Zavolejte nám na <a href="tel:+420606589032">+420&nbsp;606&nbsp;589&nbsp;032</a>, nebo <a class="js-mail">poptávku pošlete e-mailem</a>.';
      zprava.querySelector('.js-mail').href = mail;
    });
  }
})();

/* hero studio photo ends above the row of steps/facts (so the line and labels never cross the devices) */
(() => {
  document.querySelectorAll('.ph__card').forEach(card => {
    const img = card.querySelector('.ph__img--wide'), ex = card.querySelector('.ph__extra');
    if (!img || !ex) return;
    const set = () => card.style.setProperty('--phx', (ex.getBoundingClientRect().top - card.getBoundingClientRect().top) + 'px');
    new ResizeObserver(set).observe(card); set();
  });
})();
