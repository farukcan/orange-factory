---
title: Görsel görüntüleyicide sığdırılmış hâl en küçük boyuttur
status: active
created: 2026-12-24
session: a8471302-7665-43ac-ab88-dc7e3dac48af
agent: developer
---

[[JOB-099]]'da alındı; [[MD-029]]'un uygulama ayrıntısı.

- **Karar:** görsel sığdırılmış hâlden küçülmez, o boyuta dönünce yeniden "sığdırılmış" sayılır. Kaydırma görselin kenarında durur. RemotionLab'da ikisi de sınırsızdı.
- **Neden:** oklar sığdırılmışken gezer, yakınlaşmışken kaydırır. Alt sınır olmasa `+` sonra `−` basan kişi görseli sığmış görür ama oklarla gezemezdi; ok tuşuyla kaydırılan görsel de ekrandan çıkardı.
- **Yapı:** ayrı `ZoomStage.tsx` yok, `ImageViewer.tsx`'in içinde; mermaid kapsam dışı olduğu için SVG kodu alınmadı.

**Geri alma:** `web/src/lightbox/zoom.ts`'teki `settle`.
