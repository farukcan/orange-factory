---
title: Palete dosya içeriği ve oturum mesajlarını ekle, satıra git
status: blocked
created: 2026-12-27
plan: PLAN-021
story: STORY-019
---

Toplantı: [[MTG-011]].

Karar: [[MD-043]]. Önce [[JOB-166]].

**Yapılacak**
- Palete iki grup: dosya içeriği (`/api/files/search`) ve oturum mesajları (`/api/sessions/search`). En az 2 harf; var olan yazma beklemesi korunur, çünkü içerik araması her sorguda dosyaları baştan okuyor.
- Bu gruplarda "Aranıyor…" ve hata yalnız kendi grubunda görünür.
- `#/files` rotasına satır parametresi; editör o satırda açılır.

**Kabul:** [[STORY-019]] ölçütlerinin kalanı.

**Doğrulama:** rota için birim testi; bir ucun hata verdiği durum denenir; typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
