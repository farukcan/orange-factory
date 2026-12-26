---
title: work start yalnız worktree'de başlatır, varsayılanları panel doldurur
status: active
created: 2026-12-24
meeting: MTG-008
---

**Karar:** `orange-factory work start <KART>`, açık panele kart işini başlattırır.

- Yer hep worktree. Agent kartın aşamasından, model [[MD-031]]'den gelir; varsayılanları ve ilk mesajı CLI değil panel doldurur.
- Tek seçenek `--account`: birden çok Claude hesabı varsa zorunlu.
- Session id'yi yazar. Hatalar exit 1 verir ve ayrı ayrı söylenir: panel kapalı, aynı projede birden çok panel açık, sandbox ağı panele izin vermiyor.
- Agent da başlatabilir; başlattığı oturum başka iş başlatamaz ve otomatik zincir açmaz ([[HD-017]]). [[JOB-117]] yapılana kadar agent çağrısı açık bir hatayla reddedilir.

**Neden:** mantık CLI'da olursa sürümü sabit CLI ile panel zamanla ayrışır. Ana klasör seçeneği, sandbox'lı bir agent'a sandbox'sız oturum açtırırdı.

**İtirazlar:** architect önce bütün ayarların seçenek olmasını istedi, sonra vazgeçti; sonuç 5-0.

**Etkilediği işler:** [[JOB-116]], [[JOB-117]]. Fikir: [[IDEA-014]].

**Güncelleme:** "otomatik zincir açmaz" kısmının yerine [[HD-021]] geçti: zincir açılır, zincirdeki hiçbir oturum başka iş başlatamaz.
