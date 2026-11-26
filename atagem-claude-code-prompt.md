# Görev: ATA-GEM AR-GE Takımı web sitesi

Sen hem kıdemli bir web tasarımcısı hem de yaratıcı bir ön yüz geliştiricisisin. Profesyonel bir endüstri AR-GE takımı için tek sayfalık bir site yapacaksın. En önemli kısım giriş sahnesi: 3D animasyon ile metin ayrı iki kutu gibi değil, tek bir yönetilen sahne gibi çalışmalı. Sonuç blog, hazır şablon veya yapay zekâ ile rastgele üretilmiş bir arayüz gibi görünmemeli.

## Takım
Endüstri Mühendisliği'nin çalışma ve kariyer alanlarını keşfeden, sektörde kullanılan yazılım ve yöntemleri öğrenen ve bunları gerçek projelerle deneyimlemek isteyen öğrencilerden oluşan bir ekip.

Sitenin amacı: ATA-GEM AR-GE Takımı'nı, geliştirilecek projeleri ve yapılacak yayınları tanıtmak. Henüz proje ve yayın yok. Dil: Türkçe.

## Dosyalar
- 3D animasyon: proje klasöründeki HTML dosyası (varsa yanındaki model, görsel ve kütüphane dosyalarıyla)
- Logo: Atagem_Projects.jpg (beyaz zeminli)

Animasyon dosyasını bulamazsan veya birden fazla aday varsa bana sor.

## Çalışma sırası
Her aşamanın sonunda dur, sonucu göster ve onayımı bekle.

**Aşama 0 — İnceleme (kod yazma).** Animasyon dosyasını oku, tarayıcıda çalıştır ve şunları raporla:
- Teknoloji (CSS, SVG, canvas, Three.js, Spline, video vb.) ve dış bağımlılıklar
- Arka plan şeffaf mı, değilse güvenle şeffaflaştırılabilir mi
- Lacivert logo koyu zeminde okunuyor mu
- İçinde takım adı veya başka yazı var mı, dev başlıkla çakışır mı
- Dışarıdan neler kontrol edilebiliyor (konum, ölçek, kamera, ilerleme, parçalar)
- Boyutlandırma, mobil uyum ve performans durumu
- Entegrasyon önerin (doğrudan bileşen veya iframe) ve nedeni

Sonra kısa bir uygulama planı sun. Orijinal dosyayı değiştirme, kopyası üzerinde çalış. Animasyonun tasarımını, rengini veya malzemesini değiştirmen gerekiyorsa önce sor.

**Aşama 1 — Yalnızca giriş sahnesi.** Masaüstü ve mobilde çalışır hâle getir. Onayım olmadan diğer bölümlere geçme.

**Aşama 2 — Diğer bölümler.**

**Aşama 3 — Cila ve kontrol.**

## Teknik tercih
- Vite, sade HTML, CSS ve JavaScript
- Kaydırma hareketleri için GSAP ve ScrollTrigger
- Yazı tipleri projeye dahil edilsin (Fontsource), Türkçe karakterleri içeren latin-ext alt kümesiyle
- Animasyonun mevcut teknolojisini koru. Gerekmedikçe yeniden yazma veya yeni kütüphane ekleme.
- iframe kullanırsan şeffaflığı ve yazının animasyonun arkasında göründüğünü test et. iframe fare ve kaydırma olaylarını engellememeli. Kontrol için gerekiyorsa postMessage kullan.

## Tasarım yönü: "Mühendislik çizimi + sinematik giriş"
Etki; ölçek, düzen, derinlik ve hareket kalitesinden gelmeli.

### Renkler (CSS değişkeni olarak tanımla)
| Rol | Değer |
|---|---|
| Koyu zemin | #05071F |
| Logo laciverti, açık zeminde başlık | #010042 |
| Kırık beyaz | #F4F5F7 |
| Gri, koyu zeminde ikincil yazı | #8B93A7 |
| Gri, açık zeminde ikincil yazı | #5A6275 |
| Vurgu, sinyal turuncusu | #FF8A1F |
| Açık zeminde turuncu yazı | #A84B00 |

