---
title: Fareye gitmeden sayfada arar ve kısayolları görürüm
status: done
created: 2026-12-27
---

Panel kullanıcısı olarak, elim klavyedeyken arama kutusuna gitmek ve hangi kısayolların olduğunu görmek istiyorum.

Karar: [[MD-037]]. İş: [[JOB-155]].

## Kabul ölçütleri

- [x] `/`, arama kutusu olan sayfada kutuya odaklanır; olmayan sayfada bir şey yapmaz. _Kanıt: [[JOB-155]] QA'daki "İçerikte" hatası [[JOB-163]] QA'da giderildi._
- [x] `?`, [[MD-037]]'deki kısayolların (ara, liste, kaydet, gönder, kartı taşı) listesini açar; Esc kapatır ve odak eski yerine döner. _Kanıt: [[JOB-155]] QA. Ölçüt daraltıldı: [[AD-045]]._
- [x] Yazı alanında, Monaco'da, görsel editörde ve açık dialog'da `/` ile `?` yazı olarak kalır. _Kanıt: [[JOB-155]] QA; görsel editör araç çubuğu hatası [[JOB-163]] QA'da giderildi._
- [x] Türkçe Q klavyede ikisi de çalışır. _Kanıt: [[JOB-155]] QA (Shift basılı sentetik olay); `test/single-key.test.ts`. Gerçek Türkçe Q klavyede denenmedi._
- [x] Listedeki anahtar tek tuşlu kısayolları kapatır; seçim yenilemeden sonra da kalır. _Kanıt: [[JOB-155]] QA._
- [x] Liste fareyle de açılır; metinler TR / EN. _Kanıt: [[JOB-155]] QA._

## Kapsam dışı

⌘K paleti ([[IDEA-018]]), rakamla sayfa değiştirme, tuşları değiştirme.
