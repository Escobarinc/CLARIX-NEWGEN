/* ÚVOD 3 „CLARIX SPACE“ (stránka uvod-3.html).
   Čtyři stavy = čtyři divize (0 Systems, 1 Growth, 2 Digital, 3 Products). Změna stavu mění celou obrazovku: nadpis, větu, barvu a 3D předmět.
   - posun stránky: úvod drží nahoře (obal .u3wrap) a sjížděním dolů se projedou všechny čtyři divize; tečky vpravo ukazují, kde jsem
   - dlaždice pod předmětem, tečky a karty pod panelem: klik odjede na krok dané divize; kulatá šipka v kartě vede na stránku divize
   - podstavec: 3D otočný stolek ve stejné scéně jako předmět; pomalu se točí, tažením myší/prstem se dá roztočit
     (svítící prstenec pod předmětem je obrázek .u3__ring ve stránce)
   - lampa na polici: klik zapne/vypne večerní režim (tmavá místnost, teplé světlo lampy, tmavé sklo a karty, světlé písmo)
   - kytka: listy se jemně kývou a naklánějí za myší
   MODELY: až budou vlastní GLB, stačí doplnit cesty (pořadí jako stavy). Dokud je položka null, použije se dočasný předmět
   z dnešních karet (img/3d/clarix-panely.glb) v bílém lesklém provedení.
   Omezený pohyb: nic se samo nehýbe, přepínání a tažení fungují dál. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODELY = ['img/uvod-3/notebook.glb?v=1', 'img/uvod-3/growth.glb?v=1', 'img/uvod-3/digital.glb?v=1', 'img/uvod-3/products.glb?v=1'];   // pořadí jako stavy; null = dočasný předmět
/* obrazovky v modelech: smyčka natočená z našich skutečných webů (úvodní snímek .jpg + video .mp4 ve video/uvod-3); číslo = divize, při které se přehrává */
const OBRAZOVKY = { Screen: ['porsche', 2] };      // telefon je iPhone 17 Pro Max (viz iphone níže)
const NAHRADA = { url: 'img/3d/clarix-panely.glb?v=1', piv: ['Systems_Stack_Pivot', 'Growth_Chart_Pivot', 'Digital_Browser_Pivot', 'Products_Stack_Pivot'], clip: ['Systems_Idle', 'Growth_Idle', 'Digital_Idle', 'Products_Idle'] };

