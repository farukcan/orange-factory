---
title: İngilizce sınıf başlıklarını TR panelde Türkçe kuralla büyütme
status: todo
created: 2026-12-30
---

[[JOB-153]] QA'sında görüldü. Kapsam dışı olduğu için ayrı iş.

**Adımlar:** paneli TR yap, herhangi bir sayfayı aç (ör. `#/flow/docs/jobs`).

**Olan:** başlığı İngilizce olan sınıflar Türkçe kuralla büyüyor: sidebar ve Akış sekmelerinde "STORİES" gibi; "Meetings", "Human decisions", "Agent decisions" başlıkları da aynı kutularda (`lang="tr"`, `uppercase`).

**Olması gereken:** sınıf başlığı yazıldığı gibi gösterilir ya da Türkçe kuralla bozulmaz. Başlık projenin verisi, dili bilinmiyor: [[AD-043]] (yazıldığı gibi göster) uygulanabilir.

**Doğrulama:** TR panelde sidebar, Akış sekmeleri ve sınıf sayfası başlığında "STORİES", "MEETİNGS", "DECİSİONS" görünmez.

**Aynı neden, sınıf sayfasının üst satırında** ([[JOB-153]] QA, 2026-12-31): klasör yolu büyütülüyor: `#/cards/docs/stories` → "STORY / DOCS/STORİES"; `ideas`, `human-decisions`, `meeting-decisions`, `agent-decisions`, `meetings` de aynı. Yol yazıldığı gibi görünmeli.
