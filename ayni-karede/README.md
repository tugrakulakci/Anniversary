# Aynı Karede

Aynı tarayıcıda iki kişi için dört pozluk fotokabin provası. Bu sürümde kayıtlar bellekte tutulur. Sayfa yenilenince veya kapatılınca silinir. Davet bağlantısı ve indirilebilir baskı henüz yoktur.

## Yerel kurulum

Node.js 24 ve npm ile depo kökünden çalıştırın.

```sh
cd ayni-karede
npm ci
cp -n .env.example .env.local
npm run dev
```

[Prova](http://127.0.0.1:3000/hazirla) yalnızca geliştirme ortamında BOOTH_MODE=demo ile açılır. Bu bilgisayardaki geçici npm için gerekirse uygulama klasöründe önce `export PATH="$PWD/../.tools/bin:$PATH"` çalıştırın.

1. Hazırlayan olarak her kare için **Örnek poz** ve **Bunu kullan** düğmelerine basın. Kamera veya galeri de kullanılabilir.
2. Değiştirmek istediğiniz kareye dokunun. Yeni kareyi onaylayana kadar eskisi korunur.
3. **Davet oluştur** ve **Davetli görünümüne geç** ile aynı sekmede zarfı açın. Bu işlem kimseye mesaj göndermez.
4. Sağdaki dört pozu tamamlayın. **Şeridi tamamla** sonrasında **Mektubunu aç** düğmesine basın.
5. Şeride dönüp **Başa dön** ile yeni prova başlatın.

Örnek metin ve çekim ayarları `src/lib/booth/story.ts` dosyasındadır. Özel mektup veya sırları bu dosyaya koymayın. Demo içeriği tarayıcı paketinde okunabilir.

## Kontroller

```sh
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Playwright bilgisayardaki Google Chrome ile çalışır. Kamera testi sentetik bir video kullanır. Gerçek telefonda izin ve yön kontrolleri ayrıca yapılmalıdır. Testler çalışırken yerel sunucu açıksa aynı geliştirme sunucusunu kullanırlar.
