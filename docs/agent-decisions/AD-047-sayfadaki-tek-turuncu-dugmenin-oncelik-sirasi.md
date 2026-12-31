---
title: Sayfadaki tek turuncu düğmenin öncelik sırası
status: active
agent: developer
created: 2026-12-31
---

**Karar** ([[JOB-183]], [[KNW-004]])
- Kart sayfası: kaydedilmemiş değişiklik varsa "Kaydet", yoksa yarım kalan merge/discard'ı bitiren düğme, o da yoksa "Başlat".
- Sınıfın rolü varsa (karar, toplantı) bu üçü ikincildir; önde insanın işi (karar ver, itiraz, oturum) durur.
- Git sayfası: stage'de dosya varsa "Commit", yoksa "Push".
- İnceleme sayfası: yarım kalan discard varsa birincil odur, yoksa merge.

**Neden:** kaydedilmemiş iş kaybolabilir, o yüzden en önde. Commit, push'tan önceki adımdır.

**Geri alma:** `WorkPanel.tsx`, `CardDetail.tsx`, `BranchBar.tsx`, `CommitBox.tsx` içindeki sınıf koşulları eski hâline döner.
