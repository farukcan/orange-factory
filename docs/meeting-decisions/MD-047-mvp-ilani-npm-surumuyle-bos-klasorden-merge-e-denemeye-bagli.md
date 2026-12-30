---
title: MVP ilanı npm sürümüyle boş klasörden merge'e denemeye bağlı
status: active
created: 2026-12-27
meeting: MTG-012
---

**Karar:** `docs/spec.md` §1'deki MVP kapsamının dört parçası (kart sistemi ve dosya, Claude oturumları, Init ve skill/agent, toplantı ve kararlar) tamam. "MVP'ye ulaşıldı" demek için npm'deki sürümle, boş klasörden merge'e kadar bir deneme gerekir ([[JOB-179]]). [[HD-025]] dış kullanıcıyı da hedef seçti, üç şart eklendi: İngilizce README ([[JOB-157]]), şablon güncelleme düzeltmesi ([[JOB-162]]) ve başka makinede deneme ([[JOB-181]]).

**Neden:** projeyi yönetme amacı kanıtlı, bu repo kendi işini panelle yürütüyor. Yeni proje kurma amacının uçtan uca kanıtı yok; [[MTG-005]] bu denemenin yapılmadığını yazıyor, sonrasında bir kayıt bulunamadı.

**Şart olmayanlar:** toplantı sırasında açık olan 18 işten [[JOB-157]] ve [[JOB-162]] dışındakiler. Cron ve webhook ([[IDEA-026]]) ile Telegram ([[FEAT-015]]) MVP dışı: cron insansız harcama demek, webhook loopback'e ulaşamaz ve dışarıdan prompt taşır.

**Oylama ve itirazlar:** hüküm 3-0. [[JOB-145]] 2-1 ile şart sayılmadı, MVP'den sonraki ilk iş. Designer şart olsun istedi: Gönder düğmesi 1440×900'de kaydırmadan görünmüyor, her gün kullanılıyor. Deneme bunda takılırsa şart olur.

**Etkilediği işler:** [[JOB-157]], [[JOB-162]], [[JOB-179]], [[JOB-181]], [[JOB-145]].
