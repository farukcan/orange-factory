---
title: Karttan gelen oturum adı sunucuda değil arayüzde üretilir
status: active
created: 2026-12-27
---

**Karar:** "JOB-137 · kart başlığı" adı `web/src/session/card-name.ts` içinde, `SessionsProvider`'da üretilir. Sunucu yalnız `titleIsPrompt` alanını ekler ([[MD-039]], [[JOB-146]]).

**Neden:** Listeyi sunucuda adlandırmak her poll'da (3 sn) kart index'ini okuyordu: liste yaklaşık 54 ms'den 250 ms'ye çıktı. Arayüz index'i zaten tutuyor; ek okuma yok.

**Sonuç:** `/api/sessions` `title` alanında ilk mesajı vermeye devam eder. Arayüz dışında bir tüketici aynı adı isterse adlandırma sunucuya taşınır ve index cache'lenir.

