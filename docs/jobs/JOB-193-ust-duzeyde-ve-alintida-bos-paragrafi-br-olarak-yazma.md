---
title: Üst düzeyde ve alıntıda boş paragrafı <br /> olarak yazma
status: done
qa: failed
created: 2026-12-31
---

[[JOB-177]] QA'sında bulundu (o işin kapsamı dışında; `main`'de de böyle).

## Sorun

**Adımlar:**
1. İçeriği `- a`, boş satır, `p` olan bir `.md` dosyasını Editör modunda aç.
2. Listeden hemen sonra boş bir paragraf bırak (Enter ile listeden çık) ve Kaydet.

**Olan:** dosyaya `- a`, `<br />`, `p` yazılır; Önizleme `<br />` yazısını harf harf gösterir. Alıntının sonundaki boş paragrafta da aynı: `> p` içinde Enter → `> <br />`.

**Olmalı:** fazladan `<br />` yazılmaz; iki liste birleşmez (iki liste arasındaki durum [[JOB-177]]'de bilerek bırakıldı).

## Doğrulama

`test/visual-editor.test.ts`'teki `without` yardımcısıyla `- a\n\nGONE\n\np` ve `> p\n>\n> GONE` girdilerinde çıktıda `<br />` yok; dosya geri okununca aynı belge çıkar.

- panel: todo → doing · kanban · 2026-12-31 19:44

## Sonuç

`of/JOB-193` branch'inde düzeltildi (`web/src/files/visual/blank-line.ts`): üst düzeyde listeden sonraki ve alıntıda başka içerikten sonraki boş paragraf artık `<br />` olarak yazılmıyor.

- Bilerek `<br />` kalan durumlar: iki liste arasında; listeden sonra girintili HTML/comment gelirse (kalkarsa blok son liste maddesinin içine girer); alıntının ya da dipnotun ilk bloğu.
- `test/visual-editor.test.ts` 973/973, `typecheck` temiz. Tam koşu (son düzeltmeden önce): 1562 geçti, 3 kaldı — biri bu son düzeltmeyle geçti, `card-work` CLI testi tek başına geçiyor, `cards-api` sandbox `EMFILE`.
- `vite build` çalışmadı (sandbox: ana klasörün `node_modules`'una yazamıyor). Gerçek panelde (tarayıcı) denenmedi.

## QA

QA: kaldı

### Sorun: alıntıda listeden sonra başka içerik varsa liste gevşek oluyor

**Adımlar:**
1. İçeriği `> - a`, `> - b`, `>`, `> p` olan bir `.md` dosyasını Editör modunda aç.
2. Alıntıda listeyle `p` arasında boş bir paragraf bırak (Enter ile listeden çık) ve Kaydet.

**Olan:** `> - a`, `> - b`, `>`, `>`, `>`, `> p` yazılır. CommonMark parser'ı (Önizleme de bunu kullanır) bu listeyi gevşek (`spread: true`) okur: maddeler `<p>` içine girer, araları açılır. Numaralı, görev ve iç içe listede de aynı; iç içe alıntıda ve liste içindeki alıntıda da.

**Olmalı:** liste sıkı kalır; dosya geri okununca aynı belge çıkar (kartın Doğrulama maddesi). `> - a\n>\n> p` (tek boş `>` satırı) sıkı okunuyor.

**Neden:** silinen paragraf `""` yazılıyor, iki yanındaki join satırları kalıyor. `main`'de burada `<br />` yazılıyordu ve liste sıkıydı; yani yeni bir yan etki. Listeden sonra alıntı bitiyorsa sorun yok, mevcut test yalnız bu durumu deniyor.

### Kontrol edilenler

- Alıntının sonundaki ve üst düzeyde listeden sonraki boş paragraf: `<br />` yok, geri okununca aynı belge. İki liste birleşmiyor.
- Geçici tarama (blok çiftleri × üst düzey, alıntı, iç içe alıntı, liste, dipnot; `main` ile karşılaştırmalı, sonra silindi): üst düzeyde fark yok; yukarıdaki sorun dışında yeni belge farkı yok.
- Küçük not (engel değil): dipnotta `1. a`, boş paragraf, 2 boşluk girintili `<!-- c -->` dizisinde artık gereksiz yere `<br />` kalıyor (`main`'de kalmıyordu).
- Dipnotta liste ile alıntı arasında aynı gevşek liste sorunu `main`'de de var: [[JOB-196]].
- Test eklendi (`test/visual-editor.test.ts`, commit edilmedi): sorunu `it.fails` ile tutuyor; düzelince `it` yapılmalı.
- `test/visual-editor.test.ts` 973 geçti + 1 beklenen hata, `typecheck` temiz. Tam koşu, `vite build` ve gerçek panel (tarayıcı) denenmedi.

- panel: review → done · work.merge · 2026-12-31 22:49
