---
title: 761-870px Komutlar tablosunda uzun tarif adı Çalıştır düğmesini ekran
  dışına itmesin
status: todo
created: 2026-12-27
---

[[JOB-161]] QA'sında bulundu.

**Adımlar:** justfile'a boşluksuz çok uzun (~90 karakter) adlı bir tarif ekle; 761×844'te Komutlar sayfasını aç (menü solda açık).

**Olan:** tablo yatayda 93px (800px'te 54px) kayıyor; "Çalıştır" düğmeleri ekranın sağ kenarının dışında. 900px ve üstünde sorun yok; kısa adlarla 761px'te de yok.

**Olmalı:** orta genişlikte de düğme ve odak halkası tamamen görünür.

**Ayrıca (küçük):** 390×844'te Tab sayfayı kaydırdığında ekranın altına denk gelen düğmenin odak halkasının alt kenarı 4px kesilebiliyor (düğmenin altı 844px, halka 848px).

**Doğrulama:** 761, 800 ve 870px'te Tab ile görüntü.
