
## Adım 01 — Örnek içerik ve yön işaretli çizimler
- Durum: Uygulandı
- Değişen dosyalar: docs, .gitignore, story.ts
- Çalıştırılan komut ve sonuç: node --input-type=module ile L1–L4 ve R1–R4 sırası doğru
- Elle kontrol edilen davranış: İki rolün ipuçları, boş tarih ve yarım kalp koordinatları incelendi.
- Denenemeyen durum ve nedeni: Ekran akışı arayüz tamamlanınca 06’da sınanacak.
- Sonraki işlem: Next.js kurulumu

## Adım 02 — Next.js ve TypeScript geliştirme ortamı
- Durum: Uygulandı
- Değişen dosyalar: ayni-karede yapılandırması, src/app, tests/home.spec.ts ve paket kilidi
- Çalıştırılan komut ve sonuç: Node 24.22.3, npm 11.6.2, npm run lint, typecheck ve test:e2e geçti (1 Chrome testi).
- Elle kontrol edilen davranış: Demo ayarı ve .env.local dosyasının Git dışında olduğu doğrulandı.
- Denenemeyen durum ve nedeni: Canlı mod sonraki aşamada.
- Sonraki işlem: Zarf ve mobil yerleşim

## Adım 03 — Vişne mühürlü zarf ve mobil görünüm
- Durum: Uygulandı
- Değişen dosyalar: Envelope, Preview, davet sayfası, globals.css ve envelope.spec.ts
- Çalıştırılan komut ve sonuç: Lint ve tip kontrolü geçti. Playwright seçicisi sayfayla sınırlandırılınca 4/4 geçti.
- Elle kontrol edilen davranış: 360 × 640 ekran görüntüsü incelendi. 390 × 844 ve 1440 × 900 dahil üç ölçüde çakışma yok.
- Denenemeyen durum ve nedeni: Gerçek telefon kullanılmadı.
- Sonraki işlem: Kamera, galeri ve kare kırpma

## Adım 04 — Kamera, galeri ve kare kırpma
- Durum: Uygulandı
- Değişen dosyalar: Capture, photo.ts, hazirla, globals.css ve fotoğraf testleri
- Çalıştırılan komut ve sonuç: npm test 2/2, npm run test:e2e 7/7, lint ve tip kontrolü geçti.
- Elle kontrol edilen davranış: Testlerde 420 px kırpma, ayna yönü, gri pikseller, izin reddi ve geciken akış kontrol edildi.
- Denenemeyen durum ve nedeni: Fiziksel kamera, iOS HEIC ve Android cihaz testi yapılmadı.
- Sonraki işlem: Dört poz ve kilitleme

## Adım 05 — Dört poz, tekrar çekim ve taraf kilitleri
- Durum: Uygulandı
- Değişen dosyalar: Studio, session.ts, hazirla, globals.css, flow ve session testleri
- Çalıştırılan komut ve sonuç: npm test 3/3, npm run test:e2e 8/8, lint ve düzeltilen test tipiyle typecheck geçti.
- Elle kontrol edilen davranış: İkinci poz, üçüncü pozda iptal, çift onay ve kalbin birleşimi incelendi.
- Denenemeyen durum ve nedeni: Erken alınan ekran görüntüsündeki R2 için 06’da çözümleme bekletilecek. Gerçek ağ kaydı yok.
- Sonraki işlem: Tek cihazda rol geçişi ve örnek final

## Adım 06 — Yerel iki rol provası, dört satırlık şerit ve mektup
- Durum: Yerel prova hazır
- Değişen dosyalar: Studio, Result, Preview, story.ts, globals.css, flow.spec.ts ve README.md
- Çalıştırılan komut ve sonuç: npm run lint, npm run typecheck, npm test (3/3), npm run test:e2e (8/8) ve npm run build geçti. Üretim HTML ve statik JS içinde rol geçişi veya örnek mektup bulunmadı.
- Elle kontrol edilen davranış: Zarf, ikinci poz, sekiz görsel çözümlendikten sonra son kontrol ve mektup ekran görüntüleri incelendi. Yenileme ve başa dönüş sınandı.
- Denenemeyen durum ve nedeni: Gerçek mobil cihaz ve fiziksel kamera denenmedi. Neon, gerçek davet, PNG ve yayın sonraki aşamalarda.
- Sonraki işlem: Tasarım incelemesinden sonra 07–10.

## Tasarım revizyonu 01 — Serbest çekim
- Reels tarayıcıda incelendi. Kullanıcının yeni tarifi, rehberdeki zarf, vişne tonu ve poz yönergelerinin yerini aldı.
- Dört satırlık siyah-beyaz şerit, bağımsız kare seçimi, animasyonlu sonuç ve PNG indirme eklendi.
- npm run lint, npm run typecheck ve 8 Chrome testi geçti. 360 ve 390 px çekim ve kontrol görüntüleri incelendi.
- Sırada yerel bağlantıyla ayrı oturum provası var.

