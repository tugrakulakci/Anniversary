# Duet

Duet, iki kişinin farklı zamanlarda çektiği sekiz fotoğrafı dört satırlık siyah beyaz bir şeritte birleştiren web fotokabinidir. İlk kişi dört karesini onaylayıp bir davet bağlantısı gönderir. Diğer kişi kendi karelerini eklediğinde ikisi de şeridi PNG olarak indirebilir ve mektubu açabilir.

[Canlı fotokabin](https://duet-anniversary.vercel.app/) · [Kurulum ve kullanım](ayni-karede/README.md)

## Projede yolunu bul

| Bir şeyi değiştirmek istiyorsan | Başlangıç noktası |
| --- | --- |
| Sayfalar, API adresleri ve genel görünüm | [src/app](ayni-karede/src/app) |
| Kamera, galeri, şerit seçimi ve davet ekranı | [components/booth](ayni-karede/src/components/booth) |
| Bitmiş şerit, indirme düğmesi ve mektup | [components/gift](ayni-karede/src/components/gift) |
| Fotoğraf kırpma, PNG üretimi ve canlı API istemcisi | [lib/booth](ayni-karede/src/lib/booth) |
| Giriş, şeritlere erişim, kayıt ve temizlik | [lib/server](ayni-karede/src/lib/server) |
| Yerel prova ekranları ve paylaşımı | [components/demo](ayni-karede/src/components/demo) ve [lib/demo](ayni-karede/src/lib/demo) |
| Birim ve tarayıcı testleri | [tests/unit](ayni-karede/tests/unit) ve [tests/e2e](ayni-karede/tests/e2e) |
| PostgreSQL şeması ve yerel doğrulama komutları | [db/migrations](ayni-karede/db/migrations) ve [scripts](ayni-karede/scripts) |

## Çalıştırma ve yayın

Uygulama dizini ve Vercel proje kökü `ayni-karede/` klasörüdür. Node.js 24 ile yerel provayı başlatmak için depo kökünde çalıştırın.

```sh
cd ayni-karede
npm ci
cp -n .env.example .env.local
npm run dev
```

Canlı sürüm özel Vercel Blob deposunda SQLite kullanır. Node.js sürümü [.nvmrc](ayni-karede/.nvmrc), bölge ve günlük temizlik görevi [vercel.json](ayni-karede/vercel.json) dosyasında tanımlıdır. Ortam ayarları ve test komutları [uygulama kılavuzunda](ayni-karede/README.md) yer alır.

İlk tasarım rehberi [docs](docs/) klasöründedir. Tamamlanan adımları ve test sonuçlarını [geliştirme günlüğünde](PROGRESS.md) bulabilirsiniz.
