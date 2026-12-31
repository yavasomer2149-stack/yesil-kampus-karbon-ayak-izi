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

## Vercel ve Supabase

Vercel için proje kök dizinini seçin ve Framework Preset değerini Other olarak bırakın. Derleme ve yönlendirmeler vercel.json içinde tanımlıdır. Yalnızca public dizinine kopyalanan arayüz dosyaları statik olarak servis edilir.

- Vercel Production ortamına SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY ekleyin. Anahtarı tarayıcı koduna veya Git deposuna yazmayın.
- Supabase Auth bölümünde e-posta girişini etkinleştirin. Site URL ve izin verilen yönlendirmelere uygulamanın HTTPS adresini ekleyin.
- İlk doğrulanmış oturum özel yesil-kampus-private-v1 Storage alanını oluşturur. Bu alanı herkese açmayın. Ayrı bir Supabase projesi kullanın.
- Yönetici görünümü için isteğe bağlı YK_ADMIN_TOKEN tanımlayın. Tanımlanmazsa bulut yönetici erişimi kapalıdır. Yönetici bağlantısında adresin sonuna # ve ardından özel anahtarı ekleyin. Bağlantıyı paylaşmayın.
- Ortam değişikliklerinden sonra yeniden dağıtın. Yerel kullanıcılar buluta aktarılmaz. Oturum süresi Supabase erişim belirtecine bağlıdır.

Bu prototip küçük denemeler için tasarlanmıştır. Kampüs özetinde kayıtlı profil dosyaları taranır. Geniş katılımlı kullanım öncesinde toplulaştırılmış veritabanı sorguları ve gizlilik eşikleri gerekir.