Yaklaşık oran: %60 lacivert, %30 beyaz, %8 gri, %2 turuncu. Turuncu buton üzerinde yazı #05071F olsun.

### Tipografi
- Başlık: Archivo, geniş ve kalın (genişlik eksenini içeren değişken sürüm)
- Metin: IBM Plex Sans, 17–18 px
- Teknik etiket: IBM Plex Mono, 12–13 px
- Sayfada lang="tr" olsun; büyük harfte İ/ı doğru çıkmalı. İ noktası ve Ş kuyruğu dar satır aralığında kesilmemeli.
- Bölüm başlıkları masaüstünde 40–48 px. Giriş başlığı ekran genişliğine göre akışkan ve çok büyük olsun, hiçbir ekranda taşmasın.

### Düzen
- Masaüstünde 12, mobilde 4 sütun; 8 px'in katları
- Bölüm boşluğu masaüstünde 128 px, mobilde 64 px
- Köşeler 0–2 px, hap buton yok
- Gölge yerine 1 px ince çizgiler
- Tek kalınlıkta çizgisel ikonlar, yalnızca gerektiğinde

## Giriş sahnesi: "Montaj"
Arkadan öne katmanlar: soluk teknik ızgara → dişli/mühendislik halkaları → dev başlık → 3D animasyon. Köşe etiketleri ve menü okunur kalsın.

**Kare 1 — Açılış (yüklenince otomatik, yaklaşık 2 saniye).**
Tam ekran koyu sahne. Ortada büyük 3D logo ve çevresinde logonun dilimli dişli yayından esinlenen ince halkalar. Izgara belirir, halka çizilir, logo gelir. Paragraf ve buton yok. Yalnızca sade menü, "ATA-GEM / AR-GE TAKIMI" etiketi ve "Kaydır" işareti. Animasyonda zaten güçlü bir halka varsa ikinci halkayı sadeleştir.

**Kare 2 — Başlık (kaydırmayla).**
Logo konum ve ölçek değiştirir; arkasından dev başlık gelir:
"ENDÜSTRİYİ KEŞFEDİYORUZ."
ardından ikinci vurgu: "PROJEYLE ÖĞRENİYORUZ."
Derinlik hissi olsun ama başlık rahatça okunsun. Logo hiçbir kelimeyi tanınmaz hâle getirmesin. Her anda tek odak olsun: ya logo ya başlık.

**Kare 3 — Geçiş (kaydırmayla).**
Logo küçülür. Halka genişleyip açılarak turuncu ilerlemeli süreç çizgisine dönüşür: 01 Keşfet → 02 Öğren → 03 Uygula → 04 Yayınla. Bu çizgi takım bölümüne kesintisiz bağlanır.

**Hareket kuralları**
- Kare 2 ve 3, sabitlenen (pinned) tek bir sahnede kaydırma ilerlemesine bağlı olsun ve geri kaydırınca tersine işlesin. Toplam uzunluk yaklaşık 2–2,5 ekran boyunu geçmesin.
- Doğal kaydırmayı ele geçirme. Zorunlu yükleme ekranı veya bekleme olmasın. Menü bağlantıları sahneyi atlayabilsin.
- Masaüstünde fareyle katmanlar çok hafif kaysın.
- Logo kenarında beyaz ışık ve çok az turuncu yansıma olabilir; neon parlaması olmasın. Bu, animasyonun kendi malzemesini değiştirmeyi gerektiriyorsa önce sor.
- Animasyon parçaları dışarıdan kontrol edilemiyorsa bunu açıkça söyle ve logonun tamamını taşıyıp ölçekleyen bir çözüm öner. Olmayan bir kontrolü varmış gibi gösterme.
- Mobil: aynı hikâye, daha kısa ve sade geçiş, fare efekti yok. Adres çubuğu değişimlerinde zıplama olmasın.
- prefers-reduced-motion: sabitleme ve kaydırma animasyonu yok; logonun sabit hâli, başlık ve süreç adımları alt alta görünür. Animasyon yüklenemezse sabit logo göster.

## Sayfanın devamı
Menü: Hakkımızda · Projeler · Yayınlar (yalnızca sayfa içinde kaydırır).
Ekip üyeleri bölümü ve iletişim/katıl bölümü YOK.

