---
title: Kanban'da "Tümünü göster" tek yönlü; odak son görünen kartta kalır
status: active
created: 2026-12-27
---

**Karar** ([[JOB-148]], [[MD-039]])
- "Tümünü göster" sütunu açar; geri kapatan düğme yok (istenmedi). Sayfadan çıkınca ya da kart sınıfı değişince sütun yine ilk 20'ye döner.
- Düğme kaybolduğu için odak son görünen (20.) karta geçer; bir sonraki Tab 21. karta gider.
- En az sütun genişliği 210px (ölçüm: 1440px'te alan 1129px, beş sütun sığıyor).

**Bilinen sınır:** kapalı sütunda odaktaki kartın üstüne canlı güncellemeyle yeni kartlar gelip onu 20'nin dışına iterse odak kaybolur.