## Tasarım revizyonu 02 — Ayrı tarayıcılarda bağlantı provası
- Yerel geliştirme sunucusunda /api/prova, davet, bekleme ve sonuç güncellemesi eklendi. Şerit başına dört onaylı JPEG tek seferde yerel belleğe aktarılır. Erişim bir saatle sınırlıdır.
- npm run lint, npm run typecheck, npm test (3/3), npm run test:e2e (8/8) ve npm run build geçti.
- İki ayrı Chrome oturumu, serbest sıra, tekrar çekim, ortak sonuç, PNG boyutları ve örnek mektup sınandı. Masaüstü ve mobil ekran görüntüleri incelendi.
- Bu yerel prototipte sayfa yenilendiğinde devam eden çekim kaybolur. Cihazlar arası internet erişimi ve fiziksel telefon denenmedi. Canlı yayın yapılmadı.
- Sonraki aşamada gerçek davet için ayrı test veritabanı, kimlik doğrulama, tek tek yükleme ve kalıcı oturumlar hazırlanacak.

## Tasarım revizyonu 03 — Sade başlıklar
- Studio, Result ve globals.css içindeki dekoratif yıldızlar kaldırıldı. story.ts örnek kareleri yalnızca taraf ve sıra etiketiyle gösteriyor.
- npm run lint, npm run typecheck, 3 birim testi ve 8 Chrome testi geçti.
- Yeni isim seçilene kadar mevcut uygulama adı korundu.

## Tasarım revizyonu 04 — Duet
- Çekim ekranı, sekme başlığı, npm paketi, README ve indirilen duet.png dosyası yeni adı kullanıyor. Uygulama dizini ve depo adresi korunuyor.
- npm run typecheck, npm run lint, 3 birim testi ve 8 Chrome testi geçti. Başlık ve dosya adı otomatik olarak doğrulandı.

## Tasarım revizyonu 05 — Duet görsel kimliği
- İki yarım daire, özel DUET yazısı, sekme simgesi, hafif film dokusu, ince çerçeveli düğmeler ve kâğıt gölgesi eklendi. Finalde iki yarım birleşiyor. Hareket azaltma tercihi destekleniyor.
- npm run lint, npm run typecheck, npm test (3/3), npm run build ve npm run test:e2e (8/8) geçti. 360 px ekranda yan yana düğmelerin taşması düzeltildi.
- Chrome'da masaüstü ve mobil ekran görüntüleri incelendi. Fiziksel telefon testi yapılmadı.

## Tasarım revizyonu 06 — Ayrı kareler
- Çekim öncesi, çekim, kontrol ve sonuç ekranlarında sütunlar arasına satır aralığıyla aynı 6 px beyaz boşluk eklendi. PNG çıktısında iki sütun arasında 20 px boşluk var.
- Üç ekran boyutunda boş ve kısmen dolu karelerin oranı ve aralığı, ayrıca PNG merkezindeki beyaz pikseller kontrol edildi. npm run typecheck, npm run lint, 3 birim ve 8 Chrome testi geçti.

## Tasarım revizyonu 07 — Tamamlanan kareleri birleştirme
- Her satırın iki fotoğrafı da çekildiğinde ortadaki boşluk kapanıyor. Boş ve yarım satırlarda 6 px boşluk, tekrar çekimde ve çekim öncesinde korunuyor.
- PNG'de iki kare 960. piksel sınırında birleşiyor. Satır aralarındaki beyaz boşluklar korunuyor.
- npm run typecheck, npm run lint, 3 birim testi ve 8 Chrome testi geçti. Üç ekran boyutunda çekim, tekrar çekim ve onay test edildi. PNG'nin orta iki piksel sütunu ve satır araları doğrulandı.

## 08 · Mobil çekim alanını büyüt ve deklanşörü yenile
- 360 px ekranda ilk kişinin kamera alanı 93 px’den 304 px’e çıktı. Davetli çekim sırasında sol kareyi görmeye devam ediyor. Vizör, dokunulabilir kamera, sayaç, deklanşör ve çekilen kareyi yerine taşıyan animasyon eklendi.
- npm run lint, npm run typecheck, 3 birim testi ve 8 Playwright testi geçti. Sanal kamera ve üç ekran boyutu denendi. Gerçek telefon testi yapılmadı.

