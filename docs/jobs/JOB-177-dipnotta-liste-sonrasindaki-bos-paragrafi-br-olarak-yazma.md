---
title: Dipnotta liste sonrasındaki boş paragrafı <br /> olarak yazma
status: done
qa: passed
created: 2026-12-27
---

[[JOB-144]] QA'sında bulundu (o işte bilerek dışarıda bırakıldı).

## Sorun

**Adımlar:**
1. İçeriği `T[^1]`, boş satır, `[^1]: not`, boş satır, 4 boşluk girintili `- a` olan bir `.md` dosyasını Editör modunda aç.
2. Listeden sonra, dipnotun içinde boş bir paragraf bırak (Enter ile listeden çık) ve Kaydet.

**Olan:** dosyaya `    <br />` yazılır; Önizleme bunu harf harf gösterir. Alıntı ya da liste içine gömülü dipnotun sonundaki boş paragrafta da aynı.

**Olmalı:** fazladan `<br />` yazılmaz; iki liste birleşmez.

## Doğrulama

`test/visual-editor.test.ts`'teki `without` yardımcısıyla `T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE` girdisinde çıktıda `<br />` yok.

- panel: todo → doing · kanban · 2026-12-31 13:30

## Sonuç

`of/JOB-177` branch'inde düzeltildi: dipnotta listeden sonraki ve alıntı/liste içine gömülü dipnottaki boş paragraf artık `<br />` olarak yazılmıyor (`web/src/files/visual/blank-line.ts`).

- `test/visual-editor.test.ts` 947/947, `typecheck` ve `vite build` temiz. Tam test koşusunda kalan hatalar ortam kaynaklıydı (sandbox `EMFILE`, zaman aşımı, worktree'de `dist` yokluğu); zaman aşımına uğrayanlar tekrar koşulunca geçti.
- Yeni devDependency: `mdast-util-gfm-task-list-item` (zaten kuruluydu; lockfile kök girdisi elle eklendi).
- Bilerek `<br />` kalan durumlar: dipnotun ilk bloğu; iki liste arasındaki boş paragraf (kaldırılırsa listeler birleşir; farklı türdeki listelerde de kalır).
- Kapsam dışı: dipnot dışında (üst düzeyde listeden sonra, alıntı içinde) davranış değişmedi.

## QA

QA: geçti

- Dipnot (üst düzey, alıntı içinde, liste içinde): liste, görev, alıntı, kod, tablo, başlık, çizgi, görsel, iç içe liste, HTML ve boş paragraf üçlüleriyle geçici bir tarama yaptım. `<br />` yalnız iki liste arasında kalıyor (bilerek). Kaydedilen metin geri okununca anlam farkı görülmedi; `main`'de bu dipnot durumlarında `<br />` yazılıyordu.
- Kozmetik: liste, boş paragraf, `> - a` dizisinde alıntıdaki işaret ilk kayıtta `-` kalıyor, dosya yeniden okunup yazılırsa `*` oluyor. Anlam aynı.
- `test/visual-editor.test.ts` 947/947, `typecheck` ve `vite build` temiz. Tam koşu: 1504 geçti, 2 kaldı (worktree'de `dist` yok; `EMFILE`).
- Gerçek panelde (tarayıcı) denemedim; editörü testlerdeki gibi görünümsüz sürdüm. Eklenen testler yeterli, yeni test eklemedim.
- Kapsam dışı (dipnot dışında `<br />`, `main`'de de var): [[JOB-193]].

- panel: review → done · work.merge · 2026-12-31 19:36
