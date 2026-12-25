---
title: Gövdesi boş CRLF dosyaya görsel editörde eklenen satırları CRLF yaz
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-084]]'ün bilinen sınırı, testte yeniden üretildi.

**Tekrar:** gövdesi boş, satır sonları CRLF olan kartı (`---\r\ntitle: a\r\n---\r\n`) görsel editörde aç, iki paragraf yaz, kaydet.
Gövdesi sonunda satır sonu olmayan tek satır (`hi`) iken de olur.

- **Olan:** `---\r\ntitle: a\r\n---\r\nnew\n\nblock\n`. Eklenen satırlar LF olur, dosyada satır sonları karışır.
- **Olması gereken:** CRLF dosya CRLF kalır.

**Neden:** `bodyParts` (`web/src/files/visual/markdown-syntax.ts`) satır sonuna yalnız gövdeden karar veriyor, gövdede ise hiç yok.
Karar için frontmatter'ın satır sonu gerekir. İçerik kaybı yok; öncelik düşük.

**Doğrulama:** iki örnekte de birleşen dosyada yalnız `\r\n` var.

## Sonuç

`bodyParts` dosyanın satır sonunu da alıyor ve yalnız gövdede satır sonu yokken kullanıyor. Değer `CardForm` ve `VisualFile`'dan `eol` prop'u olarak iniyor; yeni kart LF.

- `withHead` (`shared/markdown.ts`) de düzeldi: dosya kapanıştaki `---` ile bitiyorsa araya her zaman LF koyuyordu, artık frontmatter'ın satır sonunu koyuyor.
- Yeni test (`test/visual-editor.test.ts`): boş ve `hi` gövdeye iki paragraf yazılınca birleşen dosyada yalnız `\r\n` var; dokunulmayan gövde aynı kalıyor.
- Typecheck temiz. Tam koşu 791/793: `card-work` `dist` olmadığı için düştü, build sonrası geçti; `cards-api` dosya izleme testi `EMFILE` (sandbox).
- Tarayıcıda denenmedi; prop'ların bağlantısı yalnız typecheck ve okumayla doğrulandı.

**Kalan sınır:** kart formunun *kaynak* editörü de yalnız gövdeyi alıyor (`CodeEditor`, `model.getValue()`); aynı sorun orada da var: [[JOB-111]].

**QA (2026-12-24): geçti.** Kabul koşulu iki örnekte de sağlanıyor.

- İki yeni test eski kodda düşüyor, yeni kodda geçiyor. Typecheck ve web build'i temiz. Tam koşu 792/793; düşen `cards-api` dosya izleme testi (`EMFILE`, sandbox).
- Prop bağlantısı da denendi: geçici bir testte gerçek `CardForm` ve `VisualFile` `jsdom` içinde açıldı, gerçek dosya API'siyle iki kez kaydedildi. Boş gövde, `hi` ve kapanıştaki `---` ile biten dosya eski kodda karışık, yeni kodda yalnız `\r\n`.
- Kenar durumlar temiz: yalnız boş satırdan oluşan gövde, satır sonu olan gövde, LF dosya ve frontmatter'sız dosya (LF kalıyor), kart formunda iki kayıt arasında alan değişmesi.
- "Kalan sınır" doğrulandı, kaynak editörde hata gerçekten var: [[JOB-111]].
- Gerçek tarayıcıda denenmedi: sandbox headless Chromium'u açtırmıyor.

- panel: todo → doing · work.start · 2026-12-24 20:05
- panel: review → done · work.merge · 2026-12-24 20:18
