---
title: "İkon alan silme düğmeleri: kart, akış aşaması, özellik"
status: active
created: 2026-12-27
session: efe75466-5ac2-4481-b672-9b937e209059
agent: developer
---

**Karar:** `Trash2` üç silme düğmesine kondu: "Kartı sil", Akış'ta aşama "Sil", frontmatter'da "Özelliği sil" (eski `X` ikonu yerine).

İkon almayanlar:
- Mesaj ekindeki "Kaldır": dosyayı silmez, taslaktan çıkarır.
- Dialog'daki "Sil" onay düğmesi: `Dialog` yalnız metin alıyor.
- "+ Özellik ekle" ve skill'deki "Dosya ekle": [[JOB-156]] `Plus` için yalnız sidebar'ı, `Paperclip` için mesaj ekini sayıyor.

**Gerekçe:** [[MD-038]] ikonu yalnız ekle, ara, mesaj eki ve silme ile sınırlıyor.

**Geri alma:** ilgili düğmedeki ikon satırı silinir.