## 09 · Duet tipografisini, boşlukları ve işlem bildirimlerini güncelle
- Inter, Barlow Condensed, IBM Plex Mono ve Cormorant Garamond uygulamayla birlikte sunuluyor. Masaüstü şeridi 900 px yükseklikte 360 px genişliğe çıkarıldı. Bağlantı kopyalama ve geçici çekim uyarıları eklendi.
- Tip kontrolü, lint ve 8 Chrome testi geçti. Kopyalama bildirimi taklit edilmiş panoyla, yeniden yükleme uyarısı gerçek tarayıcı diyaloğuyla doğrulandı.

## 10 · Şeride isim, tarih ve Duet imzası ekle
- İlk kişi son kontrolde isimleri ve tarihi isteğe bağlı olarak ekleyebiliyor. Bu bilgiler iki oturuma ve PNG çıktısına aktarılıyor. Tarih boşsa gösterilmiyor. İsimsiz şeritlerde “İkimiz” yazıyor.
- Baskı animasyonu görüntü hazır olduğunda başlıyor ve hareket azaltma tercihini izliyor. Ekranda gösterilen 1920 × 4020 piksel PNG kaydedilebiliyor veya tam boy açılabiliyor. Küçük ekranda üç sonuç düğmesi de görünür durumda.
- Derleme, lint, tip kontrolü, 4 birim ve 10 Chrome testi geçti. İki oturum, 8 fotoğrafın sırası, orta birleşim, baskı alt yazıları, tarihli ve tarihsiz görünüm kontrol edildi. Prova hâlâ yerel sunucuyla sınırlı.

## 07 · PostgreSQL bağlantısını ve izole test ortamını kur
- Sunucuya özel bağlantı havuzu, ayar denetimleri ve geçici PostgreSQL test ortamı kuruldu. .env.local Git dışında.
- Tip kontrolü ve npm run test:db geçti. SELECT current_user yerelde booth_app döndürdü. Neon hesabı henüz bağlı değil.

## 08 · Şeritleri başlatan kişiye göre ayır ve veritabanı sınırlarını uygula
- 001_booth.sql ve 002_login.sql boş geçici PostgreSQL üzerinde sırayla uygulandı. İki kişiden biri şeridi başlatabiliyor.
- npm run test:db geçti. Yinelenen konum, hatalı taraf, 0 ve 5, büyük JPEG ve şema değiştirme reddedildi. Üst kayıt silindiğinde bağlı kareler silindi. Bulut kurulumu bekliyor.

## 09 · İki ayrı başlangıç parolası ve bağlantıyla davet oturumu ekle
- İki bağımsız hazırlayan parolası, 12 saatlik imzalı giriş, 15 dakikalık kalıcı deneme sınırı ve sürüme bağlı misafir çerezi eklendi. Misafir için parola istenmez.
- Lint ve tip kontrolü geçti. Rol ayrımı ve davet yenileme uçtan uca testleri sonraki adımda.

## 10 · Tek kare yüklemeyi ve erişim denetimlerini uygula
- Konuma göre tek JPEG, işlem kilidi, sürüm ve tekrar denemesi, ayrı taslaklar, davet yenileme, mektup, sona erme ve iptal API’leri eklendi.
- npm run build ve npm run test:live geçti. Yerel PostgreSQL ve üç ayrı tarayıcı bağlamında rol, 3/7 kareyle kilitleme reddi, 8 kayıt, eski oturum iptali, süre ve erişim kontrol edildi.

## 11 · Karşılıklı davetleri, devam ekranını ve özel mektubu bağla
- İki kişi de kendi parolasıyla başlayabiliyor. Bağlantıyı bilen katılabilir. Şerit listesi başlatana özel. Onaylı kareler geri yüklenir. Bağlantı yenileme, silme ve ayrı mektup desteklenir.
- Üretim derlemesi, lint ve npm run test:live geçti. İkinci parola ile başlatma, iki tarayıcıda sayfa yenileme, devam, sonuç ve silme geçici PostgreSQL ve örnek JPEG ile denendi.

## 12 · Süresi dolan kayıtları günlük olarak temizle
- Günlük 03.00 UTC görevi yetki kontrolü ve işlem kilidiyle iptal edilen veya süresi dolan şeritleri ve giriş sayaçlarını temizler. Erişim daha önce kapanır.
- npm run test:live içinde yetkisiz istek reddedildi, iptal edilen ve süresi dolan iki şerit silindi. İkinci temizlik sıfır kayıt döndürdü. Vercel zamanlaması henüz denenmedi.

