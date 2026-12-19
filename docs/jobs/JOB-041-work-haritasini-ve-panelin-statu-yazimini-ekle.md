---
title: "work: haritasını ve panelin statü yazımını ekle"
status: done
created: 2026-12-17
plan: PLAN-011
---

- `index.yaml`'a opsiyonel `work:` haritası ([[MD-015]]); bilinmeyen anahtar ve enum dışı değer `validate`'te hata.
- Panel yazımı: yalnız kartın şu anki statüsü haritada anahtarsa; haritasız kart bayt düzeyinde aynı kalır; her yazım kartta iz bırakır.
- Şablonlarda (tr, en) jobs ve stories'e `review` statüsü ve harita ([[MD-019]]).

Doğrulama: haritalı ve haritasız iki akışla test; agent statüyü taşıdıysa ezilmez.
