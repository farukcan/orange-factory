---
title: Kart-oturum bağı şemaya yazılmayacak, oturum aramasından türetilecek
status: active
created: 2026-12-16
meeting: MTG-002
---

**Karar:** Jobs, stories ve diğer sınıflara `session` alanı eklenmeyecek. Kart sayfası ilgili oturumları kart id'siyle oturum aramasından (`/api/sessions/search?q=<ID>`) bulur. Canlı rozet, bu sonuçlardan `liveness` değeri `panel_running` olanlardır. Rozet yalnız kart sayfasında görünür, kanban'da görünmez.

**Gerekçe:** Şema değişikliği kurulu projelere güncelleme yükü getirir. Spec §10 oturumların kartlara otomatik bağlanmasını kapsam dışı tutuyor; arama hiçbir şey saklamadığı için bu sınırı bozmaz. Kanban'da kart başına arama pahalı olur.

**İtirazlar:** designer kanban'da da rozet istemişti, Tur 2'de kart sayfasına razı oldu. product-manager rozeti gereksiz buluyor, anan oturumlar listesini yeterli görüyor.

**Bilinen sınır:** İlk arama bütün transcript'leri okur, büyük projede birkaç saniye sürebilir; bölüm bu yüzden tıklanınca yüklenir.

**Değişti (insan, 2026-12-22):** bölüm tıklanınca değil, sayfa açılınca kendiliğinden yüklenir ([[PLAN-015]], [[JOB-063]]). Kararın kalanı aynı.

**Etkilediği işler:** [[MD-004]] madde 3.
