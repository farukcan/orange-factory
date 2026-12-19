---
title: Değişen dosyalar oturumun kendi tool düzenlemelerinden çıkarılacak
status: active
created: 2026-12-16
meeting: MTG-002
---

**Karar:** "Değişen dosyalar" listesi working tree diff'inden değil, oturumun transcript'indeki `Edit` / `Write` / `MultiEdit` tool_use'larından çıkarılır. Liste server'da türetilir. Arayüzde "tool düzenlemeleri" diye etiketlenir.

**Gerekçe:** Aynı working tree'de birden çok oturum çalışınca git diff'te değişiklikler karışır; oturumun kendi tool_use'ları karışmaz. Canlı görünüm yalnız son 400 olayı tuttuğu için web tarafında türetmek eksik kalır.

**Bilinen sınır:** Bash ile yapılan değişiklikleri (`sed`, `mv`, `git`) göremez; etiket bu yüzden gerekli.

**İtirazlar:** Yok. researcher kendi worktree diff önerisini bunun lehine geri çekti.

**Etkilediği işler:** [[MD-004]] madde 1, `server/sessions/`, `web/src/session/`.
