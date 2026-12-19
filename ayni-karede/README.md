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

Yalnızca geliştirme sunucusunda BOOTH_MODE=demo ile çalışır. Bağlantı oluşturulunca ilk dört JPEG, isimler ve tarih, şerit tamamlanınca diğer dört JPEG yerel sunucunun belleğine gider. Sayfayı yenilerseniz kaydedilmemiş çekimleri kaybedersiniz. Tekrar girişte orijinal bağlantı gerekir. Sunucu yeniden başlarsa veya bir saat geçerse prova sona erer. Aynı anda en fazla 32 prova tutulur. İnternet üzerinden paylaşım için kalıcı sunucu ve HTTPS kurulumu henüz yapılmadı.

[Örnek şeridi açın](http://127.0.0.1:3000/davet?ornek=1) seçeneği sunucuya fotoğraf göndermeden ikinci tarafı gösterir.
