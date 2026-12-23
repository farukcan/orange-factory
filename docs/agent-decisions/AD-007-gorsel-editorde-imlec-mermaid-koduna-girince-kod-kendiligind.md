---
title: Görsel editörde imleç mermaid koduna girince kod kendiliğinden açılır
status: active
created: 2026-12-23
session: 5b85b431-832a-4bbe-844b-ff5c0eaf58aa
agent: developer
---

[[AD-004]]'ün devamı, [[JOB-081]]'de alındı.

- **İmleç girince kod açılır** (ok tuşu, geri alma, editöre Tab): Crepe imleci gizli koda da sokuyor, yazılan görünmezdi. İmleç çıkınca kod açık kalır; "Gizle" diyagrama döndürür. Diyagrama tıklamak kodu açmaz.
- **Yalnız baştan dolu olan mermaid diyagram açılır.** Boş blok ya da dili sonradan mermaid yapılan blok kod olarak kalır; yoksa Crepe ilk harfte kodu gizliyor.
- **Hatalı blokta kod hep görünür**, "Düzenle / Gizle" düğmesi yoktur.
- **Yöntem:** Crepe'in kendi blok görünümü sarılır (`mermaid-view.ts`). Açma, Crepe'in düğmesine ve `.codemirror-host` sınıfına dayanır; Crepe sürümü yükseltilince yeniden denenmeli.

**Geri alma:** `web/src/files/visual/mermaid-view.ts` ve `visual-editor.css`'in mermaid kuralları; dosya biçimine etkisi yok.
