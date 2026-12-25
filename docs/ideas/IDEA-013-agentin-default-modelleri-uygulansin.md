---
title: agentin default modelleri uygulansın
status: accepted
created: 2026-12-24
---

1. akışta agent default modelle değil sanki bir önceki oturumun modeliyle çalışıyor. otomatik akışta qa için model sonnet ise sonnet çalışmalı, önce oturumun opusu değil
2. iş başlat butonu modalında developer agenti seçiliyse mesela o agentin modeli mesela sonnet default olarak seçili olmalı.

## Toplantı sonucu ([[MTG-008]])

Kabul: [[MD-031]], [[JOB-113]]. İki sorunun da nedeni koddan bulundu: dialog hep `opus` ile açılıyor, otomatik akış önceki oturumun modelini kopyalıyor.
