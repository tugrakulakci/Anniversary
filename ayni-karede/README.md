# Duet

Node.js 24 ve npm ile depo kökünden yerel web uygulamasını başlatın.

```sh
cd ayni-karede
npm ci
cp -n .env.example .env.local
npm run dev
```

[Fotokabin](http://127.0.0.1:3000/) dört satırdan oluşur. Satırları istediğiniz sırada seçin. Kamera simgesine dokunun veya galeriden bir fotoğraf seçin. Çekim yapmadan denemek için **Örnek kare** seçeneğini kullanın. Mobilde kamera açıldığında seçili kare büyür. İkinci kişi soldaki fotoğrafları görerek sağ tarafı serbestçe tamamlar. İki fotoğrafı da hazır olan satırın ortasındaki boşluk kapanır.

Örnek metinler ve çekim ayarları `src/lib/booth/story.ts` dosyasında. Bu dosya tarayıcıya ulaşır. Gerçek özel mektubu buraya koymayın.

## Kontroller

```sh
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Playwright bilgisayardaki Chrome ve sentetik kamera kullanır. Gerçek telefon testi ayrıca yapılmalıdır.

## İki oturumla yerel prova

1. İlk dört kareyi çekin. **Son kontrol** ekranında istediğiniz kareyi değiştirebilirsiniz. **İsimler ve tarih** bölümünü boş bırakırsanız şeritte yalnızca “İkimiz” yazısı ve DUET imzası görünür. **Bağlantı oluştur** düğmesine basıp sonucu görebilmek için ilk sekmeyi açık bırakın.
2. **Yeni sekmede aç** seçeneğini kullanın veya bağlantıyı aynı bilgisayarda ikinci bir tarayıcıya kopyalayın. Bağlantıya erişen kişi fotoğrafları görebilir ve şeridi tamamlayabilir.
3. İkinci kişi istediği satırı seçip sağ tarafı doldurur. **Şeridi tamamla** ile sonuç iki tarafta da görünür. İlk sekme görünür olduğunda beş saniyede bir kontrol yapar.
4. **Şeridi kaydet** ile ekranda gördüğünüz şeridi 1920 × 4020 piksel boyutunda PNG olarak indirin. İndirme başlamazsa **tam boy aç** bağlantısını kullanın.

Yalnızca geliştirme sunucusunda BOOTH_MODE=demo ile çalışır. Bağlantı oluşturulunca ilk dört JPEG, isimler ve tarih, şerit tamamlanınca diğer dört JPEG yerel sunucunun belleğine gider. Sayfayı yenilerseniz kaydedilmemiş çekimleri kaybedersiniz. Tekrar girişte orijinal bağlantı gerekir. Sunucu yeniden başlarsa veya bir saat geçerse prova sona erer. Aynı anda en fazla 32 prova tutulur.

[Örnek şeridi açın](http://127.0.0.1:3000/davet?ornek=1) seçeneği sunucuya fotoğraf göndermeden ikinci tarafı gösterir.

## İki kişiyle kullanım

[Duet’i açın](https://duet-anniversary.vercel.app/). Her kişi kendi özel başlangıç bağlantısını açarak şeritlerine erişir. Başlangıç bağlantısı, ana sayfanın adresini ve # işaretinden sonra kişisel erişim anahtarını içerir. Bu adresi saklayın. Fotoğraf paylaşmak için şeritten oluşturulan davet adresini gönderin. **Yeni şerit başlat** ile sol tarafı hazırlayın. Her **Bunu kullan** onayı tek kareyi kaydeder. Sayfayı yenilediğinizde taslağınızı seçebilirsiniz.

İsimleri ve tarihi son kontrolde belirleyin. **Bağlantı oluştur** ve **Bağlantıyı kopyala** ile adresi yalnızca katılmasını istediğiniz kişiye iletin. Bağlantıyı bilen herkes parola olmadan fotoğrafları görebilir, sağ tarafı düzenleyip şeridi tamamlayabilir ve sonrasında mektubu görebilir. Bir davet aynı tarayıcıda daha önce açılan davet oturumunun yerini alır. Eski bir şeride dönmek için o şeridin bağlantısını tekrar açın.

Başlatan kişi **Şeritlerim** üzerinden şeridi açıp **Yeni bağlantı oluştur** ile eski daveti iptal edebilir. Önceki bağlantı ve misafir oturumu sunucuda geçersiz olur. Onaylı kareler korunur. Farklı fotoğraflar için yeni şerit başlatın. **Şeridi sil** her iki tarafın erişimini kapatır. İndirilen dosyalar cihazlarda kalır. Ortak cihazda kullandıysanız hesabınızdan çıkın.

## Yayın yapılandırması

- Next.js ve Node.js 24 kullanılır. Depo kökünden çalışılıyorsa Vercel proje dizini `ayni-karede` olmalıdır. GitHub entegrasyonu olmadan kaynak yükleme ile yapılan yayınlarda yeni commit’lerin otomatik yayınlanması beklenmez.
- Production için `BOOTH_MODE=live` ve tam HTTPS adresini içeren `APP_ORIGIN` gerekir. `OWNER_PASSWORD` ve `PARTNER_PASSWORD` kişisel başlangıç bağlantılarının sunucuda doğrulanan erişim anahtarlarıdır. `SESSION_SECRET` ve `CRON_SECRET` için ayrı rastgele değerler kullanın. Gizli ayarları depoya eklemeyin. Anahtarları değiştirince tekrar dağıtın. Oturumları da geçersiz kılmak için SESSION_SECRET değerini yenileyin.
- Bu iki kişilik kurulumda `BOOTH_STORAGE=private-blob` ve ayrı özel Vercel Blob deposunun `BLOB_READ_WRITE_TOKEN` ayarı kullanılır. DATABASE_URL boş kalır. Sadece üretim projesini bu depoya bağlayın. Testlerde sentetik veri kullanın. Veritabanı SQLite dosyasıdır. Güncellemelerde dosyanın sürümü karşılaştırılır. JPEG dosyaları ayrı özel nesnelerdir. Daha yüksek trafikte tüm dizin dosyasını her istekte okumak pahalılaşır.
- PostgreSQL seçilirse boş bir veritabanında kısıtlı booth_app rolünü oluşturun. Şema sahibiyle db/migrations altındaki 001 ve 002 dosyalarını sırayla uygulayın. Uygulamaya sadece booth_app bağlantısını DATABASE_URL ile tanımlayın. Depolama yöntemleri arasında veri otomatik taşınmaz.
- OWNER_NAME ve PARTNER_NAME isteğe bağlıdır. LETTER ve PARTNER_LETTER şeridi başlatan kişiye göre seçilir. Bunlar sunucuda tutulur ve ilk bağlantı oluşturulduğunda sabitlenir. Boş bırakılırsa örnek bir yıldönümü notu kullanılır.
- Erişim oluşturulduktan RETENTION_DAYS gün sonra kapanır. Varsayılan süre 30 gündür. Günlük görev UTC 03.00 için tanımlanmıştır. İptal edilen ve süresi dolan kayıtları en fazla 50 şeritlik gruplar halinde, eski dosyaları da en fazla 500 adetlik gruplar halinde temizler. Başarısız yazma nedeniyle dizine eklenemeyen fotoğraflara da saklama süresi atanır.
- `npm run test:db` ve `npm run build && npm run test:live` geçici yerel PostgreSQL kullanır. `npm test` içindeki SQLite senaryosu nesne deposunu taklit eder. Testler üretim parolası gerektirmez.

## Genel fotokabin

[Duet Fotokabin](https://duet-fotokabin.vercel.app/) ziyaretçinin kendi tarayıcısında şerit başlatmasını sağlar. Davet adresi diğer kişinin dört fotoğraf eklemesini sağlar. Tamamlanan şerit PNG olarak indirilir. Genel sürüm kendi Vercel projesini, özel Blob deposunu ve imza anahtarlarını kullanır. Bu projede BOOTH_ACCESS=public ve RETENTION_DAYS=2 olarak ayarlanır.
