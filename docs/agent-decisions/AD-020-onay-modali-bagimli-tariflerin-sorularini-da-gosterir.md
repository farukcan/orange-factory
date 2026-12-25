---
title: Onay modalı bağımlı tariflerin sorularını da gösterir
status: active
created: 2026-12-25
session: dc06e221-db7b-49b5-a05c-5216524349c8
agent: developer
---

[[JOB-103]]'te alındı; [[SPEC-006]] "Parametre modalı"nın uygulama ayrıntısı.

- **Karar:** modal, tarifin kendi `[confirm]`'i ile birlikte bağımlı olduğu bütün tariflerinkini (modüllerdekiler dahil) gösterir. İstek gösterilen soruları taşır; server o anki dump'taki her soruyu bunların içinde arar, eksik ya da değişmiş olan varsa 422 döner.
- **Gerekçe:** `just --yes` hepsini birden onaylar (just 1.59'da denendi). Yalnız tarifin kendi sorusu gösterilseydi bağımlınınki görülmeden onaylanırdı. Yalnız evet/hayır ya da tarif adı yollansaydı, eski kalmış bir sayfa değişmiş soruyu onaylayabilirdi.
- **Sınır:** sorusu ifade olan `[confirm]`'in metni dump'ta yok; modal gösteremediğini söyler, ifadenin değiştiği de fark edilmez. Tarif gövdesinin içinden çağrılan `just` `--yes` almaz, onay isterse durur.

**Geri alma:** `server/just-dump.ts`'teki `questionsOf` ve `server/just.ts`'teki `asked` denetimi.
