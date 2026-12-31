---
title: Menüde numara yerine ikon; görsel dilin öteki kuralları aynı
status: superseded
created: 2026-12-27
meeting: MTG-010
---

[[MD-038]] yerine geçer. Değişen tek madde menü; insan 2026-12-27'de MTG-010'un "menüde ikon yok" kararına karşı numara yerine ikon istedi.

**Karar:** mono font, kare köşe ve turuncu vurgu kalır. Yeni UI kütüphanesi eklenmez.

- **Menü:** sayfalarda `01 /` numarası kalkar, yerine ikon gelir. Sayfa başlığının üstündeki aynı numara da kalkar.
- **İkon (düğmeler):** yalnız ekle (`Plus`), arama (`Search`), mesaj eki (`Paperclip`) ve silme (`Trash2`). Git'in push, pull ve branch düğmelerinde, sekmelerde, dil ve tema anahtarında ikon yok.
- **İkon kuralı:** `lucide-react`'ten adlı import, 14px, `aria-hidden`. Yalnız ikonlu düğmede `aria-label` ve aynı `title`.
- **Turuncu düğme:** sayfa başına en çok bir birincil düğme, dialog'lar hariç. Tekrarlayan satırlarda düğme ikincildir (3-0).
- **Kontrast:** açık temada turuncu üstündeki yazı beyaz değil koyu olur (3-0). Oran 3,39:1'den 5,67:1'e çıkar; AA sınırı 4,5:1. Koyu tema zaten böyle.
- **Uyarı rengi:** Git'teki "oturum çalışıyor" uyarısı yeşil değil, uyarı renginde olur (3-0).

**Neden:** ikon göze numaradan hızlı çarpar ve numaranın bir işlevi yok: rakam kısayolu [[MD-037]] ile elendi. Sidebar'ın iki bölümü aynı düzene girer.

**İtirazlar:** toplantıda üç katılımcı da numarayı istemişti (3-0): numara sayfayı, ikon kart sınıfını ayırıyordu. Bu ayrımı artık "Kartlar" başlığı taşır. Yeni tur yapılmadı, karar insanın.

**Etkilediği işler:** [[JOB-159]], [[JOB-150]], [[JOB-152]].

**Yerine geçen:** [[MD-050]]. Kurallar sürüyor, [[KNW-004]] kartına taşındı.
