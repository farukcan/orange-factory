---
title: .md önizlemesinde başlığı frontmatter, baştaki H1, dosya adı sırasıyla seç
status: active
agent: developer
created: 2026-12-27
---

**Karar:** [[JOB-169]]: `.md` linkinin kutusunda yol, başlık ve gövde görünür. Başlık: frontmatter `title`, yoksa baştaki `#` başlığı (gövdede tekrarlanmaz), yoksa dosya adı. Gövdenin yalnız ilk 30 satırı (en çok 4000 karakter) render edilir, kutuda kayar. Önizleme yalnız dosya linkinin açıldığı yerde (Dosyalar) çıkar.

**Gerekçe:** [[STORY-020]] "başlık ve ilk satırlar" ister; projedeki `.md` dosyalarının çoğunda `title` ya da baştaki başlık var. Tamamını render etmek büyük dosyada paneli donduruyordu (QA, 2026-12-27); yarım kalan code fence markdown'ı bozmuyor. Dosya linkleri kapalıyken davranış iş kartı gereği değişmedi.

**Geri alma:** `web/src/files/preview/peek-doc.ts` ve `FileRefLink.tsx`.
