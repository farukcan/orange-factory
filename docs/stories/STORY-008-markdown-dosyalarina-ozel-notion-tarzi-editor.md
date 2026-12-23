---
title: Markdown'ı görsel olarak düzenlerim
status: todo
created: 2026-12-23
feature: FEAT-012
---

Panel kullanıcısı olarak, markdown dosyalarını ve kart gövdelerini Notion'daki gibi görerek düzenlemek istiyorum; işaretleri elle yazıp Önizleme'ye geçerek kontrol etmek istemiyorum.

Kararlar: [[MD-026]]. İlk iş spike: [[JOB-072]]. Yapım işleri spike geçince açılır.

Yazım biçimi ([[HD-012]]): editörün etkisi prettier gibidir. Yalnız düzenlenen dosyada küçük biçim farkları olabilir; içerik kaybı olmaz.

## Kabul ölçütleri

- [ ] Dosyalar'daki `.md`'de, kart detayında ve yeni kart formunda üçüncü mod "Editör" vardır; varsayılan Önizleme kalır, son seçim hatırlanır.
- [ ] Başlık, liste, görev listesi, tablo, kod, link, kalın / italik görsel düzenlenir; `/` menüsü ve seçim araç çubuğu vardır.
- [ ] Açıp dokunmadan çıkmak dosyayı değiştirmez, "kaydedilmemiş" göstermez; modlar arasında geçişte düzenleme kaybolmaz.
- [ ] Frontmatter bayt bayt korunur.
- [ ] `[[ID]]`, `![](/yol)`, tablo, görev listesi, mermaid, kod, HTML ve yorumlar kaydedince sağlam kalır (gerçek kartlardan fixture testi).
- [ ] Düzenlenen dosyada, yazılanın dışında yalnız küçük biçim farkları olur (boşluk, escape, tablo hizası); aynı dosya ikinci kez düzenlenince yeni biçim farkı çıkmaz.
- [ ] Editörün desteklemediği sözdizimi silinmez, olduğu gibi korunur.
- [ ] Temizken dosya diskte değişirse yeni hali yüklenir; kaydedilmemiş düzenleme varsa üstüne yazılmaz, bugünkü çakışma uyarısı çıkar.
- [ ] Açık ve koyu temaya uyar, klavyeyle kullanılır, dışarıya istek atmaz, yalnız açılınca yüklenir.

## Kapsam dışı

Medya yükleme, blok sürüklemenin klavye karşılığı, ortak düzenleme, `[[` otomatik tamamlama, mermaid'i görsel çizme, agent ve skill dosyaları.

## İlk istek

> Markdown dosyaları için şuan iki seçenek var: Kaynak (Monaco) ve Önizleme, markdown'a özel Editör seçeneği olmalı. Bu Editör notion gibi markdownu görsel olarak editleme özelliğine sahip olacak. Milkdown bu iş için en kolay kütüphane onu kullanılabilir. Buradaki amaç notion gibi pratik ve iyi görünür bir markdown editleme sağlanması.
