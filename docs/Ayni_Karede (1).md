# Aynı Karede · Yıldönümü fotokabini

**Uygulama rehberi ve kodlama asistanı için proje talimatı · Sürüm 3**

Tuğra dört fotoğrafın sol yarısını çeker. Sevgilisi başka bir cihazda, istediği zaman kendi pozlarıyla sağ yarıyı tamamlar. Birlikte oluşturdukları dört satırlık fotoğraf şeridini ikisi de kaydedebilir. Son çekimin ardından bir mektup açılır.

[Reels referansı](https://www.instagram.com/reel/DgQJZBvsqnB/) iki kişinin aynı fotoğrafı farklı zamanlarda tamamlaması fikrini gösteriyor. Zarf, dört pozun hikâyesi, vişne renkli mühür ve final mektubu bu projeye özgü tasarım kararları. Referansın marka adını, görsellerini, kodunu veya metinlerini alma.
## Mimari karar · Tek çift, iki cihaz

**Next.js ve TypeScript** ile tek bir uygulama geliştir. Vercel üzerinde Node.js sunucu uçları çalışsın. Kalıcı veri için Neon PostgreSQL kullan. Fotoğrafı ve poz bilgisini aynı veritabanında sakla.

| İhtiyaç | Araç | Gerekçe |
| --- | --- | --- |
| Zarf ve baskı hareketi | CSS, SVG ve Tailwind | Geçişler basit, ek animasyon bağımlılığı gerekmiyor. |
| Kamera ve çıktı | getUserMedia ve Canvas 2D | Canlı görüntü cihazda kalır. PNG tarayıcıda oluşturulur. |
| Onaylanan fotoğraflar | Sharp ve PostgreSQL bytea | Sunucu boyutu denetler, metadata alanlarını temizler ve JPEG'i tek işlemle kaydeder. |
| Farklı zamanlarda çekim | Neon ve pg | İki cihaz aynı kalıcı kayda erişir. Ayrı dosya deposu kurulmaz. |
| Özel davet | jose ve süreli çerez | Davetli hesap oluşturmadan katılır. |
| İlerleme | Görünür sekmede durum sorgusu | Aynı anda çevrimiçi olmak gerekmez. |

**Neden bu kadar altyapı yeterli?** Her şeritte sekiz adet 900 × 900 JPEG bulunur. Her biri en çok 512 KiB olursa görüntülerin toplamı en fazla 4 MiB olur. Bu hesap veritabanı ek yükü, yedek ve trafiği içermez. İstek başına tek kare taşı. İlerleme sorgularında görüntüleri çekme. İleride çok sayıda çifte açılacaksa veya orijinal çözünürlükte video saklanacaksa dosya depolama kararını yeniden değerlendir.

**Mahremiyet.** Bu tasarımda sunucu ve yetkili veritabanı yöneticisi içeriği okuyabilir. Uçtan uca şifreleme vaadinde bulunma. Sadece paylaşmak istediğin fotoğrafları onayla.

## Bu dosyayı nasıl kullanacaksın?

1. Dosyayı proje klasörüne koy. Henüz proje yoksa boş bir klasöre yalnızca bu dosyayı koyman yeterli.
2. Klasörü Codex, Cursor veya kullandığın kodlama asistanında aç. Aşağıdaki başlangıç komutunu gönder.
3. Önce örnek fotoğraflarla tek cihazda bütün hikâyeyi dene. Tasarımı beğendiğinde Neon bağlantısını ve ikinci cihazı ekle.
4. Gerçek fotoğrafları, isimleri ve mektubu en son ekle. Parola ve servis anahtarlarını sohbete yapıştırma.

### İlk komut

> Ayni_Karede.md dosyasının tamamını oku. Mevcut dosyaları ve Git durumunu incele. Bugün 01–06 adımlarını sırayla uygula. Her adımda çalışan kod üret, tanımlı kontrolleri çalıştır ve sonucu PROGRESS.md dosyasına kaydet. 06 sonunda örnek verili fotokabini yerelde çalıştır. Nasıl açıp iki rolü deneyebileceğimi anlat ve bu noktada dur. Neon’a bağlanma, uzak depoda değişiklik yapma ve yayınlama.

### Sonraki oturumlarda verilecek komutlar

| Ne zaman? | Kopyalanacak komut |
| --- | --- |
| Görünümü beğenince | Ayni_Karede.md ve PROGRESS.md dosyalarını oku. 07–10 adımlarını uygula. Migration ve test dosyalarını hazırla. Yalnızca yapılandırılmış yerel veya ayrılmış test ortamını kullan. |
| İki cihazı denemeden önce | 11–13 adımlarını uygula. Fotoğraf şeridi, mektup, silme ve iki tarayıcı testlerini doğrula. Test edilemeyen maddeleri açık bırak. |
| Yayına hazırlanırken | 14–15 adımlarındaki ayarları ve kontrol listesini hazırla. Vercel'e yayınlamadan önce eksikleri raporla. Gerçek davet oluşturma veya gönderme. |
| Ara verdikten sonra | Son doğrulanmış adımı PROGRESS.md üzerinden bul. Dosyalarla karşılaştır, yarım kalan kontrolü tamamla ve mevcut aşamanın sonuna kadar ilerle. |

**Çalışma kuralı.** Bir adımın kontrolü başarısızsa sorunu çöz ve tekrar dene. Harici bir anahtar eksikse örnek verilerle yapılabilen işleri tamamla. Başarılı görünmek için erişim denetimlerini kapatma. İlk komutun kapsamı özellikle yerel prototiple sınırlı. Tüm uygulamayı tek oturumda hazırlatmak istersen şu komutu kullan.

> Ayni_Karede.md dosyasındaki 01–15 adımlarını sırayla ele al. Uygulamayı, migration dosyalarını ve testleri tamamla. Yerel veya ayrılmış test ortamında doğrula. 14–15 için yayın hazırlıklarını ve prova listesini hazırla. Canlıya yayınlama, gerçek davet oluşturma veya mesaj gönderme. Benim yapacağım işlemleri ve denemediğin durumları ayrıca raporla.

Her adımın ardından şu formatı kullan. Gerçek fotoğraf, davet bağlantısı veya gizli değer kaydetme.

```md
## Adım 04 — Kamera
- Durum: Devam ediyor
- Değişen dosyalar:
- Çalıştırılan komut ve sonuç:
- Elle kontrol edilen davranış:
- Denenemeyen durum ve nedeni:
- Sonraki işlem:
```

## Yol haritası

| Aşama | Adımlar | Elinde ne olacak? |
| --- | --- | --- |
| A · Yerel prototip | 01–06 | Zarf, kamera, iki rol, dört poz ve örnek final |
| B · İki cihaz | 07–10 | Özel depolama, davet ve kaldığı yerden devam |
| C · Hatıra ve doğrulama | 11–13 | İndirilebilir şerit, mektup, temizlik ve test raporu |
| D · Yayın hazırlığı | 14–15 | Vercel kurulum planı, prova ve gerçek davet kontrolü |

---

# A · Önce tek cihazda çalışan fotokabin

## 01 · Kapsamı belirle ve kişisel içeriği hazırla

**Amaç.** İlk denemede hiçbir özel bilgi gerektirmeden sürprizin tamamını görebilmek.

1. İki rol tanımla. **Hazırlayan** sol tarafı çeker, daveti oluşturur ve sonucu görür. **Davetli** sağ tarafı çeker, son kontrolü yapar ve şeridi tamamlar.
2. İlk sürümde tek çifte odaklan. Üyelik sistemi, herkese açık profil, canlı görüntülü görüşme, mesajlaşma, yapay zekâ servisi ve genel galeri ekleme.
3. Bir şerit için dört farklı ipucu ve tek mektup hazırla. Eksik isim varsa “İkimiz”, eksik tarih varsa boş alan kullan. İlişkinin başlangıç tarihini veya kaçıncı yıl olduğunu tahmin etme.
4. Denemelerde insan fotoğrafı yerine yönleri belirgin örnek çizimler kullan. Her sol kareye L1–L4, her sağ kareye R1–R4 etiketi koy. İlk çiftte iki yarım kalp çiz. Böylece ters görüntü ve sıra hataları anlaşılır.
5. Aşağıdaki tercihleri tek bir ayar dosyasından değiştirilebilir yap.

| Tercih | Başlangıç değeri | Nerede kullanılır? |
| --- | --- | --- |
| Kapak | Dört fotoğraf çektim. Hepsinde sana yer bıraktım. | Davet zarfı |
| Gönderen | Tuğra | Mektup imzası |
| Hitap | Sevgilim | Mektubun başlangıcı |
| Süre | 3 saniye | İptal edilebilir çekim sayacı |
| Fotoğraf | Siyah beyaz | Önizleme ve kayıt |
| Saklama | Oluşturmadan itibaren 30 gün | Davet ve sonuç ekranı |
| Dil ve saat | tr-TR / Europe/Istanbul | Tarih ve erişim bitişi |

**Geçiş kontrolü.** Örnek ekranlarda şu sırayı izle. Dört sol poz → davet → zarf → dört sağ poz → son kontrol → şerit → mektup. İki kişinin aynı anda çevrimiçi olması gerekmiyor.

## 02 · Projeyi kur ve dosyaları ayır

**Teknoloji seçimi**

- Next.js App Router ve TypeScript ile arayüzü ve sunucu uçlarını aynı projede tut. Vercel'de sunucu işlevleri gerektiği için statik dışa aktarımı açma.
- Tailwind CSS ile yerleşimi, CSS ve SVG ile zarfı ve baskı hareketini oluştur. İlk sürümde ek animasyon kütüphanesi gerekmez.
- Kamera ve PNG tarayıcıda çalışır. Sunucuda Sharp ve pg için Node.js çalışma ortamını kullan. Fotoğrafları base64 metne çevirmeden sakla.
- Vitest ile hesapları ve durum geçişlerini, Playwright ile iki bağımsız tarayıcı oturumunu dene.

**Kurulum**

1. Önce package.json, kilit dosyası ve mevcut dizinleri incele. Kurulu bir projede ikinci proje oluşturma. Var olan paket yöneticisini koru. Aşağıdaki örnekler npm kullanır.
2. Desteklenen bir Node.js LTS sürümü seç. Yerel ve Vercel ana sürümlerini eşleştir. Önce ortamı doğrula.

```bash
node --version
npm --version
git status --short
```

3. Yalnızca bu belgenin bulunduğu klasörde sıfırdan başlıyorsan aşağıdaki komutlarla uygulamayı alt klasöre kur. Böylece kurulum aracı mevcut belgeyle çakışmaz. Git deposu üst klasördeyse Vercel proje kökünü daha sonra ayni-karede olarak seç. Asistanın belgeye erişebilmesi için üst klasörü açık tut.

```bash
npx create-next-app@latest ayni-karede --ts --tailwind --eslint --app --src-dir --use-npm --import-alias "@/*" --yes
cd ayni-karede
npm install -D vitest @playwright/test
npx playwright install chromium
npm run dev
```

4. Mevcut uygulamada yalnızca eksik bağımlılıkları kur. Paket betiklerine typecheck için `tsc --noEmit`, lint için `eslint .`, test için `vitest run`, test:e2e için `playwright test` ekle. Vitest ve Playwright'ın aynı testleri toplamasını engelle.
5. Uygulama içinde şu sorumlulukları ayır. Sunucu kodunu istemci bileşenlerinden içe aktarma.

| Konum | Görev |
| --- | --- |
| src/app/page.tsx | Kişisel bilgi göstermeyen ana sayfa |
| src/app/hazirla/page.tsx | Hazırlayan girişi ve sol çekimler |
| src/app/davet/page.tsx | Davet doğrulama, zarf ve sağ çekimler |
| src/app/sonuc/page.tsx | Yetki kontrolü, şerit ve mektup |
| src/app/api/ | Kimlik, şerit, fotoğraf ve temizlik işlemleri |
| src/components/booth/ | Kamera, sayaç, poz kılavuzu ve deklanşör |
| src/components/gift/ | Zarf, fotoğraf şeridi ve mektup |
| src/lib/booth/ | Durum kuralları, kırpma, baskı koordinatları |
| src/lib/server/ | Sunucu ayarları, yetki ve Neon bağlantısı |
| db/migrations/ | Sıralı SQL değişiklikleri |
| tests/ | Hesap, erişim ve iki tarayıcı senaryoları |

**Geçiş kontrolü.** Yerel geliştirme adresini aç. Türkçe karakterler düzgün görünmeli, ana sayfa kamera izni istememeli ve veritabanı bağlantısı eksikken yerel örnek mod çalışabilmeli. Bu aşamada geliştirme ortamında BOOTH_MODE=demo ayarını kullan.

## 03 · Görsel dili ve zarfı tasarla

**İlk izlenim.** Telefon ekranında ortalanmış, üzerinde tek satırlık bir hitap olan kapalı zarf görünsün. Üst kenardan küçük bir fotoğraf şeridi çıksın. Birincil eylem “Zarfı aç” olsun. Uygulamanın teknik adı, menü veya özellik kartları bu ekranda görünmesin.

| Öğe | Değer | Kullanım |
| --- | --- | --- |
| Kâğıt | #FAF4E9 | Sayfa ve fotoğraf kenarları |
| Mürekkep | #26221F | Metinler ve ikonlar |
| Vişne | #79243B | Mühür, ana buton ve seçili poz |
| Gölge | rgba(38,34,31,0.12) | Zarfın ve çıkan şeridin altı |
| Başlık | Türkçe destekli yerel serif, 30–46 px | Hitap ve sonuç |
| Metin | Sistem yazı tipi, 16–18 px | Yönergeler ve hata açıklamaları |

1. Zarfı kâğıt gövde, arka kapak, kart, ön yüz ve mühür olarak ayrı SVG veya CSS katmanlarına ayır. Hazır marka görseli kullanma.
2. Dokununca mührü 150 ms içinde soldur, kapağı 400 ms içinde aç, kartı 500 ms içinde yukarı taşı. İkinci dokunuş yeni bir geçiş başlatmasın. Hareket azaltma tercihinde doğrudan ilk poza geç.
3. Telefonda kenarlarda 16 px boşluk, en az 44 × 44 px dokunma alanı kullan. Alt düğmeleri cihazın güvenli alanının üstünde tut. Kısa ekranlarda sayfanın kaymasına izin ver.
4. Masaüstünde çekim alanını en fazla 760 px genişlikte tut. Sağında dört küçük satırdan oluşan bir şerit göster. Telefonda bu önizlemeyi dört küçük ilerleme düğmesine indir.
5. Klavyeyle açılabilen gerçek butonlar, görünür odak, sayısal ilerleme ve açıklayıcı etiketler kullan. Dekoratif mühür ekran okuyucuda tekrarlanmasın.

**Geçiş kontrolü.** 360 × 640, 390 × 844 ve 1440 × 900 boyutlarında zarf, ana metin ve düğme çakışmamalı. Zarf açılınca henüz kamera izni istenmemeli.

## 04 · Kamera, galeri ve doğru kırpma

1. “Kamerayı aç” düğmesine basılınca ön kamera iste. Ses isteme. Video öğesine playsInline ve muted ekle. Video boyutları sıfırsa deklanşörü etkinleştirme.
2. Kamera izninin beklenmesi, reddedilmesi ve cihazın meşgul olması için ayrı durumlar göster. Her durumda galeriden devam edilebilsin. Kullanıcı beklerken vazgeçerse sonradan açılan akışı hemen durdur.
3. Ön kamerayı aynalı göster. Görüntüyü kaydederken aynı dönüşümü ham videoya yalnızca bir kere uygula. Kaydedilen görselin üstüne ikinci bir CSS aynalama ekleme. Galeri fotoğrafına otomatik ayna uygulama.
4. Videonun merkezindeki kareyi kırp. Kamera CSS önizlemesinde ortalanmış kare ve object-fit: cover kullan. Hesabı ekran boyutundan bağımsız tut.

```ts
export function squareCrop(width: number, height: number) {
  if (width <= 0 || height <= 0) throw new Error("Görüntü hazır değil")
  const size = Math.min(width, height)
  return { x: (width - size) / 2, y: (height - size) / 2, size }
}
```

5. 1920 × 1080 video için soldan 420 px, 1080 × 1920 video için üstten 420 px kesilmesini test et. Kareyi 900 × 900 px alana çiz. Kamera önizlemesi, onay ekranı ve çıktı aynı kırpmayı kullanmalı.
6. Galeride görsel yönünü düzelt, ardından kullanıcıya kaydırma ve yakınlaştırma ver. Fotoğrafın kenarını aşan boşluk oluşmasın. Desteklenmeyen HEIC dosyası için JPEG veya PNG seçilmesini iste.
7. Siyah beyaz görünümü kaydedilen piksellere uygula. Tarayıcıda filtre desteklenmiyorsa RGB kanallarını ortak parlaklık değerine dönüştür. Yalnızca CSS filtresine güvenme.
8. Kamera kapatıldığında veya bileşen kaldırıldığında bütün track'leri durdur. Sayaçları iptal et, geçici nesne adreslerini serbest bırak. Arka plandan dönünce kendiliğinden fotoğraf çekme.

**Geçiş kontrolü.** Üzerinde yazı bulunan bir kâğıtla dene. Önizleme ile kayıt aynı yönde olmalı. Kamera reddedildiğinde galeriden fotoğraf seçip aynı onay ekranına gelebilmelisin.

## 05 · Dört pozu yönet ve tekrar çekimi güvenilir yap

### Dört pozun küçük hikâyesi

| Kare | Tuğra'nın yapacağı | Sevgilisinin göreceği ipucu |
| --- | --- | --- |
| 01 | Sağ kenara yarım kalp yap | “Kalbin diğer yarısı sende.” |
| 02 | Ortaya doğru dönüp gülümse | “Şimdi bana doğru bak.” |
| 03 | Komik bir yüz ifadesi seç | “Bakalım beni taklit edebilecek misin?” |
| 04 | Ortaya doğru eğil | “Biraz yaklaş, bu bizim yıldönümü fotoğrafımız.” |

İlk karede orta çizgiye küçük bir kalp kılavuzu yerleştir. İkinci kişi elini hizalayabilsin. Kılavuz, sayaç ve butonlar çıktıya girmesin.

**Her pozun döngüsü**

1. İlgili satırın ipucunu ve “1 / 4” benzeri sayacı göster. Hazırlayan solda kendini, sağda kâğıt dokulu boş alanı görsün. Davetli solda kayıtlı pozu ve sağda kendi kamerasını görsün.
2. Deklanşöre basıldığında 3 → 2 → 1 geri sayımını başlat. Bu sırada ikinci basışın yeni sayaç açmasını engelle. “İptal” canlı önizlemeye dönsün.
3. Kareyi dondur. “Tekrar çek” geçici görüntüyü bıraksın. “Bunu kullan” kaydı başlatsın. Onaydan önce ağ isteğiyle görüntü gönderme.
4. Kayıt sürerken “Kaydediliyor…” göster. Başarısızsa önizlemeyi koru ve “Tekrar dene” göster. Yenilemenin kaydedilmemiş pozu kaybettireceğini açıkla.
5. Başarıdan sonra ilk eksik pozisyona ilerle. Dört fotoğraf tamamlandıysa kontrol ekranına geç. Küçük pozlara dokunarak tek kareyi değiştirmeye izin ver. Yeni kayıt başarıyla bitene kadar eski onaylı kareyi koru.
6. Hazırlayan “Davet oluştur” dediğinde sol taraf sabitlenir. Davetli “Şeridi tamamla” dediğinde sağ taraf da kilitlenir. Son onaydan önce “Bundan sonra pozları değiştiremeyeceksin” uyarısını göster.

**Geçiş kontrolü.** İkinci pozu değiştir, üçüncüde sayacı iptal et, dördüncüde iki kez hızlıca onayla. Sonuçta tam dört farklı konum olmalı. Kılavuz çizgileri görüntüye basılmamalı.

## 06 · Sunucusuz prova ve ilk tasarım incelemesi

1. Bileşenlerin kullandığı işlemleri tek bir arayüzde topla. Örnek mod ve gerçek sunucu aynı işlemleri desteklesin. Yeni şerit, durum getir, kare kaydet, davet oluştur, daveti aç, tamamla ve sil.
2. Yerel örnek modda yalnızca bellekte örnek veri tut. Sayfa yenilenince örnek akışın sıfırlanacağını belirt. Gerçek davet taklidi yapan paylaşılabilir bir URL verme.
3. Geliştirmeye özel “Davetli görünümüne geç” düğmesiyle aynı sayfada rolü değiştir. Üretim derlemesinde bu düğmeyi ve ilgili erişim yolunu kaldır.
4. L1–R1 ile başlayan dört satırı basit bir önizlemede göster. Mektubun örnek metnini yalnızca son onaydan sonra göster. Yüksek çözünürlüklü çıktı 11. adımda tamamlanacak.
5. Zarf, ikinci çekim, son kontrol ve mektup ekranlarını örnek verilerle incele. Göze çarpan yerleşim sorunlarını sonraki aşamadan önce düzelt.

**Geçiş kontrolü.** Tek tarayıcıda her iki rolü de oynayabiliyor, bir kareyi değiştirebiliyor ve sonuçtan başa dönebiliyorsan A aşaması tamam. Yalnızca 01–06 için verilen ilk komutu kullandıysan burada dur.

---

# B · İki cihaz arasında gerçek çekim

## 07 · Neon test veritabanını ve gizli ayarları hazırla

**Tuğra'nın yapacağı işlemler**

1. Neon’da boş bir test veritabanı oluştur. Vercel işlevlerine yakın bir bölge seç. Test verisi için gerçek fotoğraflar içeren üretim kopyası kullanma.
2. Şema sahibi bağlantısını yalnız migration için kullan. Yönetim oturumunda uygulama için bağımsız bir booth_app giriş rolü hazırla. Bu role yönetim ve tablo sahipliği verme. Neon bağlantı ekranında bu rolü seçip havuzlu bağlantı adresini al. Sağlayıcının TLS ayarlarını koru.
3. Proje kökünde .env.example dosyasını .env.local olarak kopyala. Mevcut .env.local varsa üzerine yazma. Değerleri yalnızca yerel dosyaya gir. Geliştirme sunucusunu yeniden başlat.
4. Hazırlayan parolası için parola yöneticisinden güçlü ve benzersiz bir değer al. SESSION_SECRET ve CRON_SECRET için ayrı değerler üret. Örneğin her biri için ayrı ayrı `openssl rand -hex 32` çalıştır. Üretilen değerleri ekran görüntüsüne veya repoya koyma.

**Uygulamanın yapacağı işlemler**

```bash
npm install pg server-only sharp jose
npm install -D @types/pg
git check-ignore .env.local
```

Son komut dosya adını göstermiyorsa .gitignore ayarını düzelt. Örnek dosyanın sürüm kontrolüne alınabildiğini ayrıca doğrula.

```dotenv
BOOTH_MODE=demo
APP_ORIGIN=http://localhost:3000
DATABASE_URL=
OWNER_PASSWORD=
SESSION_SECRET=
CRON_SECRET=
OWNER_NAME=Tuğra
PARTNER_NAME=
SALUTATION=Sevgilim
ANNIVERSARY_DATE=
LETTER=
RETENTION_DAYS=30
```

| Değişken | Kural |
| --- | --- |
| BOOTH_MODE | Yerel prova için demo, bağlanmak için live. Üretim ortamında demo kapalı. |
| APP_ORIGIN | Tarayıcıdaki tam protokol ve alan adı. Sonda eğik çizgi, yol veya sorgu olmasın. |
| DATABASE_URL | Uygulama rolünün havuzlu PostgreSQL adresi. Şema sahibi parolasını uygulamaya ekleme. |
| OWNER_PASSWORD | Hazırlayanın girişinde sunucuda doğrulanır. Davetliye verilmez. |
| SESSION_SECRET | Oturum imzası için kullanılır. Değiştirilirse mevcut çerezler geçersiz olur. |
| CRON_SECRET | Yalnızca zamanlanmış temizlik isteğini doğrular. |
| ANNIVERSARY_DATE | YYYY-MM-DD biçiminde gerçek takvim günü. Bilinmiyorsa boş bırak. |
| LETTER | Davet oluşturulurken saklanacak özel metin. Önizleme ortamında örnek metin kullan. |
| RETENTION_DAYS | Pozitif tam sayı. Yeni şeridin expires_at değeri oluşturma anında bir kez hesaplanır. |

Veritabanı kodunu server-only modülüne koy. Modül kapsamında küçük bir pg.Pool oluştur. Her istekte yeni havuz oluşturma. Tüm sorguları parametrelerle çalıştır. Bağlantı adresini, JPEG içeriklerini ve özel metinleri loglama. Sırlara NEXT_PUBLIC_ öneki ekleme. Live modda ayar eksikse özel uçları kapat.

**Geçiş kontrolü.** Demo modu bağlantısız çalışmalı. Live modda sunucudan SELECT current_user çalıştırınca booth_app görünmeli. Hatalı bağlantı kullanıcıya sır içermeyen hata döndürmeli.

## 08 · Tabloları ve geçiş kurallarını oluştur

**Önce migration dosyasını oluştur.** Aşağıdaki başlangıç şeması yeni ve boş bir test projesi içindir. Mevcut şemada önce isim çakışmalarını incele. Mevcut verileri silen sıfırlama komutları kullanma. Önce booth_app rolünü oluştur. SQL dosyasını şema sahibi uygular.

```sql
begin;

create table public.booth_sessions (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'draft'
    check (status in ('draft','invited','completed','revoked')),
  invite_hash text unique,
  invite_version integer not null default 0 check (invite_version >= 0),
  revision bigint not null default 0,
  gift jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  completed_at timestamptz,
  check (expires_at > created_at),
  check (status <> 'completed' or completed_at is not null),
  check (status not in ('invited','completed') or invite_hash is not null)
);

create table public.booth_photos (
  session_id uuid not null references public.booth_sessions(id) on delete cascade,
  side text not null check (side in ('left','right')),
  position smallint not null check (position between 1 and 4),
  jpeg bytea not null check (octet_length(jpeg) between 1 and 524288),
  request_id uuid not null unique,
  created_at timestamptz not null default now(),
  primary key (session_id, side, position)
);

create index booth_expiry_idx on public.booth_sessions(expires_at);
revoke all on public.booth_sessions, public.booth_photos from public;
grant usage on schema public to booth_app;
grant select, insert, update, delete on public.booth_sessions,
  public.booth_photos to booth_app;

commit;
```

**Uygulama sırası**

1. Şemayı db/migrations/001_booth.sql olarak kaydet. Test veritabanında şema sahibiyle Neon SQL Editor üzerinden bir kez uygula. Dosya adını ve zamanı kaydet.
2. Yeni kayıt açarken sunucu süresini kullan. gift alanına isimleri, tarihi, mektubu ve poz metinlerini o şerit için kopyala. Davet oluştururken son içeriği dondur. Sonraki ayar değişikliği eski bir şeridin mektubunu değiştirmesin.
3. Tüm durum değiştiren işlemlerde aynı şerit satırını işlem içinde kilitle. Durum, süre, davet sürümü ve beklenen revision değerini yeniden doğrula. Başarıda revision artır. İstemcinin bildirdiği sayıya güvenmeden pozları veritabanından say.
4. pg.Pool üzerinden tek bağlantı al. BEGIN, SELECT ... FOR UPDATE, denetimler, poz güncellemesi ve COMMIT aynı bağlantıda çalışsın. Hata halinde ROLLBACK yap, finally içinde bağlantıyı havuza geri bırak.
5. Yetkiyi sunucuda doğrula. Okumaları şerit kimliği, rol, süre ve izin verilen tarafla sınırla. Durum sorgusunda SELECT * kullanma. Giriş denemeleri için ikinci migration ile kısa ömürlü sayaç tablosu ekle. Uygulama rolüne gereken izinleri ver. Süresi dolan sayaçları günlük görevde sil.

| Mevcut durum | Kim ne yapabilir? | Sonraki durum |
| --- | --- | --- |
| draft | Hazırlayan sol 1–4 konumlarını düzenler | Dört sol kare + davet onayı → invited |
| invited | Davetli sağ 1–4 konumlarını düzenler | Sekiz kare + final onayı → completed |
| invited veya completed | Hazırlayan bağlantıyı yeniler, sağ kareler korunur | Durum aynı, invite_version artar |
| completed | İki taraf sonucu okuyabilir ve indirebilir | Pozlar değişmez |
| Her aktif durum | Hazırlayan silmeyi onaylar | revoked, erişim kapanır |
| Süresi dolmuş veya revoked | Yalnız temizlik işlemi | Dosyalar silinince kayıt kaldırılır |

**Geçiş kontrolü.** Aynı şeride ikinci bir sol 1 satırı eklemek, 0 veya 5 konumuna yazmak ve tanımsız taraf kullanmak reddedilmeli. Üç sol pozla davet ve yedi toplam pozla final oluşturulamamalı. SQL kısıtları ile uygulama kontrollerini ayrı ayrı dene.

## 09 · Girişi, daveti ve erişim yetkilerini kur

**Hazırlayan**

1. /hazirla sayfasında parola formu göster. Doğrulamayı sunucuda yap. Başarısız denemeleri farklı sunucu örneklerinde de çalışan kalıcı bir sayaçla sınırla. Önerilen başlangıç sınırı 15 dakikada 5 başarısız deneme. Süre sonunda tekrar izin ver. Ham IP ve parola kaydetme.
2. Başarıda imzalı, süreli oturum çerezi ver. Hazırlayan için en fazla 12 saat önerilir. Süresi dolunca tekrar girişten sonra mevcut şeridi seçebilmesini sağla. Yanlışlıkla yeni şerit oluşturma.
3. Başarılı dört çekimden sonra “Davet oluştur” butonunu etkinleştir. Sunucu güvenli rastgele 32 bayt üretip base64url biçimine dönüştürsün. Veritabanında yalnızca SHA-256 özetini tut. Ham değeri sadece oluşturma yanıtında göster.

**Davetli**

1. Bağlantıyı güvenilir APP_ORIGIN ile `/davet#<anahtar>` biçiminde oluştur. “Bağlantıyı bilen kişi şeride erişebilir. Sadece davet ettiğin kişiyle paylaş.” uyarısı göster.
2. Davet sayfası adresin # sonrasındaki kısmını belleğe alsın. Geçmişteki mevcut adresi history.replaceState ile temizlesin. Sunucuya POST gövdesinde iletsin. Sorgu parametrelerine, localStorage'a veya hata izlemeye yazmasın.
3. Sunucu özet, durum ve süreyi karşılaştırsın. Başarıda yalnız o şerit ve davet sürümü için imzalı misafir oturumu versin. Önerilen süre en fazla 24 saat ve hiçbir zaman şerit bitişinden uzun olmasın. Oturum bittiğinde orijinal davet tekrar açılabilir.
4. Temizlenmiş adres yenilenince geçerli çerezle devam et. Yeni sekmede farklı ve geçersiz bir anahtar varsa önceki şeridi yanlışlıkla gösterme. Ağ hatasında bellekteki anahtarla yeniden deneme sun.
5. Zarf açıldıktan sonra ilk görüntüyü getir. “Yalnızca onayladığın kareler Tuğra ile paylaşılır. Bu şeride [tarih ve saat] sonrasında erişilemez.” bilgisini kameradan önce göster.

**Ortak kurallar**

- Hazırlayan ve davetli için ayrı çerez adı kullan. Rolü istemcideki düğmeye göre seçme. İki çerez de bulunursa işlem için istenen role ait çerezi doğrula. Sonuçta yanlış şerit açılmaması için rol ve şeridi birlikte denetle.
- HttpOnly, SameSite=Lax, Path=/ ve HTTPS üzerinde Secure kullan. Durum değiştiren tarayıcı isteklerinde Origin değerini tam eşleştir. Özel yanıtları `Cache-Control: private, no-store` ile ver. Sayfalarda üçüncü taraf takip aracı çalıştırma.
- “Bağlantıyı kopyala” yalnızca yeni üretilen bağlantıyı kopyalar. Sayfa kapandıktan sonra ham anahtar yeniden okunamaz. “Yeni bağlantı oluştur” önceki daveti ve eski misafir çerezlerini geçersiz kılar. Bu sonucu onaydan önce açıkla.
- Yeni bağlantı önceden çekilmiş fotoğrafları korur. Başka bir kişiye göndermek için yeni şerit aç. Daha önce indirilmiş bir fotoğrafın bağlantı yenilemeyle geri alınamayacağını belirt.
- Destekleniyorsa sistem paylaşım penceresini kullanıcı dokunuşuyla aç. Paylaşım cümlesi “Birlikte çekilmediğimiz dört fotoğrafımız var. Tamamlar mısın?” olsun. Uygulama kendiliğinden mesaj göndermesin.

**Geçiş kontrolü.** İki bağımsız tarayıcı profili kullan. Birincide bağlantıyı yenile. İkincide eski davet ve açık oturum sonraki istekte kapanmalı. Yeni davet aynı onaylanmış karelerle devam etmeli.

## 10 · Fotoğrafları yükle ve iki cihazı eşitle

**API sözleşmesi.** Aşağıdaki uçları Next.js Route Handler olarak uygula. [id] şerit kimliğidir ve tek başına yetki sağlamaz.

| İstek | Kim kullanır? | Sonuç |
| --- | --- | --- |
| POST /api/owner/login | Hazırlayan | Parolayı doğrular, çerez verir |
| POST /api/logout | İlgili rol | İlgili çerezi temizler |
| POST /api/booths | Hazırlayan | Yeni taslak ve bitiş zamanı |
| GET /api/booths | Hazırlayan | Kendi şeritlerinin sınırlı özeti |
| POST /api/booths/[id]/invite | Hazırlayan | İlk davet veya onaylı yenileme |
| POST /api/invite/exchange | Bağlantı sahibi | Daveti çereze dönüştürür |
| GET /api/current | Geçerli oturum | Yetkili rolün aktif şeridini bulur |
| GET /api/booths/[id] | İki rol | Durum, revision, onaylı konumlar ve bitiş zamanı |
| PUT /api/booths/[id]/photos/[position] | Yetkili taraf | Tek onaylı kareyi kaydeder |
| GET /api/booths/[id]/photos/[side]/[position] | Yetkili oturum | Özel JPEG verisi |
| POST /api/booths/[id]/complete | Davetli | Son kontrolü yapar ve kilitler |
| GET /api/booths/[id]/letter | İki rol | Yalnızca tamamlandıktan sonra mektup |
| DELETE /api/booths/[id] | Hazırlayan | Erişimi kapatır, silmeyi başlatır |
| GET /api/cron/cleanup | Zamanlayıcı | Süresi geçmiş verileri temizler |

**Bir fotoğrafın yolculuğu**

1. İstemci onayda 900 × 900 JPEG Blob, benzersiz request_id ve son revision değerini yollar. Aynı kaydı yeniden denerken aynı request_id kullanılır. Tek istekte tek dosya gönder.
2. Sunucu, fotoğrafın sol veya sağ sütuna ait olduğunu doğrulanmış rolden belirler. Süreyi, durumu ve 1–4 konumunu denetler. Şerit kimliğini yetkili oturumla eşleştir.
3. En çok 2 MiB ve en çok 16 milyon giriş pikseli kabul et. JPEG, PNG veya WebP içeriğini gerçekten çözümle. Uzantıya güvenme. Bozuk, çok kareli veya aşırı büyük dosyayı reddet. Sunucuda yönü düzelt, kare boyutunu doğrula, metadata olmadan JPEG olarak yeniden kodla.
4. JPEG kalitesini 88 ile başlat, gerekirse 82, 76 ve 70 değerleriyle tekrar dene. 512 KiB sınırına sığmazsa önceki kareyi koru ve daha sade bir fotoğraf iste. JPEG verisini pg sorgusuna Buffer parametresi olarak geçir.
5. Veritabanı işleminde önce tekrar gönderilen başarılı isteği tanı. Aynı kapsamda kayıtlıysa önceki sonucu döndür. Yeni istekte sürüm ve durum denetimlerini tekrarla. Fotoğraf satırını güncelle, revision artır. Başka cihaz değişiklik yaptıysa 409 döndür ve güncel durumu getir.
6. Aynı transaction içinde (session_id, side, position) anahtarına göre INSERT ... ON CONFLICT DO UPDATE ile JPEG ve request_id değerlerini güncelle. Revision aynı işlemde değişsin. Kayıt başarısız olursa eski fotoğraf korunur. Başarı yanıtı kaybolursa aynı kimlikle tekrarlanan istekte revision tekrar artmasın.
7. Fotoğrafları yetkili aynı alan adı üzerinden sun. Durum yanıtına JPEG baytları, davet özeti, sunucu anahtarı, mektup veya ham veritabanı satırı ekleme. Finalden önce hazırlayan yalnızca sağ taraftaki ilerleme sayısını görsün. Davetliye onayladığı sağ kareleri ve ilgili sol kareleri göster.
8. Hazırlayan bekleme ekranında her 5 saniyede yalnızca durumu sorgula. Önceki sorgu bitmeden yenisini başlatma. Sekme gizlenince dur, geri dönünce hemen kontrol et. Final, iptal veya sona erme halinde dur. Hatalarda aralığı kademeli artır.
9. Son onay sırasında her iki tarafta 1–4 konumlarının eksiksiz olduğunu doğrula. Aynı revision ile transaction içinde tekrar kontrol et ve tamamla. Yinelenen final isteği ikinci sonuç üretmesin.

**Kullanıcıya gösterilecek hatalar**

| Durum | Mesaj ve sonraki işlem |
| --- | --- |
| Kamera engellendi | “Kameraya erişemedim. İstersen galerinden bir fotoğraf seç.” |
| İnternet kesildi | “Bu kare henüz kaydedilmedi.” Önizlemeyi koru ve tekrar dene. |
| 401 / 403 | “Oturumun sona erdi.” İlgili girişe veya asıl davete yönlendir. |
| 409 | “Şerit başka bir ekranda değişti.” Güncel kareleri getir ve yeni seçim iste. |
| 413 / 415 | “Bu fotoğrafı açamadım. Daha küçük bir JPEG veya PNG seç.” |
| 429 | “Biraz bekleyip tekrar dene.” Varsa kalan süreyi göster. |
| Geçersiz, silinmiş veya süresi dolmuş davet | “Bu davet artık açık değil.” İsim veya fotoğraf gösterme. |

**Geçiş kontrolü.** Hazırlayanda dört sol kareyi kaydet. İkinci profilde iki sağ kareyi onayla ve yenile. Üçüncü sağ kare açılmalı. İnterneti kesip son kareyi dene. Bağlantı gelince yükleme aynı poz için tek kayıt bırakmalı.

---

# C · İndirilebilir hatıra ve son kontroller

## 11 · Fotoğraf şeridini bas ve mektubu aç

**Kullanıcının gördüğü sıra**

1. Dört sağ poz bitince sekiz parçayı küçük bir şeritte göster. Her satır altında “Bu pozu yenile” olsun. “Şeridi tamamla” ile son onayı al.
2. Sunucu completed döndüğünde kamerayı tamamen kapat. Fotoğraf şeridi dar bir baskı yuvasından yaklaşık 1,6 saniyede çıksın. Görüntü hazırlanana kadar “Fotoğraflarımız hazırlanıyor” yaz. Ağ bekleme süresini animasyon süresine bağlama.
3. Üstte “Artık aynı karedeyiz.” metni, altta “Fotoğrafı kaydet” ve “Mektubunu aç” düğmeleri bulunsun. Kullanıcı isterse önce mektubu okuyabilsin. Yenileme sonrasında baskı animasyonunu geçebilsin.
4. Tarihi Europe/Istanbul saat diliminde göster. Yalnızca takvim günü olan yıldönümü tarihini saat dilimi dönüşümüyle kaydırma. Saklama bitişi için gün ve saati ayrı, açık bir cümlede göster.

**PNG üretim tarifi**

| Satır | Sol başlangıç (x, y) | Sağ başlangıç (x, y) | Her parçanın ölçüsü |
| --- | --- | --- | --- |
| 1 | (60, 60) | (960, 60) | 900 × 900 |
| 2 | (60, 980) | (960, 980) | 900 × 900 |
| 3 | (60, 1900) | (960, 1900) | 900 × 900 |
| 4 | (60, 2820) | (960, 2820) | 900 × 900 |

- Tuvali 1920 × 4020 px oluştur ve tamamını krem rengine boya. Yatayda 60 + 900 + 900 + 60 = 1920 px. Dikeyde 60 + 4 × 900 + 3 × 20 + 300 = 4020 px.
- Aynı satırdaki iki yarıyı boşluksuz birleştir. Listeyi yüklenme sırasına göre çizme. position ve side ile yerleştir. Bir parça eksikse boş PNG indirmek yerine o parçayı yeniden getir.
- Son 300 px alana ortalanmış isimleri ve varsa tarihi çiz. Yazı tiplerinin yüklenmesini bekle. İsimler uzunsa ölçerek küçült veya iki satır kullan. Türkçe harfleri “Tuğra · ŞİĞÜÖÇ · ı” metniyle doğrula.
- Kamera arayüzünü ekran görüntüsü olarak alma. Yalnız sekiz fotoğrafı ve alt yazıyı çiz. Mektup, davet, sayaç ve poz ipuçları PNG'ye girmesin.
- Fotoğrafları mümkünse sırayla çözümle, çizdikten sonra geçici kaynakları bırak. toBlob ile image/png üret. Dosya adı `ayni-karede.png` olsun. Hazırlık tamamlanmadan indirme düğmesini açma.
- Mobil tarayıcı dosya paylaşımını destekliyorsa dokunmayla paylaşım menüsünü aç. Desteklemiyorsa indirme bağlantısı veya tam boy görsele uzun basarak kaydetme seçeneği göster. Paylaşım iptal edilirse başarı mesajı verme. Bellek yetmezse açıkça etiketlenmiş 960 × 2010 px küçük sürümü ikinci seçenek olarak sun.

**Mektup**

Mektubu yalnızca yetkili final ekranında, “Mektubunu aç” seçilince getir. Düz metin olarak işle. Satır sonlarını koru. Mektubu açılış HTML'ine, sayfa başlığına, istemci paketine veya bağlantı önizlemesine ekleme. Kapatıldığında kullanıcı aynı şeride dönsün.

Aşağıdaki taslağı kendine göre değiştir. Köşeli parantezli kısımlar tamamlanmadan gerçek daveti oluşturma.

> [Sana özel hitabım],
>
> [Birlikte yaşadığımız küçük bir an] hâlâ aklıma geliyor. En çok da [o anın yalnızca ikimizin bildiği ayrıntısı].
>
> Bu dört fotoğrafı çekerken senin karşı tarafta nasıl bir yüz yapacağını tahmin etmeye çalıştım. Özellikle üçüncü kareyi çok merak ediyorum.
>
> Bir sonraki şeridi [birlikte gitmek istediğimiz yer]’de, bu kez yan yana çekelim mi?
>
> İyi ki varsın. Yıldönümümüz kutlu olsun.
>
> Tuğra

**Geçiş kontrolü.** İki cihazda kareler aynı sırada, tarih aynı gün ve kalbin iki yarısı doğru yönde olmalı. PNG boyutunu dosya özelliklerinden kontrol et. İndirilen görseli siteyi kapattıktan sonra aç. Mektubun görselde bulunmadığını doğrula.

## 12 · Saklama süresini ve silmeyi uygula

**İki ayrı zaman var.** Erişim expires_at anında biter. Aktif tablolardaki kayıtlar bir sonraki başarılı temizlik çalışmasında silinir. Önerilen 30 günü kullanıcıya gerçek bir tarih olarak göster. Tarihi her ziyarette ileri taşıma.

1. Her özel okuma ve yazmada sunucu saatine göre `now >= expires_at` veya revoked denetimi yap. Temizlik çalışmasa da erişimi reddet.
2. Hazırlayan “Şeridi sil” dediğinde hangi şeridin silineceğini, iki kişinin de erişimi kaybedeceğini ve indirilen kopyaların cihazlarda kalacağını anlat. İkinci onaydan sonra durumu revoked yap, davet sürümünü artır ve erişimi kapat.
3. Süresi dolmuş veya revoked durumundaki şeritleri küçük gruplar halinde sil. Koşulu DELETE sırasında tekrar doğrula. ON DELETE CASCADE ile bağlı JPEG satırları aynı işlemde kaldırılır.
4. Silme başarısız olursa erişimi kapalı tutup sonraki çalışmada tekrar dene. Aktif tablolardan silme, kurtarma geçmişini veya indirilmiş kopyaları anında silmez. Gerçek fotoğraflardan önce Neon projesindeki geri yükleme süresini kontrol et.
5. Zamanlanmış uç Authorization başlığını CRON_SECRET ile doğrulasın. Eksik yapılandırmada veya hatalı istekte çalışmasın. Aynı anda iki iş başlarsa çakışmayı önle. Loglara yalnızca adet, süre ve hata sınıfı yaz.
6. Aşağıdaki günlük işi uygulama kökündeki vercel.json içine ekle. Mevcut yapılandırma varsa diğer alanları koru. Zamanlama UTC ile 03.00 için tanımlanır. Kesin dakikaya bağlı bir erişim kuralı tasarlama.

```json
{
  "crons": [
    { "path": "/api/cron/cleanup", "schedule": "0 3 * * *" }
  ]
}
```

**Geçiş kontrolü.** Ayrılmış test ortamında bir süresi geçmiş ve bir etkin örnek şerit oluştur. Yetkisiz temizlik isteğinde hiçbir veri değişmemeli. Yetkili çalışmada yalnızca süresi dolmuş şerit silinmeli. İkinci çalıştırma hata üretmemeli. Veritabanı hatasını taklit ederek yeniden denemeyi doğrula.

## 13 · Testleri çalıştır ve eldeki kanıtı kaydet

Önce aynı makinede iki bağımsız Playwright browser context aç. Aynı tarayıcının iki sekmesi çerez paylaşabileceği için rol ayrımını yalnızca bu yöntemle test etme. Otomatik testlerde gerçek yüzler yerine yön işaretli görseller kullan.

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

Playwright webServer ayarı test sunucusunu doğru ortamla başlatsın. Bellek içi örnek modun iki farklı tarayıcı arasında veri taşımasını bekleme. Gerçek entegrasyon testlerinde yalnızca ayrılmış test projesini kullan. Testlerin açtığı kayıtları kendilerine ait kimliklerle temizle.

| No. | Deneme | Beklenen sonuç |
| --- | --- | --- |
| T01 | 1920 × 1080 ve 1080 × 1920 kırp | Her iki yönde 420 px başlangıç farkı |
| T02 | Kareleri karışık sırada yükle | L1–R1, L2–R2, L3–R3, L4–R4 |
| T03 | Üç sol pozla davet oluştur | Sunucu reddeder, taslak korunur |
| T04 | Kamera iznini reddet | Galeriden devam edilebilir |
| T05 | Geri sayımda uygulamayı arka plana al | Kendi kendine çekim yapılmaz |
| T06 | Onaydan önce ağ trafiğini incele | Yeni fotoğraf gönderilmemiştir |
| T07 | Yüklemenin ortasında interneti kes | Geçici kare durur, tekrar deneyince tek kayıt oluşur |
| T08 | İki sağ pozdan sonra yenile | Üçüncü poz açılır |
| T09 | İkinci poz yenilenirken kayıt hatası oluştur | Eski onaylı poz görünmeye devam eder |
| T10 | Eski bağlantıyla yenilemeden sonra eriş | Eski bağlantı ve misafir çerezi reddedilir |
| T11 | İki test şeridinin erişimini karşılaştır | A misafiri B şeridini okuyamaz, sol kare yazamaz |
| T12 | Final öncesi mektup iste | Yanıtta ve sayfa kaynağında özel mektup bulunmaz |
| T13 | İki kez aynı final onayını gönder | Tek tamamlanma zamanı ve kilitli sonuç |
| T14 | Tamamlanmış şeridi tekrar aç | Kamera istemeden sonuç gösterilir |
| T15 | Uzun isim, boş tarih, Türkçe karakterler | Taşma ve tarih kayması yok |
| T16 | Süre bitince ve temizlikten sonra kontrol et | Önce erişim kapanır, başarılı işten sonra dosyalar da kalkar |
| T17 | Ayarları olmayan üretim derlemesi | Gerçek veriler ve demo rol değiştirme açılmaz |
| T18 | 360 px genişlik ve azaltılmış hareket | Dokunma alanları görünür, geçişler atlanır |

**Gerçek cihaz kontrolü**

- [ ] iOS Safari'de ön kamera, izin reddi, galeri ve Fotoğraflar'a kaydetme.
- [ ] Android Chrome'da ön kamera, geri tuşu, ekran döndürme ve dosya paylaşımı.
- [ ] Bilgisayarda sol taraf, telefonda sağ taraf ve ikisinde sonuç.
- [ ] Mesajlaşma uygulamasından açılan bağlantıda # sonrasındaki davet bilgisinin korunması.
- [ ] Uygulama içi tarayıcı kamerayı engellerse orijinal daveti Safari veya Chrome'da açma yönergesi.

**Geçiş kontrolü.** PROGRESS.md içinde her test için geçti, kaldı veya denenmedi yaz. Otomatik testin geçtiği bir cihaz görünümünü gerçek cihaz testi olarak işaretleme. Yetki, gizlilik veya veri kaybı hatası varsa gerçek davete geçme.

---

# D · Vercel ve yıldönümü provası

## 14 · Vercel yayınını hazırla

Bu bölüm, yayınlama kararı verildiğinde izlenecek sırayı anlatır. Rehberin hazırlanması, bulut kaynaklarında değişiklik yapılması veya bağlantının gönderilmesi anlamına gelmez.

1. **Depoyu kontrol et.** Gizli dosyaların, gerçek fotoğrafların, tarayıcı oturumlarının ve test videolarının Git'e eklenmediğini kontrol et. Kurulum komutları, paket kilidi, migration dosyaları, .env.example ve Türkçe README hazır olsun.
2. **Proje kökünü seç.** Vercel'de Git deposunu içe aktarırken package.json ve vercel.json dosyalarının bulunduğu klasörü Root Directory yap. Framework olarak Next.js seç. Uygulama alt klasördeyse depo kökünü yanlışlıkla seçme.
3. **Ortamları ayır.** Development ve Preview için test veritabanını, Production için ayrı canlı veritabanını kullan. İki ortamın DATABASE_URL, SESSION_SECRET ve OWNER_PASSWORD değerlerini ayır.
4. **Sabit adresi belirle.** APP_ORIGIN değerini seçilen HTTPS adresine ayarla. Üretimde kalıcı alan adını kullan. Önizlemede sabit test adresi seç veya güncel önizleme adresini açıkça tanımla. Origin kontrolünü çalıştırmak için joker karakter açma.
5. **Sunucu ayarlarını gir.** 07. adımdaki değişkenleri doğru kapsama ekle. BOOTH_MODE=live olsun. Uygulama canlı anahtarları aldıktan sonra yeni deployment oluştur. Adres sonradan belli olursa APP_ORIGIN değerini güncelleyip yeniden dağıt.
6. **Veritabanını eşleştir.** Uygulama rolünü oluştur. Test edilen migration dosyalarını şema sahibiyle sırayla uygula. Vercel bağlantısının booth_app rolüne ait olduğunu ve örnek fotoğrafın kaydedilip okunabildiğini doğrula.
7. **İlk denemeyi yap.** Önce zararsız deneme görselleri ve örnek mektup kullan. Fiziksel telefonda güvenli HTTPS adresinden dene. Bilgisayardaki localhost adresi başka bir cihazda aynı uygulamayı açmaz.
8. **Zamanlayıcıyı kontrol et.** Vercel üretim dağıtımında günlük görevin tanımlandığını doğrula. Preview'da zamanlayıcının kendiliğinden çalışmasını bekleme. Test ortamında korumalı temizlik işlemini ayrıca doğrula.
9. **Geri dönüş planı hazırla.** Son çalışan dağıtımı ve uyumlu migration sürümünü kaydet. Uygulama sürümünü geri almanın veritabanını geri almadığını hesaba kat. Hatalı yeni sürümde önce erişimi koru, veriyi silmeden uyumlu sürüme dön.

**Geçiş kontrolü.** Telefondan açılan deneme daveti doğru alan adında kalmalı. Giriş, kamera, dosya yükleme, ikinci cihazda sonuç ve PNG indirme birlikte çalışmalı. Tarayıcı başlığı veya mesajlaşma önizlemesi özel mektubu göstermemeli.

## 15 · Yıldönümünden önce prova yap ve gerçek daveti hazırla

### Birkaç gün önce

- [ ] Ayrı bir deneme şeridi oluştur. Örnek hitap ve çizimlerle tüm akışı bir kez kendin tamamla.
- [ ] Daveti telefonuna kopyala. Birleşen kalbi, sağ ve sol yönü ve düşük ışıkta görüntüyü kontrol et.
- [ ] Sonuç dosyasını indir, cihazın galerisinde aç ve yakınlaştır. Dört satırın da kesilmeden göründüğünü doğrula.
- [ ] Gerçek içerik girmeden deneme şeridini sil. Silme sonrası eski davetin kapanmasını kontrol et.

### Gerçek çekimden hemen önce

- [ ] İsim, hitap ve yıldönümü tarihini doğrula. Örnek mektubu kendi cümlelerinle değiştir. Ortam değişkenleri değiştiyse yeniden dağıt.
- [ ] Yeni bir şerit aç. Deneme şeridini kullanma. Işığı yüzünün önüne al ve kamerayı göz hizasına yerleştir.
- [ ] Birinci pozda elini ekrandaki orta çizgiye yaklaştır. İkinci pozda ekranın boş yarısına bak. Üçüncüde yalnızca ikinizin anlayacağı bir ifade seç. Sonuncuda ortaya yaklaş.
- [ ] Sol kareleri teker teker gözden geçir. Davet oluşturduktan sonra sol taraf kilitlenir.
- [ ] Daveti bir defa oluştur. Bağlantıyı güvenli bir yerde tut. Aynı daveti tekrar oluşturmak önceki bağlantıyı geçersiz kılar.
- [ ] Daveti doğru kişiye özel mesajla gönder. Şeridi onun adına tamamlamamak için gerçek bağlantıyı deneme şeridi gibi kullanma.

**Gönderilebilecek kısa mesaj**

> Bugün sana dört fotoğraf çektim ama hiçbirini tek başıma bitiremedim. Müsait olduğunda açar mısın? Bir de kameranı hazır tut. 🤍

### Birlikte tamamladıktan sonra

- [ ] İki cihazda da aynı dört fotoğrafın birleştiğini kontrol edin.
- [ ] Fotoğrafı ikiniz de kaydedin. İndirilen dosyayı çevrimdışıyken açın.
- [ ] İsterseniz kaydettikten sonra şeridi silin. Birinizin cihazına indirilmiş kopya diğerinin silme işlemiyle kaybolmaz.

**Geçiş kontrolü.** Gerçek davetin paylaşılması Tuğra'nın yapacağı son kişisel işlem. Geliştirme asistanı bu aşamayı kendiliğinden tamamlandı olarak işaretlemesin.

---

## Sorun çıkarsa önce buraya bak

| Belirti | İlk kontrol | Çözüm |
| --- | --- | --- |
| Bilgisayarda kamera var, telefonda yok | Adres HTTPS mi? Uygulama içi tarayıcı mı? | Orijinal daveti Safari veya Chrome'da aç. İzinleri kontrol et veya galeriye geç. |
| Sayfa açılıyor ama davet bulunmuyor | Orijinal bağlantının # bölümü korunmuş mu? | Temizlenmiş adres çubuğunu paylaşma. Gerekirse yeni davet oluştur. |
| Fotoğrafın yönü ters | Hem CSS hem kayıtlı görsel aynalanıyor mu? | Ham ön kamera verisine tek dönüşüm uygula, kaydı yeniden aynalama. |
| Yüklemede 403 görülüyor | APP_ORIGIN, rol çerezi ve davet sürümü doğru mu? | Tam HTTPS adresini ve ortamı düzelt. Erişim kontrollerini devre dışı bırakma. |
| Kayıtlar yenilemede kayboluyor | BOOTH_MODE hâlâ demo mu? | Test projesini bağla, live modunu etkinleştir ve sunucuyu yeniden başlat. |
| Yeni mektup eski şeritte görünmüyor | Şerit ayarları ne zaman donduruldu? | Doğru ayarlarla yeni şerit aç. Eski şeridin içeriğini sessizce değiştirme. |
| PNG boş veya eksik | Tüm görseller çözümlendi mi? | Sekiz kaydı bekle, aynı origin üzerinden al ve tekrar çiz. |
| Süresi dolmuş görsel hâlâ veritabanında | Son başarılı temizlik ne zaman? | Önce erişimin kapandığını doğrula, sonra görev yetkisini ve SQL silme sonucunu incele. |

## Kodlama asistanının teslim edeceği dosyalar

- Çalışan uygulama, kilit dosyası ve gerçek sır içermeyen .env.example.
- SQL migration dosyaları, uygulama rolü kurulumu ve temizlik zamanlaması.
- Birim, entegrasyon ve iki tarayıcı testleri. Gerçek cihaz sonuçları ayrı gösterilecek.
- Türkçe README içinde kurulum, test, içerik değiştirme, Vercel, davet yenileme ve silme tarifleri.
- PROGRESS.md içinde tamamlanan adımlar, test kanıtları, kalan eksikler ve bir sonraki işlem.

## Teknik başvuru bağlantıları

- [Next.js kurulumu ve sistem gereksinimleri](https://nextjs.org/docs/app/getting-started/installation)
- [Kamera izni ve güvenli bağlantı](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [Neon bağlantı türleri](https://neon.com/docs/connect/connect-from-any-app)
- [PostgreSQL bytea](https://www.postgresql.org/docs/current/datatype-binary.html)
- [pg ile sorgular](https://node-postgres.com/features/queries)
- [pg ile transaction yönetimi](https://node-postgres.com/features/transactions)
- [Vercel ortam değişkenleri](https://vercel.com/docs/environment-variables)
- [Vercel zamanlanmış görev kurulumu](https://vercel.com/docs/cron-jobs/quickstart)
- [Görev yetkilendirmesi ve yönetimi](https://vercel.com/docs/cron-jobs/manage-cron-jobs)
