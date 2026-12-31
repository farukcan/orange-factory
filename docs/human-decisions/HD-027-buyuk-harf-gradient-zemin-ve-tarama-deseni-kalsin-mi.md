---
title: Büyük harf, gradient zemin ve tarama deseni kalsın mı?
status: decided
created: 2026-12-31
priority: normal
options:
  - title: "Hepsi kalsın"
    pros: ["İş çıkmaz", "Industrial-mono görünümü değişmez"]
    cons: ["Metnin çoğu büyük harf ve 11px, okuması yorucu", "Türkçe İ/I hataları tek tek düzeltilir (JOB-184, JOB-185)"]
    media: ["docs/assets/mtg-013-secenek-a.png"]
  - title: "Zemin düz, tarama yalnız ilerleme çubuğunda; büyük harf kalsın"
    pros: ["En göze batan süs gider", "Değişiklik küçük"]
    cons: ["Okunurluk ve İ/I sorunu sürer"]
    media: ["docs/assets/mtg-013-secenek-b.png"]
  - title: "2. seçenek + büyük harf yalnız tablo başlığı ve alan etiketinde"
    pros: ["Menü, düğme ve sekmeler rahat okunur", "İ/I hatalarının çoğu kendiliğinden kalkar"]
    cons: ["Industrial görünüm yumuşar", "Bütün ekranlar yeniden denenir"]
    media: ["docs/assets/mtg-013-secenek-c.png"]
session: 5259d866-8884-4f72-8ecd-80f01184baa6
meeting: MTG-013
recommended: 3
decision: Hepsi kalsın
decided_at: 2026-12-31T10:27:30.876Z
---

**Bağlam:** [[MTG-013]] panelde AI slop gibi duran şeyleri ayıkladı. Üçü panelin kimliğine dokunuyor: büyük harf, açık temadaki gradient zemin ve boş durumlardaki tarama deseni. [[KNW-003]] temayı industrial-mono diye tanımlıyor, bu yüzden karar senin.

**Ölçüm:** Genel bakış'ta 132 metin öğesinin 67'si, Akış'ta 110'un 92'si büyük harfli.

**Görüntüler:** Oturumlar sayfası, açık tema. 2 ve 3 taslak: uygulama değişmedi, stil tarayıcıda eklendi. 3'teki küçük "tr / en" taslağın kusuru, gerçekte "TR / EN" kalır.

**Öneri:** iki katılımcı da 3 dedi.

**Bekleyen:** [[JOB-189]]. [[JOB-184]] ve [[JOB-185]] de beklese iyi olur; 3 seçilirse çoğu gereksiz kalır. Öteki işler beklemez.
