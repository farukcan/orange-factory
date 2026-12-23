---
title: Görsel editörde [[ID]] referanslarını link gibi göster ve aç
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]]'den sonra. Kurallar [[SPEC-005]] "Referans ve mermaid".

## Yapılacaklar

1. Düz metindeki `[[ID]]`'yi link gibi boya. Yalnız görünüm (ProseMirror decoration): belge ve markdown değişmez. Eşleşme `shared/cards.ts`'teki `WIKI_LINK` ile; kod içindekiler link olmaz.
2. Tek tık imleci koyar, metin düzenlenir. Çift tık ya da ⌘/Ctrl+tık kartı açar (`#/card/ID`).
3. Klavye: imleç `[[ID]]` içindeyken ⌘/Ctrl+Enter kartı açar.
4. Üstüne gelince ipucu nasıl açılacağını yazar (TR / EN).
5. Kaydedilmemiş düzenleme varsa açmadan önce bugünkü ayrılma uyarısı çıkar.

**Doğrulama:** eşleşme için test; round-trip fixture testi aynı geçiyor; tarayıcıda dört yol: tek tık düzenler, çift tık, ⌘+tık ve ⌘+Enter açar. Yeni kart formunda dolu formdan açınca uyarı çıkıyor.

**Kapsam dışı:** `[[` yazınca kart önerme.
