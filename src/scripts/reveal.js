// Alt bölümler: görünür alana girince bir kez, kendi sabit süresiyle beliren öğeler.
// İçerik CSS ile gizlenmez; JS çalışmazsa veya "hareketi azalt" açıksa her şey baştan görünür.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const GROUPS = [
  '#hakkimizda .label, #hakkimizda h2, #hakkimizda .lead, #hakkimizda .actions',
  '.focus .label, .focus h2',
  '.focus .row',
  '#projeler .label, #projeler h2',
  '#yayinlar .label, #yayinlar h2',
  '#yayinlar tbody tr',
  '.footer .grid12 > *',
];

export function initReveal() {
  // Karar: animasyonlar işletim sisteminin "hareketi azalt" ayarından bağımsız olarak her zaman çalışır.
  const reduced = false;
  if (reduced) return;

  GROUPS.forEach((sel) => {
    const els = gsap.utils.toArray(sel);
    if (!els.length) return;
    // Sayfa ortasında yenilenirse zaten geçilmiş öğeler gizlenmesin
    const fresh = els.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
    if (!fresh.length) return;
    gsap.set(fresh, { opacity: 0, y: 24 });
    const show = (batch) => gsap.to(batch, {
      opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true,
    });
    // Sayfa ortasında yenilenip yukarı kaydırılırsa da (onEnterBack) ya da hızla geçilirse de (onLeave) görünür kalsın
    ScrollTrigger.batch(fresh, { start: 'top 88%', once: true, onEnter: show, onEnterBack: show, onLeave: show });
  });
}
