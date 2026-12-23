---
title: Görsel editör Milkdown Crepe, önce round-trip spike'ı
status: active
created: 2026-12-23
meeting: MTG-006
---

**Karar:** görsel editör Milkdown'un hazır paketi Crepe ile yapılır. Önce süreli bir spike ([[JOB-072]]) ölçütleri geçmeli; Crepe geçemezse aynı ölçütlerle `@milkdown/kit` denenir.

- Sıra Editör / Önizleme / Kaynak; varsayılan Önizleme kalır, son seçim hatırlanır.
- İlk sürüm: `/` menüsü, seçim araç çubuğu, başlık, liste, görev listesi, tablo, kod, link. LaTeX kapalı.
- Frontmatter editöre verilmez, baytı değişmez.
- Açmak ya da mod değiştirmek dosyayı değiştirmez; buffer'a ilk gerçek düzenlemede yazılır. Kayıt bugünkü gibi (Kaydet, Cmd+S, sürüm kontrolü, yedek); otomatik kayıt yok.
- Kullanım yeri: Dosyalar'daki `.md`, kart gövdesi, yeni kart formu. Agent ve skill dosyaları ilk sürümde dışarıda.
- Yalnız Editör açılınca yüklenir; `devDependencies`'e girer (pakete yalnız build çıktısı konuyor).

**Neden:** insan Milkdown'ı "en kolay" ve "Notion gibi" diye önerdi; Crepe menüleri hazır veriyor, kit'te elle yazılır. Ama düz Milkdown `[[ID]]` linkini `\[\[ID]]` yapıyor ve backlink'ler hata vermeden kaybolur (developer'ın denemesinde 97 dosya). Bu çözülmeden editör yayınlanamaz.

**İtirazlar:** architect boyut için 1 MB sınırı istemişti, geri çekti. Designer paketi spike'ın seçmesini istedi (menülerin klavyeyle ve ekran okuyucuyla kullanılabilmesi şartı); bu şart spike'a kondu.

**Etkilediği işler:** [[STORY-008]], [[JOB-072]]. Yazım biçimi: [[HD-012]] kararıyla yalnız düzenlenen dosyada değişebilir, etkisi prettier gibi küçük ve kayıpsız olmalı.
