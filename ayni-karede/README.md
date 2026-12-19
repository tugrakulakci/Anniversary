# Aynı Karede

Node.js 24 ve npm ile depo kökünden yerel web uygulamasını başlatın.

```sh
cd ayni-karede
npm ci
cp -n .env.example .env.local
npm run dev
```

[Fotokabin](http://127.0.0.1:3000/) dört satırdan oluşur. Her satırı istediğiniz sırada seçin. Kamera, galeri veya örnek kare kullanılabilir. Son kontrolde bir kareyi değiştirip tekrar onaylayabilirsiniz. İkinci kişi soldaki fotoğrafları görerek sağ tarafı serbestçe tamamlar. Bitmiş şerit PNG olarak kaydedilebilir.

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
