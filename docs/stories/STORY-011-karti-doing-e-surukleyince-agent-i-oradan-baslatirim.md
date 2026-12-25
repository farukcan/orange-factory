---
title: "Kartı otomatik aşamaya sürükleyince agent'ı oradan başlatırım"
status: done
created: 2026-12-24
feature: FEAT-010
---

Panel kullanıcısı olarak, kartı "otomatik" işaretli bir aşamaya taşıdığımda agent'ı oradan başlatabilmek istiyorum; ayrıca kart sayfasına girip Başlat'ı aramak istemiyorum.

Karar: [[HD-014]] (insan). İş: [[JOB-098]]. Fikir: [[IDEA-009]].

| Düğme | Ne olur |
|---|---|
| Taşı ve çalıştır | Oturum açılır, kart hedef aşamaya geçer |
| Sadece taşı | Kart taşınır, oturum açılmaz |
| İptal / Esc | Hiçbir şey değişmez, kart yerinde kalır |

## Kabul ölçütleri

- [x] Kart, Akış sayfasında "otomatik" işaretli bir aşamaya taşınınca modal açılır; hangi aşama olduğu fark etmez.
- [x] Modal neyin çalışacağını gösterir: aşamanın agent'ı, nerede çalışacağı, hesap, model, izin modu ve ilk mesaj.
- [x] Üç düğme tablodaki gibi davranır; oturum açılamazsa kart yerinde kalır ve hata modalda görünür.
- [x] Hedef aşama "otomatik" değilse modal açılmaz, kart bugünkü gibi hemen taşınır.
- [x] Alt+← / → ile taşıma aynı davranır; iptalde odak karta döner.
- [x] Akış sayfası "otomatik"i doğru anlatır (TR / EN): tur bitince kendiliğinden başlar, elle taşıyınca sorar.

## Kapsam dışı

Modalsız, sessiz başlatma. Kart formundan ya da dosyadan statü değiştirince modal açılması.