const root = document.getElementById('u3');
if (root) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('u3still');
  const $$ = s => [...root.querySelectorAll(s)], $ = s => root.querySelector(s);
  const wrap = document.getElementById('u3wrap'), glass = $('.u3__glass'), cards = $$('.u3__card'), ths = $$('.u3__th'), dots = $$('.u3__dots button'), txts = $$('.u3__txt'), projs = $$('.u3__pi img'), pager = $$('.u3__pager i'), lamp = $('.u3__lamp'), turn = $('.u3__turn'), canvas = document.getElementById('u3gl');
  let cur = 0, three = null;
  txts.forEach((e, k) => e.setAttribute('aria-hidden', k !== 0));

  /* ---------- čtyři divize: stav určuje posun stránky (úvod drží nahoře a stránka projede čtyři kroky) ---------- */
  /* adresní řádek v okně: při změně divize se adresa smaže a napíše nová, písmeno po písmenu, jako když ji někdo ťuká */
  const url = $('.u3__url'), ADRESY = ['clarix-systems', 'clarix-growth', 'clarix-digital', 'clarix-products'].map(a => 'clarix.cz/' + a); let psani = 0;
  const napis = i => { if (!url) return; const cil = ADRESY[i], id = ++psani; if (still) { url.textContent = cil; return; } root.classList.add('is-pise');
    const krok = () => { if (id !== psani) return; const t = url.textContent;
      if (!cil.startsWith(t)) { url.textContent = t.length > 9 ? t.slice(0, -1) : 'clarix.cz'; setTimeout(krok, 22); }
      else if (t !== cil) { url.textContent = cil.slice(0, t.length + 1); setTimeout(krok, 45 + Math.random() * 55); }
      else root.classList.remove('is-pise'); };
    krok(); };
  setTimeout(() => napis(cur), 1600);
  const select = i => { if (i === cur) return; cur = i; root.dataset.i = i; napis(i);
    [cards, ths, dots, txts, projs, pager].forEach(l => l.forEach((e, k) => e.classList.toggle('is-on', k === i))); txts.forEach((e, k) => e.setAttribute('aria-hidden', k !== i));
    if (still && three) frame(0); };
  const delka = () => wrap ? Math.max(1, wrap.offsetHeight - innerHeight) : 1, zacatek = () => wrap ? wrap.getBoundingClientRect().top + scrollY : 0;
  const podlePosunu = () => { if (!wrap) return; select(Math.max(0, Math.min(3, Math.round((scrollY - zacatek()) / delka() * 3)))); };
  const jdiNa = i => { if (!wrap) { select(i); return; } const y = zacatek() + delka() * i / 3;
    if (window.lenis && !still) window.lenis.scrollTo(y, { duration: .9 }); else scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }); };
  addEventListener('scroll', podlePosunu, { passive: true }); addEventListener('resize', podlePosunu); podlePosunu();
  [ths, dots].forEach(l => l.forEach((b, i) => b.addEventListener('click', () => jdiNa(i))));
  cards.forEach((c, i) => c.addEventListener('click', e => { const jdi = e.target.closest('.u3__go') || (e.detail === 0 && i === cur); if (!jdi) { e.preventDefault(); jdiNa(i); } }));   // karta přepíná, šipka (nebo Enter na vybrané kartě) vede na stránku divize

  /* ---------- po najetí na malý obrázek (nebo na panel dole): název divize a světelná linka mezi obrázkem a jeho panelem ---------- */
  const sp = document.createElement('div'); sp.className = 'u3__spoj'; sp.setAttribute('aria-hidden', 'true');
  sp.innerHTML = '<svg><path class="a" pathLength="1"/><path class="b" pathLength="1"/><circle class="z" r="5"/><circle class="k" r="5"/></svg><b></b>'; root.append(sp);
  const spS = sp.firstChild, [spA, spB, spZ, spK] = spS.children, spT = sp.lastChild; let sI = -1, sR = 0;
  const kresli = () => { if (sI < 0) return; const r = root.getBoundingClientRect(), t = ths[sI].getBoundingClientRect(), c = cards[sI].getBoundingClientRect();
    const x1 = t.left + t.width / 2 - r.left, y1 = t.bottom - r.top, x2 = c.left + c.width / 2 - r.left, y2 = c.top - r.top, m = (y1 + y2) / 2, s = Math.sign(x2 - x1), q = Math.max(0, Math.min((y2 - y1) / 2, Math.abs(x2 - x1) / 2, 18));
    const d = `M${x1} ${y1}V${m - q}Q${x1} ${m} ${x1 + s * q} ${m}H${x2 - s * q}Q${x2} ${m} ${x2} ${m + q}V${y2}`; spA.setAttribute('d', d); spB.setAttribute('d', d);
    spZ.setAttribute('cx', x1); spZ.setAttribute('cy', y1); spK.setAttribute('cx', x2); spK.setAttribute('cy', y2); spT.style.transform = `translate(${x1}px,${t.top - r.top - 10}px) translate(-50%,-100%)`; sR = requestAnimationFrame(kresli); };
  const spoj = i => { if (i === sI) return; cancelAnimationFrame(sR); sI = i; [ths, cards].forEach(l => l.forEach((e, k) => e.classList.toggle('is-spoj', k === i))); sp.classList.remove('is-on'); if (i < 0) return;
    sp.dataset.i = i; spT.textContent = ths[i].getAttribute('aria-label'); kresli(); void sp.offsetWidth; sp.classList.add('is-on'); };
  [ths, cards].forEach(l => l.forEach((e, i) => { e.addEventListener('pointerenter', v => v.pointerType === 'mouse' && spoj(i)); e.addEventListener('pointerleave', () => spoj(-1));
    e.addEventListener('focus', () => e.matches(':focus-visible') && spoj(i)); e.addEventListener('blur', () => spoj(-1)); }));

  /* ---------- měřítko karet: na nižších obrazovkách se karty zmenší ve stejném poměru jako okno ---------- */
  const meritko = () => { const u = glass.offsetWidth / 100; root.style.setProperty('--k', Math.max(.62, Math.min(1, u / 11)).toFixed(3)); };
  meritko(); addEventListener('resize', meritko);

  /* ---------- lampa ---------- */
  let lampOn = false;
  lamp.addEventListener('click', () => { lampOn = !lampOn; root.classList.toggle('is-lamp', lampOn); lamp.setAttribute('aria-pressed', lampOn);
    lamp.setAttribute('aria-label', document.documentElement.lang === 'en' ? (lampOn ? 'Turn evening mode off' : 'Turn evening mode on') : (lampOn ? 'Vypnout večerní režim' : 'Zapnout večerní režim')); if (still && three) three.draw(); });
  /* řetízek u lampy: kliknutím nebo zatažením dolů se lampa rozsvítí / zhasne. Dá se chytit, natáhnout a rozhoupat do stran
     (pružina), pak se zase uklidní a houpe se sám. Po načtení jednou cukne, aby bylo vidět, že se za něj dá tahat. */
  const retez = $('.u3__retez'), rv = retez && retez.querySelector('.u3__rv');
  if (retez) {
    let y = 0, vy = 0, a = 0, va = 0, tah = null, bezi = false, posl = 0;
    const em = () => parseFloat(getComputedStyle(retez).fontSize) || 12;
    const kresli = () => { retez.style.transform = `rotate(${a.toFixed(2)}deg)`; rv.style.transform = `translateY(${y.toFixed(1)}px)`; };
    const klid = () => { retez.style.animation = ''; retez.style.transform = ''; rv.style.transform = ''; bezi = false; };
    const krok = t => { const dt = Math.min(2.5, (t - posl) / 16.7 || 1); posl = t;
      if (!tah) { vy += -y * .16 * dt; vy *= Math.pow(.8, dt); y += vy * dt; va += -a * .045 * dt; va *= Math.pow(.965, dt); a += va * dt; }
      kresli();
      if (!tah && Math.abs(y) < .2 && Math.abs(vy) < .05 && Math.abs(a) < .25 && Math.abs(va) < .05) { klid(); return; }
      requestAnimationFrame(krok); };
    const pust = () => { if (!bezi) { bezi = true; retez.style.animation = 'none'; posl = performance.now(); requestAnimationFrame(krok); } };
    const cukni = (sila = 1) => { vy += 6 * sila; va += (Math.random() < .5 ? -1 : 1) * 1.6 * sila; pust(); };
    retez.addEventListener('pointerdown', e => { if (still) return; e.preventDefault(); retez.setPointerCapture(e.pointerId);
      tah = { x: e.clientX, y: e.clientY, t: performance.now(), px: e.clientX, pt: performance.now(), dal: 0 }; pust(); });
    retez.addEventListener('pointermove', e => { if (!tah) return; const E = em(), dx = e.clientX - tah.x, dy = Math.max(0, e.clientY - tah.y);
      tah.dal = Math.max(tah.dal, Math.hypot(dx, dy));
      y = 2.4 * E * (1 - Math.exp(-dy / (2.4 * E)));                         // čím víc táhneš, tím víc se brání
      a = Math.max(-28, Math.min(28, -dx / (10 * E) * 57.3));
      const t = performance.now(); va = (-(e.clientX - tah.px) / (10 * E) * 57.3) / Math.max(1, (t - tah.pt) / 16.7); tah.px = e.clientX; tah.pt = t; });
    const konec = () => { if (!tah) return; const E = em(), natazeno = y > .8 * E, klik = tah.dal < 6; tah = null; vy = natazeno ? -2 : 0;
      if (natazeno || klik) { lamp.click(); if (klik) cukni(); } };
    retez.addEventListener('pointerup', konec); retez.addEventListener('pointercancel', () => { tah = null; });
    retez.addEventListener('click', e => { if (still) lamp.click(); });
    if (!still) setTimeout(() => cukni(1.2), 2600);
  }

  /* ---------- myš: náklon skla, kytka; tažení: roztočení podstavce ---------- */
  let mx = 0, my = 0, mx0 = 0, my0 = 0, rot = .3, vel = 0, drag = null; const TOC = Math.PI * 2 / 24;      // jedna otáčka za 24 s
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = root.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); my = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = 0; my = 0; });
  turn.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: performance.now() }; vel = 0; try { turn.setPointerCapture(e.pointerId); } catch (_) {} });
  turn.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, now = performance.now(), dt = Math.max(1, now - drag.t) / 1000, d = dx / turn.clientWidth * 3.2;
    rot += d; vel = d / dt; drag.x = e.clientX; drag.t = now; if (still) frame(0); });
  const drop = () => { drag = null; }; turn.addEventListener('pointerup', drop); turn.addEventListener('pointercancel', drop);

  /* ---------- smyčka: jedna pro náklon, podstavec, střídání i 3D ---------- */
  let last = 0, running = false; const ringEl = $('.u3__ring');
  const frame = dt => {
    if (!still) { mx0 += (mx - mx0) * Math.min(1, dt * 4); my0 += (my - my0) * Math.min(1, dt * 4);
      glass.style.setProperty('--ry', (mx0 * 3.2).toFixed(3) + 'deg'); glass.style.setProperty('--rx', (-my0 * 2).toFixed(3) + 'deg'); root.style.setProperty('--lean', (mx0 * 2.5).toFixed(2) + 'deg');
      if (!drag) { vel += (TOC - vel) * Math.min(1, dt * 1.2); rot += vel * dt; }      // podstavec s předmětem se pořád pomalu točí dokola; po roztočení myší se vrátí k pomalému tempu
}
    if (ringEl) ringEl.style.setProperty('--toc', (180 - rot * 57.2958).toFixed(1) + 'deg');      // odlesk na prstenci jede s otáčením podstavce
    if (three) three.frame(dt, { cur, rot, mx: mx0, my: my0, lampOn });
  };
  const loop = now => { if (!running) return; requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt); };
  const run = on => { if (still) { frame(0); return; } if (three) three.chod(on); if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) running = false; };
  new IntersectionObserver(([e]) => run(e.isIntersecting)).observe(root);

  requestAnimationFrame(() => root.classList.add('is-in'));
  /* místní čas na panelech s adresami */
  const hodiny = () => $$('.u3__at time').forEach(t => { t.textContent = new Intl.DateTimeFormat('cs-CZ', { hour: 'numeric', minute: '2-digit', timeZone: t.dataset.tz }).format(new Date()); }); hodiny(); setInterval(hodiny, 10000);

  /* ---------- 3D předmět ---------- */
  try { three = scene3d(canvas, root, still, i => [ths[i]]); root.classList.add('has-3d'); if (running) three.chod(true); } catch (e) { console.warn('Úvod 3: 3D nejde spustit', e); }
}

