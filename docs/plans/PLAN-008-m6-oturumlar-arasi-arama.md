---
title: M6 · Oturumlar arası arama
status: done
created: 2026-12-15
---

[[MD-003]] sırası: npm yayını ([[PLAN-007]]) bitti, sıra oturumlar arası aramada. Karar metni `docs/spec.md` §4
"Arama"; spec kartı [[SPEC-002]], özellik [[FEAT-009]].

Soru turunda verilen kararlar:

- Aranan: oturum adı + kullanıcı mesajları + Claude'un metin cevapları (thinking ve tool'lar hariç).
- Yer: Oturumlar sayfasının mevcut arama kutusu; ayrı sayfa yok.
- Sonuç: satırda ilk 3 parça + toplam sayı; parça tıklanınca o mesaja atlar.
- Eski mesaj: pencere görünümü (±200 olay) + "En yeniye dön".
- Eşleşme: tüm kelimeler aynı mesajda, harf ve i/ı/İ/I duyarsız.
- Subagent transcript'leri dahil.

**Bitti tanımı:** [[FEAT-009]] kabul kriterleri sağlanır; typecheck, test ve build temiz; tarayıcıda bu repo'nun
oturumlarında denenmiş.
