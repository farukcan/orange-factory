---
title: "Görsel dil kalır: numaralı menü ikonsuz, sayfada tek birincil düğme,
  turuncu üstünde koyu yazı"
status: superseded
created: 2026-12-27
meeting: MTG-010
---

**Karar:** mono font, kare köşe, numaralı menü ve turuncu vurgu kalır. Yeni UI kütüphanesi eklenmez.

- **Menü:** 01-10 sayfalarında ikon yok. Numara sayfayı, ikon kart sınıfını gösterir (3-0).
- **İkon:** yalnız ekle (`Plus`), arama (`Search`), mesaj eki (`Paperclip`) ve silme (`Trash2`). Git'in push, pull ve branch düğmelerinde, sekmelerde, dil ve tema anahtarında ikon yok.
- **İkon kuralı:** `lucide-react`'ten adlı import, 14px, `aria-hidden`. Yalnız ikonlu düğmede `aria-label` ve aynı `title`.
- **Turuncu düğme:** sayfa başına en çok bir birincil düğme, dialog'lar hariç. Tekrarlayan satırlarda düğme ikincildir (3-0).
- **Kontrast:** açık temada turuncu üstündeki yazı beyaz değil koyu olur (3-0). Oran 3,39:1'den 5,67:1'e çıkar; AA sınırı 4,5:1. Koyu tema zaten böyle.
- **Uyarı rengi:** Git'teki "oturum çalışıyor" uyarısı yeşil değil, uyarı renginde olur (3-0).

**Neden:** görüntülerde Komutlar ve Agent & Skill turuncu düğmeyle dolu; asıl eylem seçilmiyor.

**İtirazlar**
- Arama, ek ve silme ikonu 2-1: designer metinli düğmeye ve arama kutusuna ikon istemedi.
- Turuncu üstündeki yazı marka görünümünü biraz değiştirir. Katılımcılar bunu tutarlılık düzeltmesi saydı; istemezsen bu karta itiraz et.

**Etkilediği işler:** [[JOB-150]], [[JOB-152]], [[JOB-156]].

**Yerine geçen:** [[MD-041]]. İnsan menüde numara yerine ikon istedi.
