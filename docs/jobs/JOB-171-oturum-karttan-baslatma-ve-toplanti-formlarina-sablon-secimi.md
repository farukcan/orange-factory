---
title: Oturum, karttan başlatma ve toplantı formlarına şablon seçimi ekle
status: blocked
created: 2026-12-27
plan: PLAN-021
story: STORY-021
---

Toplantı: [[MTG-011]].

Karar: [[MD-045]]. Önce [[JOB-170]].

**Yapılacak**
- Tek "Şablon ekle" seçimi; yeni oturum (`StartDialog`), karttan başlatma (`useStartWork`) ve toplantı (`StartMeeting`, gündem) formlarında.
- Yalnız ilgili sınıfın, toplantının ve genel şablonlar. Liste boşsa seçim görünmez.
- Metin sona eklenir; karttan başlatmadaki kart yolu ve hazır cümleler silinmez.

**Kabul:** [[STORY-021]] ölçütleri.

**Doğrulama:** süzme ve ekleme için birim testi; typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
