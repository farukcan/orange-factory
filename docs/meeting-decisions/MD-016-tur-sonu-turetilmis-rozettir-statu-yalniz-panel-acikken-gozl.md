---
title: Tur sonu türetilmiş rozettir; statü yalnız panel açıkken gözlenen result kenarında yazılır
status: active
created: 2026-12-16
meeting: MTG-004
---

**Karar:**

- Tek saf yüklem `turnOver(sessionId)`: oturum `panel_idle` **ve** çalışan subagent yok (`quiet` olanlar da "bitmedi" sayılır) **ve** bekleyen izin/soru yok **ve** diff boş değil. Bugün bu bilgi dağınık: `panelState(id).liveness` (`manager.ts`), `pendingFor` (`permissions.ts`), `listSubagents` / `sessionStatus().subagents` (`subagent-summary.ts:39`).
- **Rozet:** yüklemden okunurken hesaplanır, hiçbir yere yazılmaz. Metinler (ikon + metin, yalnız renk değil; kart, kanban ve oturum satırında aynı): "Tur bitti · 4 dosya" (kanban: "Tur bitti · 4"), "Durduruldu · 3 dosya", "Hata ile bitti", "Bilinmiyor" + "İncelemeye al" düğmesi. Diff boşsa rozet yok, oturum satırında "boşta". `result`'tan sonra insan yeni mesaj yollarsa rozet düşer.
- **Statü yazımı** ([[MD-015]] `work.review`) yalnız bir kenarda çalışır: panelin kendi sürecinde stdout `result` ile `panel_running → panel_idle` geçişi, kart bellekte bilindiğinde (`server/sessions/panel-process.ts:68-70`). Panel yeniden açılınca yeniden hesaplanıp **yazılmaz**; kenar kaçırılırsa "İncelemeye al" düğmesi aynı fonksiyonu çağırır. Yazım idempotent: statü artık anahtar değilse ikinci yazım olmaz.
- `result`'ın `subtype` ve `is_error` alanı okunur (bugün okunmuyor: her `result` `panel_idle` yapıyor). Hata ile biten ve kesilen (`terminal_reason: aborted_*`, doğrulanmadı) turlarda otomatik statü yazılmaz.
- **Ana klasörde** aynı tetikleyici çalışır; "diff boş değil" yerine oturumun kendi düzenlediği dosyalar sayılır ([[MD-007]]). "İncelemeye aç" yoktur.
- **Terminal oturumu:** tur sonu güvenilir bilinemez, rozet "Bilinmiyor". Stop hook'una ek komut ya da kalıcı olay dosyası yok: `panel-wait` `-p`'de çıkıyor (`server/hooks/panel-wait.mts:67-69`), terminal oturumuna hook kurulamaz ([[MD-011]]), `turn_duration` satırı yalnız bir transcript'te var (51 kez, diğerlerinde 0) ve belgesiz.

**Gerekçe:** "Tur bitti" iş bitti demek değil, "agent seni bekliyor" demektir; yanlış pozitif kartı yanlışlıkla incelemeye alır. Boyut: yüklem ~10 satır, kenar ~15 satır (S).

**Test (qa):** subagent çalışırken `result`; bekleyen izin ya da `AskUserQuestion`; boş diff; panel yeniden başlaması (açılışta yazım yok); kullanıcı kesintisi; `result` sonrası yeni mesaj; tool-denied turda `result` gelmemesi (doğrulanmadı, elle düğme kalır).

**Açık:** panel kapanınca panel oturumlarının durduğu `docs/spec.md` §4'te yazılı, ama kodda SIGTERM/stdin-EOF işleyicisi yok; developer doğrulayamadı. Bu tasarım ona bağlı değil. Doğrulama A1'e kalır.

**İtirazlar:** developer `panel-turn-end` hook'u ve olay dosyası önerdi, architect ve qa'nın gerekçesiyle (panel kapalıyken tur bitmez, hook headless'ta çalışmaz) vazgeçti.

**Etkilediği işler:** [[SPEC-003]] "İnceleme" ve "Aşamalar"; `server/sessions/panel-process.ts`, `subagent-summary.ts`; [[HD-004]] satırı aynı yüklemi kullanabilir.