function scene3d(canvas, root, still, thumbs) {
  const OSTROST = innerWidth > 860 ? 2 : Math.min(devicePixelRatio || 1, 2);      // na počítači vždy dvojnásobná ostrost, ať hrany nejsou zubaté
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(OSTROST); R.setClearColor(0x000000, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(26, 1.6, .1, 60);
  { const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .03).texture; S.environmentIntensity = .62; pm.dispose(); }
  const key = new THREE.DirectionalLight('#ffffff', 2.6); key.position.set(-4.5, 6, 4); S.add(key);
  const rim = new THREE.PointLight('#1f6bff', 14, 14, 1.6); rim.position.set(0, .15, 1.6); S.add(rim);          // barevné světlo od podstavce
  const warm = new THREE.PointLight('#ffc884', 0, 16, 1.4); warm.position.set(5, 3.2, 1.5); S.add(warm);         // lampa
  const acc = new THREE.Color('#1f6bff'), accT = new THREE.Color('#1f6bff'), bila = new THREE.Color('#ffffff');
  const white = new THREE.MeshPhysicalMaterial({ color: '#eef1f7', roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .12 });
  const dark = new THREE.MeshPhysicalMaterial({ color: '#1a2238', roughness: .1, metalness: .3, clearcoat: 1 });
  const silver = new THREE.MeshStandardMaterial({ color: '#c8cfda', roughness: .28, metalness: 1 });
  const line = new THREE.MeshStandardMaterial({ color: '#1f6bff', emissive: '#1f6bff', emissiveIntensity: .9, roughness: .3 });
  const mat = n => /luminous edge/.test(n) ? line : /Ice white/i.test(n) ? dark : /bevel|crystal/i.test(n) ? white : silver;

  /* otočný podstavec podle předlohy: nízký lesklý disk, po obvodu silný svítící prstenec v barvě divize, uvnitř měkké bílé světlo,
     kolem záře rozlitá po podlaze. Horní plocha je ve výšce 0, předměty stojí na ní. Točí se s předmětem (jemné značky po obvodu). */
  const PED_3D = false;                    // false = podstavec je obrázek prstence ve stránce (.u3__ring), 3D disk se nekreslí
  const ped = new THREE.Group(); S.add(ped); ped.visible = PED_3D;
  { const PR = 1.06, pedMat = white.clone(); pedMat.side = THREE.DoubleSide;
    const prof = [[0, 0], [PR - .12, 0], [PR - .04, -.006], [PR, -.028], [PR, -.05], [0, -.05]].map(([x, y]) => new THREE.Vector2(x, y));
    ped.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 120), pedMat));
    const neon = new THREE.MeshBasicMaterial({ color: '#4d8dff', toneMapped: false }), flat = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.position.y = y; ped.add(o); return o; };
    const ring = new THREE.Mesh(new THREE.TorusGeometry(PR + .012, .03, 12, 160), neon); ring.rotation.x = Math.PI / 2; ring.position.y = -.026; ped.add(ring);          // svítící prstenec
    flat(new THREE.RingGeometry(PR - .2, PR - .186, 120), neon, .0015);                                                                              // tenká linka na horní ploše
    const N = 48, ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(.008, .002, .05), silver, N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2); V.set(Math.cos(a) * (PR - .1), .0015, Math.sin(a) * (PR - .1)); M.compose(V, Q, Sc); ticks.setMatrixAt(i, M); }
    ped.add(ticks);
    const rad = (fs, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: fs });
    const U = { c: { value: acc }, k: { value: .6 } };
    flat(new THREE.CircleGeometry(PR - .02, 96), rad('uniform vec3 c;varying vec2 v;void main(){float r=length(v)/1.04;vec3 col=mix(vec3(1.),mix(vec3(1.),c,.75),smoothstep(.5,1.,r));gl_FragColor=vec4(col,.1+.62*smoothstep(.45,1.,r));}', U), .001);   // světlo na horní ploše: střed bílý, k okraji barva
    flat(new THREE.CircleGeometry(.9, 64), rad('varying vec2 v;void main(){float r=length(v)/.9;gl_FragColor=vec4(.04,.07,.16,.2*pow(1.-clamp(r,0.,1.),1.6));}', {}), .003);   // stín pod předmětem
    const halo = flat(new THREE.RingGeometry(PR - .05, PR + .8, 120, 1), rad('uniform vec3 c;uniform float k;varying vec2 v;void main(){float r=clamp((length(v)-1.06)/.8,0.,1.);gl_FragColor=vec4(mix(c,vec3(1.),.25*(1.-r)),k*pow(1.-r,2.6));}', U), -.049);
    ped.userData.halo = halo; ped.userData.neon = neon; }

  /* každý stav: holder (otáčení a nástup) > fit (měřítko a posun na podstavec) > předmět */
  const O = [0, 1, 2, 3].map(i => { const holder = new THREE.Group(), fit = new THREE.Group(); holder.add(fit); holder.visible = false; S.add(holder); return { holder, fit, k: 0, ready: false, mixer: null }; });
  const place = (o, obj, zvetsit = 1) => { o.fit.add(obj); o.fit.scale.setScalar(1); o.fit.position.set(0, 0, 0); o.fit.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o.fit), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), s = Math.min(4.6 / Math.max(sz.x, sz.z), 2.25 / sz.y) * zvetsit;
    o.fit.scale.setScalar(s); o.fit.position.set(-c.x * s, -b.min.y * s + .04, -c.z * s); o.ready = true; };
  const loader = new GLTFLoader(), tex = new THREE.TextureLoader();
  let pending = 4, hotovo = false; const done = () => { if (--pending === 0) { hotovo = true; snaps(); draw(); } };
  const sklo = new THREE.MeshPhysicalMaterial({ color: '#dbe7ff', roughness: .3, metalness: 0, clearcoat: 0, envMapIntensity: 1.3, transparent: true, opacity: .3, depthWrite: false });   // čiré sklo bez lomu světla (plátno je průhledné, lom by tmavl)
  /* obrazovka: nejdřív úvodní snímek, jakmile se přehrává video, vymění se za něj. Video se stáhne až při prvním zobrazení divize a hraje jen to, které je vidět.
     V modelech GLB je obrázek vzhůru nohama (otoc = false), na vlastní ploše notebooku ne (otoc = true) */
  const filmy = [];
  const obrazovka = (m, [nazev, stav], otoc = false) => { const mt = new THREE.MeshBasicMaterial({ color: '#f1f3f8', toneMapped: false }), uprav = t => { t.flipY = otoc; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; };
    m.material = mt; uprav(tex.load(`video/uvod-3/${nazev}.jpg`, t => { if (!mt.map) { mt.map = t; mt.needsUpdate = true; } if (hotovo) snaps(); draw(); }));
    if (!still) filmy.push({ stav, v: null, hraje: false, start() { if (this.hraje) return; this.hraje = true;
        if (!this.v) { const v = this.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = `video/uvod-3/${nazev}.mp4`;
          v.addEventListener('playing', () => { if (!this.t) { this.t = uprav(new THREE.VideoTexture(v)); this.t.generateMipmaps = true; this.t.minFilter = THREE.LinearMipmapLinearFilter; mt.map = this.t; mt.needsUpdate = true; } }); }
        else this.v.currentTime = 0;
        this.v.play().catch(() => { this.hraje = false; }); }, stop() { if (this.hraje) { this.hraje = false; this.v.pause(); } } }); };
  const prehraj = k => filmy.forEach(f => f.stav === k ? f.start() : f.stop());
  /* náš znak na předmětech: w = šířka, x y z = místo v modelu, naklon = sklon plochy, vpredu = na přední straně (jinak se dívá dozadu) */
  const znak = (kam, w, x, y, z, naklon = 0, vpredu = false) => { const zn = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.141), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false })); zn.position.set(x, y, z); zn.rotation.set(-naklon, vpredu ? 0 : Math.PI, 0); zn.renderOrder = vpredu ? 1 : 0; zn.visible = false; kam.add(zn);
    tex.load('img/uvod-3/znak.svg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); zn.material.map = t; zn.material.needsUpdate = true; zn.visible = true; if (hotovo) snaps(); draw(); }); return zn; };
  /* Products: místo obecného telefonu ve stojanu iPhone 17 Pro Max. Tvar: „iPhone 17 Pro Max“, autor MajdyModels (sketchfab.com/MG990), licence CC BY 4.0;
     upraveno: bez původní tapety (na displeji naše video), stříbrné tělo místo oranžového, na zádech náš znak.
     V modelu kouká displej k -X, výška je Y: otočím ho čelem k nám, nakloním jako stojan a postavím do jeho drážky. */
  /* displeje iPhonu a iPadu: původní mapování obrázku sedí na jejich tapetu, ne na naše video. Nové mapování přes celou plochu displeje:
     ou, ov = osy modelu pro šířku a výšku; u1 = kolik šířky videa je vidět (zbytek se ořízne vpravo, kde je video prázdné);
     nahore = pruh nahoře pod výřezem fotoaparátu (vyplní ho tmavá horní hrana videa), video pak sahá až dolů. Plocha je v modelu otočená dovnitř. */
  const displej = (m, ou, ov, u1, nahore) => { const P = m.geometry.attributes.position, uv = new Float32Array(P.count * 2), p = new THREE.Vector3(); m.geometry.computeBoundingBox(); const { min, max } = m.geometry.boundingBox, su = max[ou] - min[ou], sv = max[ov] - min[ov];
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); uv[i * 2] = (max[ou] - p[ou]) / su * u1; uv[i * 2 + 1] = ((max[ov] - p[ov]) / sv - nahore) / (1 - nahore); }
    m.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); };
  const telo = new THREE.MeshPhysicalMaterial({ color: '#d9dde4', roughness: .32, metalness: .85, clearcoat: .4, clearcoatRoughness: .2 });      // stříbrné tělo iPhonu i iPadu
  /* stojan Products je tenčí než v modelu: o DOK nižší; dok se zmáčkne, všechno na něm sjede dolů */
  const dily = s => (s.children.length === 1 ? s.children[0] : s).children.slice();      // díly modelu (v GLB jsou pod jedním kořenem)
  const DOK = .05;
  const tenciDok = s => { const dok = /^(Ceramic_family_dock|Dock_edge_illumination|Tablet_dock_recess|Phone_dock_recess)$/, k = (.136 - DOK) / .136;
    dily(s).forEach(o => { if (/_dock_recess$/.test(o.name)) { o.visible = false; return; }      // drážky po původním tabletu a telefonu: iPad a iPhone stojí jinde, prázdné šedé proužky schovat
      if (dok.test(o.name)) { o.scale.y *= k; o.position.y *= k; } else o.position.y -= DOK; }); };
  /* Products: místo obecného tabletu iPad mini 6. Tvar: „iPad Mini 6 2021“, autor DatSketch (sketchfab.com/DatSketch), licence CC BY 4.0;
     upraveno: bez loga a původního obrázku na displeji (je tam naše video), stříbrné tělo, na zádech náš znak. Displej v modelu kouká k -Z. */
  const ipad = kam => loader.load('img/uvod-3/ipad.glb?v=1', t => {
    ['Tablet_aluminium_frame', 'Tablet_ceramic_rear', 'Tablet_smoked_front', 'Screen_Tablet'].forEach(n => { const o = kam.getObjectByName(n); if (o) o.visible = false; });
    const ip = t.scene, w = new THREE.Group();
    ip.traverse(m => { if (!m.isMesh) return; const n = m.material.name;
      if (n === 'Screen') { displej(m, 'x', 'y', .835, 0); obrazovka(m, ['podpis-tablet', 3]); m.material.side = THREE.DoubleSide; }
      else if (n === 'BaseColorLogo') m.visible = false;
      else if (/^BaseColor/.test(n)) m.material = telo;
      else if (m.material.transparent) m.material.depthWrite = false; });
    znak(ip, .2, 0, -.118, .0345, 0, true);
    ip.rotation.y = Math.PI; w.add(ip); w.rotation.x = -.171; w.scale.setScalar(.85); w.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(w); w.position.set(.09 - (b.min.x + b.max.x) / 2, .138 - DOK - b.min.y, -.1 - (b.min.z + b.max.z) / 2); kam.add(w);
    if (hotovo) snaps(); draw(); }, undefined, e => console.warn('Úvod 3: iPad se nenačetl', e));
  /* monitor (Digital): nižší kulatý podstavec a tenčí noha. Podstavec se zmáčkne o NOHA, vše nad ním sjede dolů; noha se zúží kolem své osy */
  const NOHA = .028, TENKY = .5, PRED = .043;
  const monitorStojan = s => { const k = (.07 - NOHA) / .07;
    dily(s).forEach(o => { if (!/^(Ceramic_foot|Sculpted_aluminium_support|Support_hinge)$/.test(o.name)) { o.scale.z = TENKY; o.position.z = PRED * (1 - TENKY); } });      // displej o polovinu tenčí (zmáčkne se k přední ploše)
    dily(s).forEach(o => { if (o.name === 'Ceramic_foot') { o.scale.y *= k; return; } o.position.y -= NOHA;
      if (o.name === 'Sculpted_aluminium_support') { const P = o.geometry.attributes.position, v = new THREE.Vector3(); let dolu = new THREE.Vector3(), nahoru = new THREE.Vector3(), nd = 0, nh = 0;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (v.y < .1) { dolu.add(v); nd++; } else if (v.y > .44) { nahoru.add(v); nh++; } }
        dolu.divideScalar(nd || 1); nahoru.divideScalar(nh || 1); const osa = nahoru.clone().sub(dolu).normalize(), q = new THREE.Vector3();
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).sub(dolu); const t = v.dot(osa); q.copy(osa).multiplyScalar(t); v.sub(q).multiplyScalar(.62).add(q).add(dolu); P.setXYZ(i, v.x, v.y, v.z); }
        P.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();
        const kloub = s.getObjectByName('Support_hinge'), sk = s.getObjectByName('Curved_ceramic_display_shell'); if (kloub && sk) { kloub.geometry.computeBoundingBox(); const c = kloub.geometry.boundingBox.getCenter(new THREE.Vector3()); kloub.geometry.translate(-c.x, -c.y, -c.z).scale(.5, .55, .55).translate(c.x, c.y, c.z); kloub.geometry.computeBoundingBox(); kloub.geometry.computeBoundingSphere(); sk.geometry.computeBoundingBox(); const dz = sk.position.z + sk.geometry.boundingBox.min.z * sk.scale.z + .006 - kloub.geometry.boundingBox.max.z; o.position.z += dz; kloub.position.z += dz; } } }); };      // noha i kloub se přisunou, aby se kloub dotkl zad displeje
  const iphone = kam => loader.load('img/uvod-3/iphone.glb?v=1', t => {
    ['Phone_aluminium_frame', 'Phone_ceramic_rear', 'Phone_smoked_front', 'Screen_Phone'].forEach(n => { const o = kam.getObjectByName(n); if (o) o.visible = false; });
    const ip = t.scene, w = new THREE.Group();
    ip.traverse(m => { if (!m.isMesh) return; const n = m.material.name; if (n === 'screen.001') { displej(m, 'y', 'z', 1, .062); obrazovka(m, ['podpis-telefon', 3]); m.material.side = THREE.DoubleSide; } else if (/^(basecolor|metalframe|backpanel|Material\.005)/.test(n)) m.material = telo; else if (m.material.transparent) m.material.depthWrite = false; });      // průhledné sklo nesmí zakrýt znak
    const zn = znak(ip, .24, .0535, -.178, -.1217); zn.rotation.set(0, Math.PI / 2, 0);      // přesně přes jablko na zádech
    ip.rotation.y = Math.PI / 2; w.add(ip); w.rotation.x = -.171; w.scale.setScalar(.32); w.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(w); w.position.set(-.39 - (b.min.x + b.max.x) / 2, .124 - DOK - b.min.y, .132 - (b.min.z + b.max.z) / 2); kam.add(w);
    if (hotovo) snaps(); draw(); }, undefined, e => console.warn('Úvod 3: iPhone se nenačetl', e));
  /* Systems: notebook s vaším CRM. Tvar: „Macbook Pro ProledXDR 4K“, autor Adreamyouvehadbefore (sketchfab.com/Adreamyouvehadbefore), licence CC BY 4.0;
     upraveno: bez loga, popisků kláves a drobných dílů, vlastní tmavý materiál, na displeji naše obrazovka */
  const notebook = g => { const hlinik = new THREE.MeshPhysicalMaterial({ color: '#34373f', roughness: .34, metalness: .85, clearcoat: .3, clearcoatRoughness: .3 }), cerna = new THREE.MeshPhysicalMaterial({ color: '#05070d', roughness: .12, clearcoat: 1 }),
      klavesy = new THREE.MeshStandardMaterial({ color: '#14161c', roughness: .55 }), vana = new THREE.MeshStandardMaterial({ color: '#0b0e16', roughness: .8 }), seda = new THREE.MeshStandardMaterial({ color: '#16181d', roughness: .7, metalness: .4 }), podlozka = new THREE.MeshPhysicalMaterial({ color: '#2b2e36', roughness: .24, metalness: .5, clearcoat: .6 });
    const M = { Telo: hlinik, Viko: hlinik, Paluba: hlinik, Spodek: hlinik, Klavesy: klavesy, Klavesnice_Vana: vana, Pant: vana, Displej: cerna, Reproduktor: seda, Trackpad: podlozka }; let viko = null;
    g.traverse(m => { if (!m.isMesh) return; if (M[m.name]) m.material = M[m.name]; if (m.name === 'Displej') viko = m.parent; });
    if (viko) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.3435, .2245)); pl.position.set(0, .1218, .0021); viko.add(pl); obrazovka(pl, ['crm', 0], true);
      znak(viko, .034, 0, .122, -.0047); }      // na víku je náš znak
    return g; };
  /* Growth: sloupce postupně vyrostou, ukazatel na nejvyšším se plní a po křivce letí k cíli světýlka (noví zákazníci). Po chvíli se vše sníží a roste znovu. h = výška 0–1 */
  let rust = null;
  const rozhybejRust = g => { const n = k => g.getObjectByName(k), ZEM = .13, sl = [1, 2, 3].map(i => ({ telo: n('Pillar_' + i), vrch: n('Precision_cap_' + i), v: [.33, .55, .76][i - 1] }));
    const pas = n('Rising_clear_glass_ribbon'), cil = n('Target_light'), kruh = n('Target_ring'), sklicko = n('Tall_pillar_smoked_insert');
    if (sl.some(x => !x.telo || !x.vrch) || !pas || !cil || !kruh) return;
    const zn = znak(g, .078, 0, .5, .192, 0, true);      // malý znak na prostředním sloupci, jede nahoru s ním
    const P = pas.geometry.attributes.position, KUS = 22, bod = Array.from({ length: KUS }, () => [0, 0, 0, 0]);                       // střed křivky podle jejího tvaru
    for (let i = 0; i < P.count; i++) { const b = bod[Math.min(KUS - 1, Math.max(0, Math.floor((P.getX(i) + .61) / 1.15 * KUS)))]; b[0] += P.getX(i); b[1] += P.getY(i); b[2] += P.getZ(i); b[3]++; }
    const dr = new THREE.CatmullRomCurve3(bod.filter(b => b[3]).map(b => new THREE.Vector3(b[0] / b[3], b[1] / b[3], b[2] / b[3] + .02)).concat(new THREE.Vector3(.51, .97, .2)));
    const koule = new THREE.SphereGeometry(.021, 20, 14), svetla = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(koule, line); m.visible = false; g.add(m); return m; });
    const dilky = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.052, .019), line); m.position.set(.385, .437 + i * .031, .2035); g.add(m); return m; });
    const C0 = new THREE.Vector3(.51, .97, .17), jdi = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, pruz = x => { x = Math.min(1, Math.max(0, x)); const q = x - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; };
    const nastav = (h, letu, puls) => { sl.forEach((x, i) => { x.telo.scale.y = h[i]; x.telo.position.y = ZEM * (1 - h[i]); x.vrch.position.y = -x.v * (1 - h[i]); }); zn.position.y = ZEM + .37 * h[1]; zn.scale.setScalar(.3 + .7 * Math.min(1, h[1]));
      const t = h[2], y = v => ZEM + (v - ZEM) * t; if (sklicko) { sklicko.scale.y = t; sklicko.position.y = ZEM * (1 - t); } pas.scale.y = t; pas.position.y = ZEM * (1 - t);
      dilky.forEach((m, i) => { m.position.y = y(.437 + i * .031); m.scale.y = t; m.visible = i < Math.round((t - .3) / .7 * 8); });
      const dy = -(C0.y - ZEM) * (1 - t); kruh.position.y = dy; const k = 1 + puls * .45; cil.scale.setScalar(k); cil.position.set(C0.x * (1 - k), C0.y * (1 - k) + dy, C0.z * (1 - k));
      svetla.forEach((m, i) => { m.visible = letu !== null; if (letu === null) return; const u = (letu + i / svetla.length) % 1; dr.getPointAt(u, m.position); m.position.y = y(m.position.y); m.scale.setScalar(Math.min(1, u * 9, (1 - u) * 14 + .05)); }); };
    let cas = 0; const CELE = 9;
    rust = { klid() { nastav([1, 1, 1], null, 0); }, zacni() { cas = 0; },
      tik(dt) { cas += dt; const t = cas % CELE, dolu = jdi((t - 7.9) / 1.1), let1 = cas * .16, f = (let1 * svetla.length) % 1;
        nastav([0, 1, 2].map(i => .3 + .7 * Math.min(pruz((t - .15 - i * .38) / 1.5), 1 - dolu) ), let1 % 1, Math.pow(1 - f, 3)); } };
    rust.klid(); };
  const vlastni = MODELY.map((u, i) => u ? new Promise(res => loader.load(u, g => { const nb = /notebook/.test(u); if (nb) notebook(g.scene); else g.scene.traverse(m => { if (!m.isMesh) return;
      if (/^(Floating_glass_UI|UI_)/.test(m.name)) { m.visible = false; return; }      // prázdná skla před displejem by zakrývala jedoucí auto
      if (OBRAZOVKY[m.name]) obrazovka(m, OBRAZOVKY[m.name]);
      else if (m.material.name === 'Accent_Blue') m.material = line;                 // svítící linky berou barvu divize
      else if (m.material.name === 'Glass_Clear') m.material = sklo; });
    if (i === 1) { dily(g.scene).forEach(o => { if (o.name === 'Oval_ceramic_foundation') { o.scale.y = .62; o.position.y = .13 * (1 - .62); } }); rozhybejRust(g.scene); }      // Growth: nižší kulatý podstavec (ztenčí se zespodu, sloupce stojí dál na jeho horní ploše)
    if (i === 2) { monitorStojan(g.scene); znak(g.scene, .15, 0, .73 - NOHA, PRED + (-.1345 - PRED) * TENKY); }      // monitor: znak uprostřed zad, nad stojanem
    if (i === 3) { tenciDok(g.scene); znak(g.scene, .062, .47, .396 - DOK, .1955, .14, true); iphone(g.scene); ipad(g.scene); }      // záda tabletu, prostřední dlaždice; místo obecného telefonu iPhone
    place(O[i], g.scene, nb ? .6 : .8); if (nb) { O[i].fit.position.z -= .3; O[i].fit.position.y += .06; } if (g.animations.length) { O[i].mixer = new THREE.AnimationMixer(g.scene); g.animations.forEach(a => O[i].mixer.clipAction(a).play()); } done(); res(true); }, undefined, e => { console.warn('Úvod 3: model se nenačetl', u, e); res(false); })) : Promise.resolve(false));
  Promise.all(vlastni).then(ok => { if (ok.every(Boolean)) return;
    loader.load(NAHRADA.url, g => { ok.forEach((have, i) => { if (have) return; const piv = g.scene.getObjectByName(NAHRADA.piv[i]); if (!piv) { done(); return; }
      piv.removeFromParent(); piv.traverse(m => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(x => mat(x.name)) : mat(m.material.name); });
      place(O[i], piv, .88);                                   // nakloněné dočasné předměty se při otáčení přibližují ke kameře; rezerva, ať nezakryjí text
      const clip = g.animations.find(a => a.name === NAHRADA.clip[i]);
      if (clip) { const c2 = clip.clone(); c2.tracks = c2.tracks.filter(t => !/^CLARIX_/.test(t.name)); O[i].mixer = new THREE.AnimationMixer(O[i].fit); O[i].mixer.clipAction(c2).play(); }
      done(); }); }, undefined, e => console.warn('Úvod 3: dočasné předměty se nenačetly', e)); });

  const fitView = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); C.aspect = w / h; C.fov = w / h > 1.45 ? 28.5 : 38; C.position.set(0, 1.37, 6.3); C.lookAt(0, .8, 0); C.updateProjectionMatrix(); };
  new ResizeObserver(() => { fitView(); draw(); }).observe(canvas); fitView();

  /* náhledy do karet pod panelem: každý předmět se jednou vykreslí samostatně a uloží jako obrázek (místo ploché ikonky v kartě) */
  const snaps = () => { const vis = O.map(o => o.holder.visible); ped.visible = false; if (rust) rust.klid();
    R.setPixelRatio(1); R.setSize(372, 272, false); C.aspect = 372 / 272; C.fov = 30; C.position.set(0, 1.6, 8.4); C.lookAt(0, 1.05, 0); C.updateProjectionMatrix();
    O.forEach((o, i) => { if (!o.ready) return; O.forEach((p, k) => { p.holder.visible = k === i; }); o.holder.scale.setScalar(1); o.holder.position.y = 0; o.holder.rotation.set(0, .55, 0);
      R.render(S, C); try { const u = `url(${canvas.toDataURL('image/png')})`; thumbs(i).forEach(el => { if (el) { el.style.backgroundImage = u; el.classList.add('has-img'); } }); } catch (_) {} });
    O.forEach((o, k) => { o.holder.visible = vis[k]; }); ped.visible = PED_3D; R.setPixelRatio(OSTROST); fitView(); };

  const back = p => { const c = 1.25, q = p - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  let st = { cur: 0, rot: .42, mx: 0, my: 0, lampOn: false }, lastCur = -1, noc = 0, bezi = false;
  const frame = (dt, s) => { st = s;
    if (s.cur !== lastCur) { lastCur = s.cur; if (bezi) prehraj(s.cur); if (s.cur === 1 && rust && !still) rust.zacni(); accT.set(['#0f57ff', '#1b9e3e', '#b81ddb', '#0c9fb8'][s.cur]); }
    acc.lerp(accT, still ? 1 : Math.min(1, dt * 5)); line.color.copy(acc); line.emissive.copy(acc); rim.color.copy(acc);
    const nk = still ? 1 : Math.min(1, dt * 3); noc += ((s.lampOn ? 1 : 0) - noc) * nk;                          // večerní režim: méně denního světla, teplá lampa zprava
    warm.intensity = 46 * noc; key.intensity = 2.6 - 2.1 * noc; S.environmentIntensity = .62 - .4 * noc; R.toneMappingExposure = 1.08 - .2 * noc;
    if (rust && !still && dt && (s.cur === 1 || O[1].k > .02)) rust.tik(dt);
    O.forEach((o, i) => { const on = i === s.cur && o.ready ? 1 : 0; o.k = still ? on : o.k + (on - o.k) * Math.min(1, dt * (on ? 3.2 : 7));
      o.holder.visible = o.k > .02; if (!o.holder.visible) return; if (o.mixer) o.mixer.update(dt);
      const k = Math.min(1, o.k), e = on ? back(k) : k * k;
      o.holder.scale.setScalar(Math.max(.001, e)); o.holder.position.y = (1 - k) * -.35 + (still ? 0 : Math.sin(performance.now() / 1400 + i) * .025);
      o.holder.rotation.set(s.my * .06, s.rot + (1 - k) * (on ? -1.8 : 1.2), 0); });
    ped.rotation.y = s.rot; ped.userData.halo.material.uniforms.k.value = .62 + .3 * noc; ped.userData.neon.color.copy(acc).lerp(bila, .18);
    R.render(S, C); };
  const draw = () => frame(0, st);
  return { frame, draw, chod: on => { bezi = on; prehraj(on ? st.cur : -1); } };
}
