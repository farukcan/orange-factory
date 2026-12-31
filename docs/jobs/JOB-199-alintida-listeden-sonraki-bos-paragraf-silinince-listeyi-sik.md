---
title: Alıntıda listeden sonraki boş paragraf silinince listeyi sıkı tut
status: done
qa: passed
created: 2026-12-31
---

[[JOB-193]] QA'dan kaldı (`qa: failed`) ama yanlışlıkla `main`'e merge edildi (`ee94010`). Bu iş, QA'da kalma sebebini `main`'de düzeltir.

## Sorun

**Adımlar:**
1. İçeriği `> - a`, `> - b`, `>`, `> p` olan bir `.md` dosyasını Editör modunda aç.
2. Alıntıda listeyle `p` arasında boş bir paragraf bırak (Enter ile listeden çık) ve Kaydet.

**Olan:** liste ile `p` arasına üç boş `>` satırı yazılır; dosya geri okununca liste gevşek (`spread: true`) olur, Önizleme'de maddelerin arası açılır. Numaralı, görev ve iç içe listede; iç içe alıntıda ve liste içindeki alıntıda da aynı.

**Olmalı:** liste sıkı kalır, `<br />` yazılmaz; dosya geri okununca aynı belge çıkar. Tek boş `>` satırı sıkı okunuyor.

**Neden:** `web/src/files/visual/blank-line.ts` boş paragrafı `""` yazdırıyor, iki yanındaki join satırları kalıyor. [[JOB-193]]'ten önce burada `<br />` yazılıyordu ve liste sıkıydı; yani regression.

## Yapılacaklar

- Alıntıda listeden sonraki boş paragraf silinince fazladan boş satır bırakma.
- [[JOB-196]] (dipnotta liste ile alıntı arası) aynı kök nedenden görünüyor: düzeltme onu da çözüyorsa o karta yaz, çözmüyorsa kapsamı büyütme.

## Doğrulama

- `test/visual-editor.test.ts`'teki `it.fails("keep a list of a quote tight when other content follows")` `it` yapılır, "Known failure" yorumu silinir ve test geçer.
- Numaralı, görev ve iç içe liste ile iç içe alıntı ve liste içindeki alıntı da aynı teste girdi olarak eklenir.
- İki liste birleşmez; `test/visual-editor.test.ts`'in kalanı ve `typecheck` geçer.

- panel: todo → doing · kanban · 2026-12-31 22:52

## Sonuç

`of/JOB-199` branch'inde düzeltildi (`web/src/files/visual/blank-line.ts`): alıntıda ve dipnotta yazılmayan boş paragrafın yanında fazladan boş satır kalmıyor. Alıntının son bloğu olup alıntıdan sonra içerik gelen durum da (`> - a`, `>`, boş paragraf, sonra `z`) aynı düzeltmede.

- Alıntının sonundaki durum eski testte gevşek listeyi bekliyordu; beklenti sıkı listeye çevrildi.
- `test/visual-editor.test.ts` 983/983, `typecheck` temiz. Tam koşu (son alıntı sonu düzeltmesinden önce): 1599 geçti, 2 kaldı (`card-work` CLI ve `cards-api` `EMFILE`; editörle ilgisiz, sandbox).
- `vite build` ve gerçek panel (tarayıcı) denenmedi.

## QA

QA: geçti

- Sorundaki adımlar (listeyle `p` arasına boş paragraf eklenip yazdırıldı): çıktı `> - a`, `> - b`, `>`, `> p`; liste sıkı.
- Doğrulama maddeleri sağlanıyor: `it.fails` `it.each` oldu, "Known failure" yorumu silindi; numaralı, görev, iç içe liste, iç içe alıntı ve liste içindeki alıntı girdi olarak var; iki liste birleşmiyor.
- `test/visual-editor.test.ts` 983/983, `typecheck` temiz. Tam koşu 1601 geçti, 2 kaldı (`card-work` CLI, `cards-api` dosya izleme; sandbox `EMFILE`).
- Geçici tarama (blok çiftleri × üst düzey, alıntı, iç içe alıntı, liste, dipnot; branch öncesiyle karşılaştırmalı, sonra silindi): 747 durum düzeldi, yeni bozulan 0; hâlâ tutmayanlarda boş satır sayısı dışında çıktı farkı yok.
- Ayrı test eklenmedi: mevcut `it.each` sorunu tutuyor.
- Kapsam dışı, `main`'de de var: [[JOB-202]].
- Merge notu: değişiklik henüz commit edilmedi. `of/JOB-196` worktree'si aynı iki dosyada aynı adlı `joinBlankLine`'ın başka bir halini taşıyor; ikisi merge edilirse conflict çıkar. Bu branch [[JOB-196]]'nın Doğrulama maddesindeki boş satırları da çözüyor.
- `vite build` ve gerçek panel (tarayıcı) denenmedi.

- panel: review → done · work.merge · 2026-12-31 23:05
