---
title: Dipnotta boş paragraf varken gevşek listeyi sıkıya çevirme
status: done
created: 2026-12-31
qa: passed
---

[[JOB-199]] QA'sında bulundu (o işin kapsamı dışında; `main`'de de böyle).

## Sorun

**Adımlar:**
1. İçeriği `T[^1]`, boş satır, `[^1]: n`, boş satır, 4 boşluk girintili `- a`, boş satır, 4 boşluk girintili `- b`, boş satır, 4 boşluk girintili `p` olan bir `.md` dosyasını Editör modunda aç.
2. Dipnotta listeyle `p` arasında boş bir paragraf bırak ve Kaydet.

**Olan:** liste `- a`, `- b` olarak arasız yazılır; gevşek liste sıkı listeye döner.

**Olmalı:** liste gevşek kalır (maddeler arasındaki boş satır korunur). Boş paragraf yokken, üst düzeyde ve alıntıda korunuyor.

## Doğrulama

`test/visual-editor.test.ts`'teki `without` yardımcısıyla `T[^1]\n\n[^1]: n\n\n    - a\n\n    - b\n\n    GONE\n\n    p` girdisinin çıktısında `- a` ile `- b` arasında boş satır var.

- panel: todo → doing · kanban · 2026-12-31 23:11

## Sonuç

`of/JOB-202` branch'inde düzeltildi (commit `cf62eef`).

- **Kök neden:** boş paragrafla ilgisi yok. Parser, dipnottaki gevşek listeyi sıkı okuyor; dipnotta herhangi bir düzenleme listeyi sıkıya çeviriyordu.
- **Düzeltme:** [[JOB-201]]'in parser düzeltmesi birebir alındı ([[AD-059]]).
- **Testler:** `test/visual-editor.test.ts`'e beş durum eklendi (gevşek, sıkı, madde içi boş satır, iç içe liste).
- `typecheck` ve `build` temiz. Tam koşu: 1611 geçti, 1 kaldı (`cards-api` dosya izleme, sandbox `EMFILE`).
- Gerçek panelde (tarayıcı) denenmedi.
- Merge notu: `footnote-indent.ts` ve `builder.ts` satırları JOB-201 ile aynı. İki branch de `test/visual-editor.test.ts`'e test ekliyor; orada çakışma çıkabilir, iki taraf da tutulur.

## QA

QA: geçti (commit `cf62eef`).

- Kart adımları gerçek panelde (tarayıcı) denendi: liste ile `p` arasında boş paragraf bırakıp Kaydet → liste gevşek kaldı. Dipnot metni de değiştirildiğinde dosyaya `nX` yazıldı, `- a` / `- b` arasındaki boş satır korundu.
- Editör (görünümsüz testle, geçici): alıntı içindeki dipnot, CRLF, iki dipnot, `[^1]: - a` ile başlayan liste; hepsinde liste gevşek ya da sıkı haliyle kaldı.
- Parser: 30.000 rastgele dipnot gövdesi dipnot dışındaki haliyle aynı okundu (fark yok). 5.000 maddelik liste 0,3 sn.
- Düzeltme geri alınınca yeni testlerden 3'ü kalıyor. Yeni test eklenmedi.
- `typecheck` ve `build` temiz. Tam koşu: 1611 geçti, 1 kaldı (`cards-api` dosya izleme; panelde de sandbox `EMFILE` uyarısı görüldü, bu diff'le ilgisiz).

- panel: review → done · work.merge · 2026-12-31 23:22
