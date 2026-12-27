---
title: "Kısayollar: / arama, ? liste ve kapatma anahtarı; ⌘K paleti sonraya"
status: active
created: 2026-12-27
meeting: MTG-010
---

**Karar:** iki yeni kısayol eklenir.

- `/`: sayfadaki arama kutusuna odaklanır.
- `?`: kısayol listesini açar. Listede mevcutlar da yazar: ⌘/Ctrl+S, ⌘/Ctrl+Enter, kanban'da Alt+←/→.
- Tek tuşlu kısayolları kapatan bir anahtar aynı listede durur (WCAG 2.1.4).
- Yazı alanında, Monaco'da, görsel editörde, açık dialog'da ve IME yazımında çalışmazlar.

**Neden:** insan kısayol istedi; en küçük faydalı küme bu. Kütüphane gerekmez, tek dinleyici yeter.

**Oylama ve itirazlar:** üç katılımcı üç farklı seçenek istedi, bu yüzden ortak payda alındı.
- designer: önce ⌘K paleti; 144 iş ve 210 oturumda asıl ihtiyaç bir şeye atlamak. İkinci tercihi bu karar. Palet: [[IDEA-018]].
- developer: ayrıca `1…9, 0` ile sayfalar. product-manager ve designer karşı çıktı: sayfalar zaten tek tıkta, yanlışlıkla basma riski var.

**Etkilediği işler:** [[STORY-017]], [[JOB-155]].
