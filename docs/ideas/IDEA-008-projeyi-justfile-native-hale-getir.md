---
title: projeyi justfile native hale getir
status: accepted
created: 2026-12-23
---
Panel justfile kullanmaya teşvik eder. justfile içeriği panelde buton ve modal-form olarak görünebilir. mesela projeyi çalıştırma (run) , projeyi kurma ve bağımlılık yükleme (install-setup) gibi şeyler of panelde de justfile sayesinde dil-teknoloji bağımsız görünür kullanılabilir hale gelir.

## Detay ([[MTG-007]])

**Sorun:** projeyi kurma ve çalıştırma komutları her projede farklı; panelde görünmüyorlar.

**Öneri:** panel justfile'daki komutları adı, açıklaması ve parametreleriyle listeler (`just --dump --dump-format json`); parametreli komut modal form açar. `just` ya da justfile yoksa bölüm görünmez.

**Maliyet:** listelemek ve komutu kopyalatmak küçük. Çalıştırmak büyük: canlı çıktı, durdurma, panel kapanınca temizlik ve yeni bir güvenlik yüzeyi.

**Karar ([[HD-015]]):** panel komutları çalıştırır, parametreliler modalda parametre alır. Özellik: [[FEAT-013]], tasarım: [[SPEC-006]].