## 13 · Duet için özel depoda SQLite ve iki eşzamanlı kayıt testi ekle
- Ayrı Vercel projesi ve özel depo seçildi. Şerit bilgileri SQLite’ta, fotoğraflar benzersiz özel dosyalarda. Koşullu yazma çakışırsa son kayıt okunup işlem tekrar denetlenir. PostgreSQL seçeneği korundu.
- Geçti — tip kontrolü, lint, 5 birim testi, derleme, PostgreSQL üzerinde üretim tarayıcı testi. SQLite senaryosunda depolama servisi taklit edilerek çift yazma, indirme, iptal ve temizlik sınandı. Önceki 10 yerel demo testi geçti.
- Denenmedi — fiziksel telefon, gerçek fotoğraf, gerçek zamanlayıcı. Canlı sağlayıcı doğrulaması sırada.

## 14 · Vercel yayınını denetle ve depolama hatalarını ayır
- GitHub entegrasyonu kurulu olmadığı için yalnızca takip edilen uygulama kaynakları Vercel’e gönderildi. Üretimde ilk girişten sonra ikinci yazma isteği 503 verdi. Kişisel içerik olmadan hata aşamasını ayıran kayıtlar ve sınırlı yeniden deneme eklendi.
- Yerel tip kontrolü, lint ve 5 test geçti. Yayın doğrulaması devam ediyor.

## 14.1 · Özel depoda koşullu yazma sürümünü düzelt
- Sunucuda ikinci yazmanın önkoşul denetiminde reddedildiği doğrulandı. HTTP tırnakları ayrıldı. Çakışmada depolama sürümü yeni okumadan önce alınır. Aynı işlem içinde fotoğraf tekrar yüklenmez.
- Tırnaklı HTTP sürüm değeri ile eşzamanlı yazma testi, lint, tip kontrolü ve 5 test geçti.

## 15 · İki oturumla canlı Duet provasını doğrula
- https://duet-anniversary.vercel.app/ üzerinde aa792bd uygulama sürümü doğrulandı. Kaynaklar Vercel’e doğrudan yüklendi. GitHub entegrasyonu kurulmadı. Mevcut Supabase projeleri değiştirilmedi.
- Geçti — iki giriş parolası, başkasının taslağına erişimin reddi, 4 + 4 sentetik JPEG, parolasız bağlantı, davetlinin yenilemeden sonra kaldığı yerden devam etmesi, iki ekranda sonuç, 1920 × 4020 PNG indirme. Test şeridi iptal edildi ve davetli erişimi kapandı.
- Yerelde geçti — 5 birim testi, PostgreSQL şeması ve uygulama rolü, üretim derlemesi ile ters yönde başlatma, giriş sayacı, davet yenileme, temizlik ve 10 demo tarayıcı testi. Lint ve tip kontrolü geçti.
- Denenmedi — fiziksel telefonlar ve zamanlanmış görevin canlıda ilk otomatik çalışması. Gerçek fotoğraf veya davet kullanılmadı. Test dosyalarının fiziksel temizliği zamanlanmış göreve bırakıldı.

## 16 · Özel başlangıç bağlantısıyla parolasız giriş
- Kişisel bağlantı ilgili şerit listesini açar. Adres çubuğundan erişim anahtarı temizlenir. Başlangıç adresleri yalnızca Git dışında tutulan kişisel dosyalarda yer alır.
- Tip kontrolü, lint, derleme ve iki tarayıcıda üretim akışı yerel PostgreSQL ile geçti.

## 17 · Davet bağlantısını koru ve eski şeritlerin temizliğini hızlandır
- Boş sonuç sayfası, kullanılmayan demo ayarları ve parola formu stilleri kaldırıldı. Davet bağlantısı, davetli fotoğraf onayladığında kopyalanabilir kalır. Şerit silindiğinde özel depoda bekleyen temizlik başlatılır.
- Derleme, lint, tip kontrolü, 5 birim testi, 10 demo tarayıcı testi ve yerel PostgreSQL ile iki oturumlu yayın provası geçti.

## 18 · Prova kodunu ve testleri düzenle, proje haritası ekle
- Prova ekranları ve prova paylaşım istemcisi demo klasörlerine taşındı. Birim ve uçtan uca testler ayrı klasörlerden çalışıyor. GitHub ana sayfasına kurulum ve kaynak dosya rehberi eklendi; kullanım notları canlı bağlantı akışıyla eşleştirildi.
- Lint, tip kontrolü, 5 birim testi, 10 tarayıcı testi, üretim derlemesi, PostgreSQL şeması ve üretim akışı testi geçti.

## 19 · Herkese açık bağımsız fotokabin ekle
- Genel sürümde tarayıcıya özel imzalı ziyaretçi kimliği ve iki günlük şeritler kullanılır. Mektup kaydedilmez ve mektup ekranı sunulmaz. Ayrı Vercel projesi ve özel depoyla yapılandırıldı.
- Tip kontrolü, lint ve 5 birim testi geçti.
