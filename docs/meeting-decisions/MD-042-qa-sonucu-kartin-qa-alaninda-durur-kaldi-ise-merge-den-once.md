---
title: QA sonucu kartın qa alanında durur, kaldı ise merge'den önce uyarılır
status: active
created: 2026-12-27
meeting: MTG-011
---

**Karar:** QA sonucu kartın frontmatter'ında opsiyonel `qa: passed | failed` alanında durur.

- QA yazar; panel QA'yı her başlattığında alanı siler, böylece eski sonuç kalmaz. Alan boşsa sonuç yok demektir.
- İnceleme ekranı sonucu gösterir. `failed` ise Merge önce onay ister ("QA: kaldı. Yine de merge edilsin mi?") ama engellemez; Geri gönder notu hazır gelir.
- Sorunların ayrıntısı bugünkü gibi kartın gövdesinde kalır.
- Alanı olmayan sınıfta hiçbir şey değişmez.
- Otomatik merge yok. Otomatik geri gönderme en çok 1 kez ([[HD-022]]). Yeni ayar gelmez, `auto` listesi kullanılır.

**Neden:** 4 iş son sonucu "kaldı" iken merge edildi. Gövdede üç ayrı yazım biçimi var. [[MD-030]]'un "önce yaklaşık 10 JOB'a bakalım" şartı doldu.

**Oylama ve itirazlar:** alan 3-1. developer gövdedeki son `QA:` satırını okumayı istedi: şema ve kurulu projeler değişmezdi. Ekranda gösterme ve uyarı 4-0.

**Etkilediği işler:** [[STORY-018]], [[JOB-164]], [[JOB-165]].
