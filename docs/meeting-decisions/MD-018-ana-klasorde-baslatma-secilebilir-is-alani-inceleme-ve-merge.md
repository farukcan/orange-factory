---
title: "Ana klasörde başlatma seçilebilir: iş alanı, inceleme ve merge yok"
status: active
created: 2026-12-16
meeting: MTG-004
---

**Karar:** İnsan kararı: JOB/STORY'de (artık her sınıfta, [[MD-015]]) "ana klasörde başlat" seçeneği kalır.

- Başlatma dialoğunda "Nerede çalışsın" radyo grubu: "Worktree'de (önerilen)" varsayılan, "Ana klasörde". Ana klasör seçilince radyonun altında satır içi uyarı (`aria-describedby`), ek onay dialoğu yok: "Değişiklikler doğrudan ana klasöre yazılır; ayrı inceleme ve geri alma yok."
- Ana klasörde iş alanı, branch ve worktree oluşmaz; inceleme ve merge yoktur, diff ana klasörün Git sekmesindedir. Yalnız `work.start` ve `work.review` uygulanır, diğer üç anahtar uygulanmaz.
- "Tur bitti" rozeti görünür; "N dosya" ana klasörün diff'inden değil oturumun kendi düzenlemelerinden gelir ([[MD-007]]); "İncelemeye aç" yoktur.
- Oturum bağı ID aramasından ([[MD-005]]).

**Gerekçe:** Her iş izolasyon istemez; küçük işlerde worktree kurulumu (`worktree.setup`) maliyetlidir. Ana klasörün korunması ([[MD-012]]) worktree oturumlarına özeldir.

**İtirazlar:** yok; designer metni ve yeri önerdi, qa test ekledi (başlatmada iş alanı oluşmaz, UI'da inceleme/merge yok).

**Etkilediği işler:** [[SPEC-003]] "Kartlar" ve "Aşamalar" (A1 `StartDialog`).
