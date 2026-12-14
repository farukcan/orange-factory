# İnsan kararları (HD)

Ürünün geleceğini etkileyen, geri alınması pahalı kararlar. Agent karar vermez: seçenekleri hazırlar,
birini önerir ve kararı panelde insana bırakır. Beklerken karara bağlı olmayan işlere devam eder.

## Ne zaman HD

- Kapsam, hedef kitle, fiyat, marka, yasal konular.
- Geri alınması günler sürecek mimari ya da veri kararları, dışa açık API sözleşmeleri.
- Para harcatan ya da bir dış hizmete bağlayan seçimler.
- Toplantının uzlaşamadığı ya da insan onayı gerektiğine karar verdiği konular.

## Yazım kuralları

- Başlık soru gibi: "Ödeme sağlayıcısı hangisi olsun?"
- `options`: en az iki seçenek, her birinde `pros` / `cons`. `recommended`: önerilen seçeneğin sırası (1'den).
- Seçenek görülerek seçilecekse (görsel stil, animasyon, ses) `media`: proje köküne göre yollar ya da URL'ler
  (png / jpg / gif / webp, mp4 / webm, mp3 / wav / ogg); panel seçeneğin altında gösterir. Gövdede `![](/yol)` de olur (baştaki `/` proje kökü).
- `session`: kartı açan oturumun id'si (karar verilince panel o oturuma mesaj atar). `priority`: low / normal / high.
- Gövde: bağlam, neden önemli, karar beklerken neyin durduğu.
- `decision`, `note`, `decided_at` ve `status: decided` alanlarını panel yazar; agent yazmaz.
- Yeni kart: `npx -y github:farukcan/orange-factory card new {{dir}}/human-decisions "<başlık>"`.
