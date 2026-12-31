---
title: Görsel dil
status: current
created: 2026-12-31
---

Panelin arayüzüne dokunan her iş bu kurallara uyar. Gerekçe: [[MD-050]]. Kurallar yalnız burada durur.

**Kimlik (kalır):** IBM Plex Mono, kare köşe, 1px çizgi, turuncu vurgu; menü, düğme, sekme ve etiketlerde büyük harf (proje verisi, ör. sınıf adı, yazıldığı gibi: [[AD-050]]); açık temada gradient zemin; tarama deseni ([[HD-027]]). Bunlar süs sayılmaz, kaldırılmaz. Yeni UI kütüphanesi yok.

**Kurallar**
- **Başlık:** sayfanın menüdeki adı. Slogan ve üst etiket yok; üst satır yalnız gerçek bir yolsa (sınıf klasörü, oturum) kalır.
- **Süs yok:** sıra numarası (`01 /`), anlamsız renkli nokta, harf kutusu, sparkle ikonu.
- **Sol çizgi:** renkli ya da 2px ve kalın sol vurgu yasak, `box-shadow` ile yapılanı da. Nötr 1px ayraç serbest.
- **Turuncu düğme:** sayfa başına en çok bir birincil düğme, dialog'lar hariç. Tekrarlayan satırda düğme ikincildir.
- **Rozet:** yalnız istisna için; her satırda aynı değeri yazan rozet olmaz.
- **Açıklama:** sayfada paragraf yok. Gerekiyorsa "?" içinde; klavyeyle açılır, `aria-label` taşır.
- **Tekrar yok:** bir bilgi ekranda bir kez. Boş bölüm gizlenir. Çerçeve içinde çerçeve olmaz.
- **İkon:** menüde sayfa ve sınıf ikonu; düğmede yalnız ekle, ara, ek ve sil. `lucide-react`'ten adlı import, 14px, `aria-hidden`. Yalnız ikonlu düğmede `aria-label` ve aynı `title`.
- **Renk ve kontrast:** turuncu üstünde koyu yazı; uyarı, uyarı renginde. Metin en az 4,5:1, kontrol kenarı 3:1. Düzenlenen alanın kenarı hep görünür.

**Denetim:** arayüz işi açık ve koyu temada, 1440 ve 390px'te görüntüyle denenir.
