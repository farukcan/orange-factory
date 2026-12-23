---
title: Görsel editör markdown'ın yazım biçimini değiştirebilir mi?
status: decided
created: 2026-12-23
priority: normal
session: 74b9995b-c5d7-4504-8f4a-4132bca8e2dd
meeting: MTG-006
options:
  - title: "Evet, yalnız düzenlediğim dosyada değişebilir"
    pros: ["Editör her yerde kullanılır: Dosyalar, kart gövdesi, yeni kart formu", "En az iş; ölçülen dosyaların çoğunda fark yok"]
    cons: ["Bazı dosyalarda ilk düzenlemenin diff'i asıl değişiklikten büyük olur"]
  - title: "Yalnız kart gövdelerinde değişebilir"
    pros: ["README gibi elle biçimlenmiş dosyalar korunur"]
    cons: ["Dosyalar'da Editör modu olmaz; istediğin özelliğin yarısı düşer", "Kartların diff'i yine büyüyebilir"]
  - title: "Hayır, dokunmadığım satırlar hiç değişmesin"
    pros: ["Diff her zaman yalnız yazdığını gösterir"]
    cons: ["Milkdown bunu kendiliğinden vermez; ek koruma katmanı gerekir, yapılabilirliği denenmedi", "Editör gecikebilir ya da vazgeçilebilir"]
recommended: 1
decision: Evet, yalnız düzenlediğim dosyada değişebilir
note: Sadece görüntüledin diye dosya değişmemeli. Ancak editörde büyük farklılıklar yaratmamalı, çoğu markdown özelliğini desteklemesi, markdown veri kaybetmemeli. Editöründe etkisi bir prettier gibi olmalı yani.
decided_at: 2026-12-23T14:53:31.039Z
---

**Bağlam:** görsel editör ([[STORY-008]]) markdown'ı okuyup yeniden yazar. Anlam aynı kalsa da yazım biçimi değişebilir. Bu, git diff'inde dokunmadığın satırların da görünmesi demek; bu projede kartlar git'te ve agent'lar da aynı dosyaları yazıyor.

**Ölçüm (developer, Milkdown 7.26.1 `kit`, `docs/` altındaki 164 gövde):** `[[ID]]` linkleri düzeltilince ve dosya başı / sonundaki boş satırlar sayılmayınca 148'i birebir aynı kaldı. Kalan 16'da görülen farklar: `~` ve `@` önüne `\`, listeden önce boş satır, tablo sütunlarının hizalanması. Crepe'le henüz ölçülmedi.

**Hangi seçenek olursa olsun:** dosyayı açıp bakmak hiçbir şeyi değiştirmez; link, tablo, kod, mermaid ya da HTML kaybı kabul edilmez.

**Bekleyen:** yalnız editörün yapım işleri. [[STORY-006]], [[STORY-007]] ve spike ([[JOB-072]]) beklemez. Spike gerçek diff örneklerini bu karta ekleyecek; görmek istersen kararı ona bırakabilirsin.
