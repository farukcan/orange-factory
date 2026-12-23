---
title: "Sidebar'daki + ile o bölümde yeni kayıt oluştururum"
status: todo
created: 2026-12-23
feature: FEAT-011
---

Panel kullanıcısı olarak, sidebar'da bir sekmenin üzerine gelince çıkan `+` ile o bölümün oluşturma ekranını tek tıkla açmak istiyorum; önce sayfaya gidip düğmeyi aramak istemiyorum.

Hangi sekmede ne açıldığı ve davranış: [[MD-024]]. İş: [[JOB-069]].

## Kabul ölçütleri

- [ ] `+` hover'da ve klavye odağında görünür, dokunmatikte hep görünür; belirince sayaçlar kaymaz.
- [ ] Tıklayınca o sekmenin sayfasına gidilir ve kendi oluşturma dialog'u açılır: Oturumlar'da oturum, Agent & Skill'de agent / skill, Toplantılar'da "Toplantı başlat", diğer kart sınıflarında yeni kart.
- [ ] Zaten o sayfadayken de açılır.
- [ ] Dialog kapanınca o sayfada kalınır; Geri tuşu dialog'u yeniden açmaz.
- [ ] Kaydedilmemiş düzenleme varsa önce sorulur; vazgeçilirse sayfa değişmez, dialog açılmaz.
- [ ] Oluşturması olmayan sekmelerde ve şeması bozuk sınıfta `+` yoktur.
- [ ] Yalnız klavyeyle: `+`'ya Tab ile gelinir, adı okunur ("Yeni kart: Hikâyeler"), Enter açar, Esc kapatır ve odak `+`'ya döner.

## Kapsam dışı

Panelden dosya ya da git branch oluşturma.

## İlk istek

> bir sekmenin üzerine mouse houver olunca sağında + butonu gözüksün. bu o sekmeye girip sekme özgü oluşturma fonksiyonu kısaya olmalı.
> mesela Oturumlar için + butonu yeni oturum oluştur. Kartlar için mesela Hikayeler + butonu hikaye kart oluşturma formu açar.
