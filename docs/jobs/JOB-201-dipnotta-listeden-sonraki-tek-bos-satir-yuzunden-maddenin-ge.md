---
title: Dipnotta listeden sonraki tek boş satır yüzünden maddenin gevşek okunmasını düzelt
status: done
qa: passed
created: 2026-12-31
---

[[JOB-196]] QA'sında doğrulandı (o işin kapsamı dışında; [[JOB-199]] sonucunda da not edildi).

## Sorun

**Adımlar:**
1. `T[^1]`, boş satır, `[^1]: n`, boş satır, 4 boşluk girintili `- a`, boş satır, 4 boşluk girintili `> q` içeren metni markdown parser'ından (`mdast-util-from-markdown` + GFM) geçir.

**Olan:** tek maddeli listenin maddesi `spread: true` (gevşek) okunur. `- a` ile `> q` arasında boş satır yoksa `spread: false`.

**Olmalı:** maddeler arasında ve maddenin içinde boş satır olmadığı için madde sıkı okunur (alıntıda `> - a`, `>`, `> p` sıkı okunuyor).

Davranış parser'dan (micromark footnote) geliyor. Editör ve Önizleme'de görünen etkisi denenmedi; önce o bakılmalı.

## Doğrulama

Yukarıdaki metin Editör ve Önizleme'de sıkı liste olarak açılır; ya da etkisi görünmüyorsa kart gerekçesiyle kapatılır.

- panel: todo → doing · kanban · 2026-12-31 23:11

## Sonuç

Etkisi var, `of/JOB-201` worktree'sinde düzeltildi (commit edilmedi).

- **Editör:** maddede ikinci bir blok varsa (`- a` altında alıntı ya da kod), dipnotun başka yeri düzenlenince maddenin içine dosyada boş satır giriyordu. Tek satırlık maddede yazılan dosya değişmiyordu.
- **Önizleme:** madde `<li><p>a</p></li>` olarak çiziliyordu. Gözle görünen fark ölçülemedi: headless Chromium sandbox'ta açılmadı.
- **Kök neden ve düzeltme:** [[AD-058]]; `web/src/files/footnote-indent.ts`. Oturum timeline'ındaki markdown (`RichChunk.tsx`) kapsam dışı bırakıldı.
- **Testler:** `test/footnote-indent.test.ts` dipnottaki listeleri dipnot dışındaki halleriyle karşılaştırır; `test/visual-editor.test.ts`'e iki düzenleme testi eklendi. Düzeltme kapatılınca 13 test kalıyor.
- `typecheck` ve `vite build` temiz. Tam koşu: 1620 geçti, 2 kaldı (`card-work` CLI, `cards-api` dosya izleme `EMFILE`; önceki işlerde de kalan aynı iki test).
- Gerçek panelde (tarayıcı) denenmedi.
- Merge notu: [[JOB-202]] aynı kök nedenin başka belirtisini `builder.ts`'te ayrı bir plugin'le (`footnote-lists.ts`) düzeltiyor. Onun testleri, o anki halleriyle, yalnız bu düzeltmeyle de geçti; ikisi birden gerekmeyebilir. JOB-202 oturumuna haber verildi.

## QA

QA: geçti

- Kart doğrulaması: gerçek panelde (BrowserOS) Önizleme maddeyi `<li>a</li>` (sıkı) çizdi; Editör'de `- a` altında alıntı olan dosyada başka yer düzenlenip kaydedildi, maddenin içine boş satır girmedi.
- Rastgele üretilen 8000 metin: dipnot içindeki liste okuması dipnot dışındakiyle aynı (dört boşluk, tab, `CRLF`, alıntı içi). Plugin açıkken kapalıya göre yalnız `spread` değişiyor.
- Büyük girdi: ek maliyet belirgin değil (parser'ın kare büyümesi plugin'siz de var).
- `typecheck` ve `build` temiz. Tam koşu: 1620 geçti, 2 kaldı (`card-work` CLI, `cards-api` dosya izleme `EMFILE`; kapsam dışı, önceden de kalıyor).
- Eklenen test: `test/footnote-indent-preview.test.ts` (Önizleme'deki plugin bağlantısını hiçbir test tutmuyordu; bağlantı sökülünce kalıyor).
- Merge notu: [[JOB-202]] aynı `footnote-indent.ts`'i aldı; iki branch de `test/visual-editor.test.ts`'e ekliyor, çakışma çıkabilir.

- panel: review → done · work.merge · 2026-12-31 23:21
