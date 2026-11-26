// Giriş sahnesi "Montaj": Kare 1 otomatik açılış, Kare 2–3 sabitlenmiş tek sahnede kaydırmaya bağlı.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// logo-scene.js ile aynı ölçüler
const LOGO_HALF = 2.95, LINE_HALF = 5.4, LINE_RATIO = 0.66;
const LINE_K = LINE_HALF / LOGO_HALF; // hat pozu, logo pozundan bu kadar geniş

export function initIntro(root) {
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  // Karar: animasyonlar işletim sisteminin "hareketi azalt" ayarından bağımsız olarak her zaman çalışır.
  const reduced = false;
  const stage = $('.stage');
  const canvas = $('.logo3d');
  const fallback = $('.logo-fallback');
  const dive = $('.dive');
  const isMobile = () => innerWidth < 768;

  let scene = null;
  // m: 0 montaj hattı (açılış), 1 birleşik logo
  const proxy = { x: 0, y: 0, r: 200, m: 0 };
  const apply = () => {
    scene?.set(proxy);
    scene?.assemble(proxy.m);
    // WebGL yoksa düz logo aynı yolu izler (kutu 200 px → yarı genişlik 100 px)
    fallback.style.transform = `translate(${proxy.x}px, ${proxy.y}px) scale(${proxy.r / 100})`;
    // Ok butonu: hattın hemen altında
    const below = proxy.r * LINE_K * LINE_RATIO + 44;
    dive.style.transform = `translate(calc(-50% + ${proxy.x}px), calc(-50% + ${proxy.y + below}px))`;
  };

  const ready = import('./logo-scene.js')
    .then((m) => m.createLogoScene(canvas, { reduced }))
    .then((s) => { scene = s; apply(); return s; })
    .catch(() => { root.classList.add('no-webgl'); return null; });

  // ---------- Hareket azaltılmış: sabit düzen, alt alta ----------
  if (reduced) {
    const fit = () => {
      if (root.classList.contains('no-webgl')) { fallback.style.transform = ''; return; }
      proxy.x = 0; proxy.y = 0; proxy.m = 1;
      proxy.r = Math.min(canvas.clientWidth * 0.4, canvas.clientHeight * 0.5);
      scene?.assemble(1);
      scene?.set(proxy);
    };
    ready.then(fit);
    new ResizeObserver(fit).observe(canvas);
    return;
  }

  root.classList.remove('is-static');
  ScrollTrigger.config({ ignoreMobileResize: true });

  const margin = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--margin')) || 16;
  const size = () => ({ W: stage.clientWidth, H: stage.clientHeight });

  // Kare konumları: ekran merkezine göre px; r = LOGO pozunun yarı genişliği.
  // f1'de hat pozu r * LINE_K genişliğinde açılır; yanlarda boşluk kalır.
  const f1 = () => {
    const { W, H } = size();
    const half = Math.min(W * (isMobile() ? 0.46 : 0.4), (H * (isMobile() ? 0.24 : 0.34)) / LINE_RATIO);
    return { x: 0, y: isMobile() ? -40 : -24, r: half / LINE_K };
  };
  const f2 = () => {
    const { W, H } = size();
    const r = Math.min(W, H) * (isMobile() ? 0.13 : 0.09);
    return { x: isMobile() ? 0 : W / 2 - margin() - r, y: -H / 2 + 64 + r + (isMobile() ? 32 : 24), r };
  };
  const f3 = () => {
    const { W, H } = size();
    // Menü ile süreç çizgisi (%40, mobilde %34) arasındaki boşluğun ortası
    const lineY = H * (isMobile() ? -0.16 : -0.1);
    const topY = -H / 2 + 64;
    const fit = ((lineY - topY) / 2 - 16) / 0.81;
    const r = Math.min(Math.min(W, H) * (isMobile() ? 0.1 : 0.07), fit);
    return { x: 0, y: (topY + lineY) / 2, r };
  };

  const rings = $('.rings');
  const setRing = () => {
    const half = f1().r * LINE_K;
    rings.style.setProperty('--ring-w', `${Math.min(half * 2.12, size().W - margin() * 2)}px`);
    rings.style.setProperty('--ring-h', `${half * 2.12 * LINE_RATIO}px`);
    rings.style.setProperty('--ring-y', `${f1().y}px`);
  };
  Object.assign(proxy, f1());
  setRing();
  apply();
  ScrollTrigger.addEventListener('refreshInit', setRing);

  const ph1 = $('.ph1');
  const ph2 = $('.ph2');
  const line = $('.process-line');
  const steps = $$('.step');
  const connector = $('.connector');

  // ---------- Kare 1: açılış (~2 sn, bekleme yok) ----------
  gsap.timeline({ defaults: { ease: 'power2.out' } })
    .from('.tech-grid', { opacity: 0, duration: 0.7 }, 0)
    .fromTo('.ring-inner', { strokeDasharray: 100, strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.15)
    .from('.ring-outer', { opacity: 0, scale: 0.96, transformOrigin: '50% 50%', duration: 1.2 }, 0.3)
    .from('.ticks', { opacity: 0, duration: 0.8 }, 0.6)
    .from('.dive-in', { opacity: 0, y: -10, duration: 0.6 }, 1.6);

  // Logo montajı gerçek zamana bağlı başlar (GSAP gecikme yumuşatmasından etkilenmesin)
  setTimeout(() => ready.then((s) => s?.play()), 250);

  // ---------- Kare 2–3: sabitlenmiş sahne ----------
  // Kaydırmaya bağlı olanlar yalnızca logo (birleşme, kenara çekilme, küçülme) ve çerçeve.
  // Başlıklar ve süreç adımları kaydırma bir eşiği geçince kendi sabit süreleriyle oynar.
  const ASSEMBLED = 1.2; // birleşmenin bittiği an (zaman çizelgesi birimi)
  const ZONES = [ // [başlangıç, durum]
    [0, 'none'],
    [2.3, 'ph1'],
    [4.3, 'ph2'],
    [6.4, 'steps'],
  ];
  let state = 'none';

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      end: () => `+=${innerHeight * (isMobile() ? 1.0 : 1.1)}`,
      pin: true,
      scrub: isMobile() ? true : 0.2,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scene?.kick(self.getVelocity() / 600);
        const t = self.progress * tl.duration();
        let next = 'none';
        ZONES.forEach(([at, z]) => { if (t >= at) next = z; });
        setState(next, self.direction);
      },
    },
  });

  if (import.meta.env.DEV) { window.__introTl = tl; window.__gsap = gsap; }
  // Aynı nesneye birden çok fromTo: sonrakiler açılışta başlangıç değerini ezmesin
  const move = (from, to, at, duration, immediateRender = true) =>
    tl.fromTo(proxy, { x: () => from().x, y: () => from().y, r: () => from().r },
      { x: () => to().x, y: () => to().y, r: () => to().r, duration, immediateRender, onUpdate: apply }, at);

  // Montaj: hat yerinde birleşip logoya dönüşür, sonra logo kenara çekilir
  tl.fromTo(proxy, { m: 0 }, { m: 1, duration: ASSEMBLED, onUpdate: apply }, 0)
    .to(['.corner-bl', '.dive'], { opacity: 0, duration: 0.5 }, 0)
    .to(rings, { opacity: 0.5, scale: 0.9, duration: ASSEMBLED }, 0);
  move(f1, f2, ASSEMBLED, 1.3);
  tl.to(rings, { opacity: 0.25, scale: 0.94, duration: 1.3 }, ASSEMBLED);
  // Kare 3: logo küçülür, çerçeve açılıp dağılır
  move(f2, f3, 6.0, 1.2, false);
  tl.to(rings, { scale: 2.4, opacity: 0, duration: 1.3, ease: 'power1.in' }, 6.0)
    .to('.ring-outer', { strokeDasharray: '2 10', duration: 1.1 }, 6.0)
    .set({}, {}, 8.2); // adımlar göründükten sonra kısa bir duruş

  // Zamana bağlı geçişler
  gsap.set([ph1, ph2], { opacity: 0 });
  gsap.set(line, { scaleX: 0 });
  gsap.set(steps, { opacity: 0, y: 16 });
  gsap.set(connector, { scaleY: 0 });
  const showTitle = (el) => gsap.fromTo(el, { opacity: 0, scale: 1.12, y: 0 },
    { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
  const hideTitle = (el, dir) => gsap.to(el, {
    opacity: 0, scale: 0.97, y: (dir >= 0 ? -1 : 1) * size().H * 0.05,
    duration: 0.35, ease: 'power2.in', overwrite: 'auto',
  });
  const showSteps = () => {
    gsap.to(line, { scaleX: 1, duration: 0.7, ease: 'power3.inOut', overwrite: 'auto' });
    gsap.to(steps, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, delay: 0.25, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(connector, { scaleY: 1, duration: 0.6, delay: 0.55, ease: 'power2.out', overwrite: 'auto' });
  };
  const hideSteps = () => {
    gsap.to(connector, { scaleY: 0, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
    gsap.to(steps, { opacity: 0, y: 16, duration: 0.25, stagger: 0.04, ease: 'power2.in', overwrite: 'auto' });
    gsap.to(line, { scaleX: 0, duration: 0.4, delay: 0.1, ease: 'power2.in', overwrite: 'auto' });
  };
  function setState(next, dir) {
    if (next === state) return;
    if (state === 'ph1') hideTitle(ph1, dir);
    if (state === 'ph2') hideTitle(ph2, dir);
    if (state === 'steps') hideSteps();
    if (next === 'ph1') showTitle(ph1);
    if (next === 'ph2') showTitle(ph2);
    if (next === 'steps') showSteps();
    state = next;
  }

  // Ok butonu: katmanların birleşip logo olduğu ana kadar yumuşakça kaydırır
  dive.addEventListener('click', () => {
    const st = tl.scrollTrigger;
    const y = st.start + (st.end - st.start) * (ASSEMBLED / tl.duration());
    scrollTo({ top: y, behavior: 'smooth' });
  });

  // ---------- Masaüstü: imleç dönüşü, ışık ve hafif katman kayması ----------
  const fine = matchMedia('(pointer: fine)');
  if (fine.matches) {
    const pars = $$('.par').map((el) => {
      const d = +el.dataset.depth || 0;
      return { d, x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }) };
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = stage.getBoundingClientRect();
      const inside = e.clientY >= b.top && e.clientY <= b.bottom;
      scene?.pointer(inside ? e.clientX - b.left - b.width / 2 : null, e.clientY - b.top - b.height / 2);
      const nx = (e.clientX / innerWidth) * 2 - 1;
      const ny = (e.clientY / innerHeight) * 2 - 1;
      pars.forEach((p) => { p.x(-nx * p.d); p.y(-ny * p.d); });
      scene?.tilt(nx, ny);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => scene?.pointer(null));
  }

  // Yazı tipleri gelince ölçüleri yenile
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
