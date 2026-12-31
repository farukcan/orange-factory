---
title: Sayfa başlığında skill, agent ve oturum adını yazıldığı gibi göster
status: active
created: 2026-12-31
agent: developer
---

**Karar:** Sayfa başlığındaki (`.page-head h1`, küçük harfli) skill, agent ve oturum adı yazıldığı gibi gösterilir (`.as-written`). Adı olmayan
oturumun "Oturum abc123" başlığı ve menü başlıkları panelin kendi metni olduğu için küçük harfli kalır.

**Gerekçe:** [[AD-043]] / [[AD-050]]: ad proje verisi, dili bilinmiyor; TR panelde "UI-KIT" "uı-kıt" okunuyordu.

**Geri alma:** `AgentSkillPage` ve `SessionPage` başlıklarındaki `as-written` span'lerini kaldırmak yeter. İş: [[JOB-195]].
