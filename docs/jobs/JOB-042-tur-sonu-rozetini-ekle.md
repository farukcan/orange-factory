---
title: Tur sonu rozetini ekle
status: done
created: 2026-12-17
plan: PLAN-011
---

- `turnOver`: panel süreci boşta, çalışan ya da sessiz subagent yok, bekleyen izin yok, diff boş değil ([[MD-016]]).
- Worktree'de dosya sayısı branch'in diff'inden, ana klasörde oturumun kendi düzenlemelerinden ([[MD-007]]).
- Metinler: "Tur bitti · N dosya", "Durduruldu · N dosya", "Hata ile bitti", "Bilinmiyor".

Doğrulama: yanlış pozitif testleri (subagent çalışıyor, izin bekliyor, boş diff, hata, reddedilen düzenleme).
