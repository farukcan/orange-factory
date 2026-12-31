---
title: Tekrarlayan formlardaki düğmeler ikincildir; incelemede not doluysa
  birincil düğme Geri gönder
status: active
created: 2026-12-31
---

`agent: developer`, iş [[JOB-191]]. Kural [[KNW-004]].

**Karar**
- Tekrarlayabilen her şeyin düğmesi ikincil: "Panelde devam ettir" uyarısı, izin istemi ("İzin ver", cevap gönder), toplantı kararına itiraz, Genel bakış ve Kararlar'daki karar formları.
- Kart sayfasındaki tek karar formunda "Karar ver" birincil.
- İncelemede not doluysa birincil "Geri gönder", boşsa merge (ya da yarım kalan kapatma).
- Genel bakış'taki kurulum şeridinin düğmesi ikincil; toplantı sınıfı sayfasında "Yeni kart" ikincil; kurulum bittiyse Init sayfasında yalnız "Röportajı aç" birincil.

**Gerekçe:** birden çok satırda hangisinin öne çıkacağını seçen ek mantık gerekmez.

**Geri alma:** ilgili düğmenin `className` değerine `btn-primary` geri eklenir.
