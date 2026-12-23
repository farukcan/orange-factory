---
title: Yeni kart formu önizleme modunu hatırlamaz
status: active
created: 2026-12-23
session: 70ddd769-60ad-4530-b0a9-23dff74cf52b
agent: developer
---

[[JOB-079]] "son seçim hatırlanır" diyor. Uygulanışı:

- Dosyalar ile kart gövdesi tek seçimi paylaşır; yeni kart formunun seçimi ayrıdır.
- Yeni kartta Önizleme seçilebilir ama hatırlanmaz; form son yazılabilir modla (Editör ya da Kaynak) açılır.

**Gerekçe:** yeni kartın gövdesi boştur, Önizleme ile açılırsa yazacak yer görünmez.

**Geri alma:** `web/src/files/markdown-mode.ts` içindeki `rememberMode` koşulunu sil.
