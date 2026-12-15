---
title: Oturum aramasını ve mesaja atlamayı ekle
status: done
created: 2026-12-15
plan: PLAN-008
---

[[FEAT-009]], spec `docs/spec.md` §4 "Arama".

- `shared/search.ts`: kelime eşleme (harf ve i/ı/İ/I duyarsız), vurgu parçaları.
- `server/sessions/search.ts` + `GET /api/sessions/search?q=`: kullanıcı ve Claude metni, subagent'lar dahil;
  bellekte, kaldığı yerden okuma.
- `server/transcripts/window.ts` + `…/window?around=`: oturum ve subagent için ±200 olay.
- Oturumlar listesi: ilk 3 parça + toplam; oturum sayfası: odak, kaydırma, vurgu, pencere + "En yeniye dön".

Doğrulama: `test/search.test.ts`; tarayıcıda bu repo'da eski mesaja (pencere), yeni mesaja ve subagent mesajına atlama.
Ölçüm (RemotionLab, 242 transcript, ~750 MB): ilk arama 0,78 sn, sonrakiler ~4 ms, bellekte ~3 MB.
