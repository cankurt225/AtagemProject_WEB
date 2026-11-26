# AtagemArGe Web — Detaylı Uygulama Planı

Kaynak: `gelistirme-plani.md` · Yapı: Astro (statik) · GSAP · Sveltia CMS · GitHub Actions · cPanel (FTPS)

Durum işaretleri: `[ ]` yapılacak · `[C]` Claude yapabilir · `[S]` senin yapman gereken (hesap/şifre/cPanel)

---

## 0. Analiz: Planda düzeltilmesi / dikkat edilmesi gerekenler

| # | Konu | Öneri |
|---|---|---|
| 1 | Aşama 1, projeyi `site/` alt klasörüne kuruyor | Projeyi doğrudan bu klasöre (`AtagemArGe_Web`) kur; ekstra iç içe klasör olmasın. |
| 2 | `actions/checkout@v7`, `actions/setup-node@v7` | Sürümler kesin değil; kurarken güncel ana sürümü Releases sayfasından doğrula. |
| 3 | Sveltia betiği sürümsüz unpkg'den yükleniyor | Panel GitHub yazma yetkisiyle çalışıyor. Bilinçli kabul edilen tedarik zinciri riski; istenirse sürüm sabitlenebilir (`@sveltia/cms@x.y.z`). |
| 4 | Blog `cover` alanı ham `<img>` ile basılıyor | Panel görselleri optimize edilmiyor; `loading="lazy"`, `width/height` ve anlamlı `alt` alanı ekle (CMS'e `coverAlt` alanı). |
| 5 | Taslak varsayılanı CMS'de `true`, şemada `false` | Bilinçli; ama ikisi farklı olduğu için not düş. |
| 6 | Sveltia `datetime` + `type: date` | Sveltia'da tarih-yalnız için `time_format: false` kullanılıyor; config doğrulanmalı. |
| 7 | PHP `mail()` dizi başlık | PHP 7.2+ gerekir; cPanel PHP sürümünü kontrol et. Ayrıca formda başarı/hata için kullanıcıya düzgün sayfa yok (422/500 düz metin) → hata sayfaları ekle. |
| 8 | Bot tuzağı alanı label'sız | Erişilebilirlik için gizli bir `<label>` ekle. |
| 9 | `.htaccess` HTTPS yönlendirmesi | Eklemeden önce cPanel'de "Force HTTPS" durumuna bak; çift yönlendirme olmasın. Güvenlik başlıkları (HSTS, X-Content-Type-Options, Referrer-Policy) ve önbellek (`_astro/` için uzun cache) eklenebilir. |
| 10 | Trailing slash | Astro'da `trailingSlash: 'always'` + `build.format: 'directory'` ile linkler (`/blog/x/`) ve Apache uyumlu olur. |
| 11 | `/admin/` ve `iletisim.php` sitemap'e girmemeli | sitemap `filter` ile hariç tut. |
| 12 | Tasarım | Planda tasarım kaynağı belirtilmemiş (Figma? hazır görsel?). Aşama 5'ten önce gerekli. |

---

## Aşama 1 — Proje kurulumu  `[C]`
- [ ] `npm create astro@latest . -- --template minimal --install --git --yes`
- [ ] `.nvmrc` → `24`
- [ ] `.gitignore`: `node_modules/`, `dist/`, `.env`, `.astro/`
- [ ] `astro.config.mjs`: `site`, `trailingSlash: 'always'`
- [ ] `npm run dev` ile yerelde doğrula
- [ ] `[S]` GitHub'da boş depo aç → `[C]` remote ekle, ilk push
- **Bitti:** localhost açılıyor, kod + `package-lock.json` GitHub'da.

## Aşama 2 — Elle deneme yayını  `[S]` (Claude yönlendirir)
- [ ] `[C]` `npm run build`, `npm run preview`, `dist` içeriğini zip'le
- [ ] `[S]` `public_html` yedeği, mevcut `.htaccess` yedeği (bana içeriğini gönder)
- [ ] `[S]` zip'i yükle, Extract, varsayılan `index.php/default.html` adını değiştir
- **Bitti:** `https://<alanadı>` HTTPS ile açılıyor.

## Aşama 3 — Otomatik yayın
- [ ] `[S]` cPanel'de sadece site klasörüne erişen FTP hesabı
- [ ] `[S]` GitHub Secrets: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`
- [ ] `[C]` `.github/workflows/deploy.yml` (sürümler doğrulanarak)
- [ ] `[C]` test commit → `[S]` Actions sekmesini/siteyi kontrol
- **Bitti:** push → site güncelleniyor.

## Aşama 4 — İskelet  `[C]`
- [ ] Klasör yapısı (components, layouts, pages, content, styles, assets)
- [ ] `BaseLayout.astro` (meta, canonical, OG, favicon)
- [ ] `Header` (mobil menü, aktif link), `Footer`
- [ ] Sayfalar: index, hakkimizda, iletisim, projeler, 404, tesekkurler, blog
- **Bitti:** tüm sayfalar menüden açılıyor.

## Aşama 5 — Tasarım  `[C]` (tasarım girdisi `[S]`)
- [ ] Tasarım tokenları → `global.css` CSS değişkenleri
- [ ] Yazı tipleri (yerel/self-host, `font-display: swap`)
- [ ] Mobil → tablet → masaüstü
- [ ] Bölümler: `Hero`, `Services`, `Showcase`, `LatestPosts`, `CallToAction`
- [ ] Görseller `src/assets` + `<Image />`
- **Bitti:** 360 px'te taşma yok, klavyeyle gezilebilir, görünür odak halkası.

## Aşama 6 — Animasyonlar  `[C]`
- [ ] `gsap` kur, `matchMedia` + reduced-motion
- [ ] Hero açılış → scroll reveal → hover/dokunma → (varsa) pin/yatay
- [ ] İsteğe bağlı Lenis / Three.js (lazy-load, mobil sade)
- **Bitti:** telefonda akıcı, "hareketi azalt"ta sorunsuz. `[S]` gerçek telefonda test.

## Aşama 7 — Blog  `[C]`
- [ ] `src/content.config.ts` (+ `coverAlt`)
- [ ] İlk yazı, liste sayfası, `[id].astro`, `PostLayout`
- [ ] Ana sayfada "Son yazılar" (3 adet)
- **Bitti:** yeni `.md` → listede; taslak görünmüyor.

## Aşama 8 — Sveltia CMS
- [ ] `[C]` `public/admin/index.html`, `config.yml` (şema ile birebir)
- [ ] `[S]` Fine-grained token (yalnız bu depo, Contents R/W, süreli)
- [ ] `[S]` Panelden taslak + yayın denemesi
- **Bitti:** kod açmadan görselli yazı yayınlanıyor.

## Aşama 9 — İletişim formu
- [ ] `[C]` Form + erişilebilir honeypot + KVKK bağlantısı
- [ ] `[C]` `public/iletisim.php` + hata/başarı yönlendirmeleri
- [ ] `[S]` `form@` adresi, SPF/DKIM kontrolü, KVKK metni onayı
- **Bitti:** test maili geliyor, "Yanıtla" ziyaretçiye gidiyor.

## Aşama 10 — SEO / hız / güvenlik  `[C]`
- [ ] `@astrojs/sitemap` (admin hariç), `robots.txt`, `og:image`, RSS (opsiyonel)
- [ ] `public/.htaccess` = sunucudaki mevcut satırlar + 404 + (gerekirse) HTTPS + güvenlik başlıkları + cache
- [ ] Lighthouse mobil, `npm audit`
- **Bitti:** sitemap açılıyor, 404 çalışıyor.

## Aşama 11 — Yayın ve bakım
- [ ] Kontrol listesi (plandaki gibi) · `[S]` Search Console
- [ ] `README.md`: günlük çalışma, dal kullanımı, geri alma

## Aşama 12 — İleride projeler
- Alt alan adı + `public_html` dışı klasör + ayrı depo/FTP. Şimdilik kapsam dışı.

---

## Başlamak için senden gerekenler
1. Alan adı (`siten.com` yerine)
2. GitHub kullanıcı adı / depo adı (depo açıldı mı?)
3. Tasarım kaynağı (Figma linki, görseller veya "sen tasarla")
4. İletişim e-posta adresi (`info@...`)
