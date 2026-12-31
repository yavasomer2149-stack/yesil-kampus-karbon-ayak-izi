# Yeşil Kampüs

Üniversite öğrencilerinin günlük alışkanlıklarından kaynaklanan karbon ayak izini takip edebildiği Türkçe web prototipi.

- Günlük kayıtlar ve alışkanlık bazında emisyon dökümü
- Günlük, haftalık ve aylık grafikler
- Kişisel azaltma hedefleri ve tasarruf senaryoları
- Üniversite sıralaması ve yerel yönetici görünümü

## Windows üzerinde çalıştırma

Node.js 22 veya üzeri ve npm ile proje klasöründe çalıştırın.

```sh
npm ci
npm start
```

[Uygulamayı açın](http://127.0.0.1:4818/) ve bir öğrenci hesabı oluşturun. Yönetici görünümünü açmak için sunucunun her başlangıçta oluşturduğu `.private/Yonetici.url` kısayolunu kullanın. Bu bağlantıyı paylaşmayın.

## Kapsam ve veriler

Bu sürüm yerel kullanım içindir. İnternete açık bir üretim sistemi olarak tasarlanmamıştır. Hesaplar ve günlükler Windows üzerinde `%LOCALAPPDATA%/YesilKampus` altında, kampüs toplamlarına ait kayıtlar `.private/` içinde, azaltma hedefleri tarayıcıda saklanır. Deneme verileri kullanın.

Kampüs sıralaması örnek katılım verilerini yerel kayıtlarla birleştirir. Emisyon katsayıları prototip amaçlıdır. Sonuçlar resmî bir envanter değildir. [Araştırma notlarını inceleyin](Arastirma.md).

## Test

Microsoft Edge yüklü bir Windows bilgisayarda `npm test` ayrı bir test sunucusunda hesap akışını çalıştırır. Diğer arayüz testleri için önce `npm start` çalıştırın.

## Kaynaklar

[Lucide ikon lisansı](LICENSE-lucide.txt) ve [Manrope yazı tipi lisansı](LICENSE-manrope.txt).
