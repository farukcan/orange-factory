---
title: Oturum sayfasını tek kaydırmaya indir, gönder düğmelerini görünür tut
status: todo
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-040]]. Toplantı: [[MTG-010]].

**Sorun:** `styles/session.css:4` yüksekliği `calc(100vh - 330px)` diye tahmin ediyor. Mesaj kutusu ve durum satırı sığmıyor; sayfa ile konuşma ayrı ayrı kayıyor.

**Yapılacak**
- 760px üstünde `SessionPage` dikey flex olsun, konuşma kalan yeri alsın.
- `SessionView`'i `decisions/RolePanel.tsx` de kullanıyor: düzeltme yalnız oturum sayfasına bağlansın.
- Başlığın altındaki uzun `claude --resume …` komutu yerine `CopyButton`.

**Kabul**
- [ ] 1440×900'de Gönder, sayfa kaydırılmadan görünür; sayfa kaymaz.
- [ ] İzin kartı, kuyruk ve ek listesi açıkken de konuşma okunur yükseklikte kalır.
- [ ] Yeni mesajda sona inme (`useFollowBottom`) mesaj kutusu büyüyünce de çalışır.
- [ ] Karar sayfasındaki oturum görünümü değişmez.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.