1. **ATA-GEM AR-GE Takımı** (açık zemin): yukarıdaki takım tanımı, süreç çizgisinin devamı, "Projeler" ve "Yayınlar" butonları (yalnızca ilgili bölüme kaydırır). Tanımı "...öğrencilerden oluşan bir ekibiz." biçiminde kullan.
2. **Çalışma odağımız** (açık zemin): kart ızgarası değil, ince çizgilerle ayrılmış üç büyük satır: Çalışma ve kariyer alanları / Yazılım ve yöntemler / Gerçek projeler. Açıklamaları yalnızca takım tanımına dayandır; belirli yazılım, alan veya başarı uydurma.
3. **Projeler** (koyu zemin): bir büyük, iki küçük teknik çizim çerçevesi. Kodlar AG-P01, AG-P02, AG-P03. Durum: "Hazırlık aşamasında". Büyük çerçevede soluk bir süreç şeması ve "İlk projemiz hazır olduğunda burada yayınlanacak." yazısı.
4. **Yayınlar** (açık zemin): akademik dizin görünümü; sütunlar Yıl, Tür, Başlık, Yazarlar. Tek yer tutucu satır: AG-Y01, "Yakında", "İlk yayınımız için bu alan ayrıldı." Diğer hücreler "—". Mobilde yatay taşma olmasın.
5. **Alt bilgi** (koyu zemin): logo, takımın bir cümlelik tanımı, bölüm menüsü.

Proje ve yayın öğeleri şimdilik hiçbir yere gitmeyecek: bağlantı, ok işareti, tıklanabilir görünüm veya hover efekti olmasın. İçerikler ayrı veri dosyalarında (projects.js, publications.js) dursun; ileride gerçek içerik tasarım kodu değiştirilmeden eklenebilsin. Detay sayfası yapma.

## Logo
Logoyu yeniden çizme veya değiştirme. JPG beyaz zeminli olduğu için koyu zeminde doğrudan kullanma. Şeffaf SVG/PNG sürümü gerekiyorsa benden iste; gelene kadar alt bilgide açık renkli bir alan içinde kullan.

## Yasaklar
- Giriş ekranında "solda yazı, sağda görsel" şeklinde ikiye bölünmüş düzen
- Mor-mavi geçişler, neon parlama, cam efekti (glassmorphism)
- Rastgele parçacıklar, bulanık renk lekeleri
- Yan yana üç aynı "ikon + başlık + açıklama" kartı
- Her başlığın üstünde hap etiket, emoji
- Yapay zekâ üretimi veya stok görseller, robot eli, hologram
- Uydurma sayı, proje, yayın, ortak, sponsor, yorum, kişi veya iletişim bilgisi
- "Geleceği şekillendiriyoruz" türü boş sloganlar, lorem ipsum
- Verdiğim animasyonun yerine kendi 3D logonu üretmek

## Kalite ve teslim ölçütleri
Bitti demeden önce siteyi tarayıcıda kendin test et:
- 1920×1080, 1440×900, 768×1024 ve 390×844 boyutlarında giriş sahnesinin başlangıç, orta ve son karelerinin ve tüm bölümlerin ekran görüntülerini al, incele, sorunları düzelt.
- Yatay kaydırma, kesilen Türkçe harf, üst üste binip okunmayan öğe ve konsol hatası olmasın.
- İleri ve geri kaydırma, pencere boyutu değiştirme, menüden atlama ve sayfayı ortasında yenileme sorunsuz çalışsın.
- Klavye ile gezinme, görünür odak, WCAG AA kontrastı ve azaltılmış hareket modu sağlansın. Başlık gerçek metin (h1) olsun.
- Hedef akıcı hareket (orta seviye cihazda 60 fps'ye yakın). Sahne görünmüyorken ağır çizim döngüsünü durdur.
- Üretim derlemesi hatasız alınsın.

Sonunda neyi test ettiğini, neyi test edemediğini, bilinen sınırları ve siteyi nasıl çalıştıracağımı kısaca yaz.

Şimdi yalnızca Aşama 0 ile başla.
