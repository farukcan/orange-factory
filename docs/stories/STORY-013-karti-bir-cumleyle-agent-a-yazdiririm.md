---
title: Kartı bir cümleyle agent'a yazdırırım
status: done
created: 2026-12-24
feature: FEAT-011
---

Panel kullanıcısı olarak, ne istediğimi bir iki cümleyle yazıp kartı agent'a açtırmak istiyorum; form doldurmak istemiyorum.

Kurallar: [[MD-030]]. İş: [[JOB-100]]. Fikir: [[IDEA-010]].

## Kabul ölçütleri

- [x] Sınıf sayfasında "Yeni kart"ın yanında "Agent'a yazdır" düğmesi vardır. _Kanıt: [[JOB-100]] QA._
- [x] Düğme Başlat dialog'unu açar; prompt'ta sınıf ve kart yazma talimatı hazırdır, insan isteğini ekler ve prompt'u başlatmadan önce düzenleyebilir. _Kanıt: [[JOB-100]] QA'daki imleç hatası [[JOB-163]] QA'da giderildi (1228 ve 390 px)._
- [x] Başlatınca oturum ana klasörde açılır ve oturum sayfasına gidilir; agent'ın soruları orada yanıtlanır. _Kanıt: [[JOB-100]] QA._
- [x] Agent'ın açtığı kart, sayfa yenilenmeden listede görünür. _Kanıt: [[JOB-100]] QA (`claude` yerine taklit, dosya izleme yoklamayla); gerçek oturum denemesi [[JOB-100]] "Sonuç"._
- [x] "Yeni kart" formu bugünkü gibi çalışır. _Kanıt: [[JOB-100]] QA._

## Kapsam dışı

Formu AI ile doldurmak, kart için ayrı onay adımı, tek istekle toplu kart.
