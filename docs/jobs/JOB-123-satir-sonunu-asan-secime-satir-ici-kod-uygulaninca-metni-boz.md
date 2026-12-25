---
title: Satır sonunu aşan seçime satır içi kod uygulanınca metni bozma
status: done
created: 2026-12-25
---

[[JOB-105]] testinde bulundu; ondan önceki kodda da var. [[SPEC-005]] anlam kaybını kabul etmiyor.

**Tekrar:** gövdesi iki satırlık tek paragraf olan (`ab`, alt satırda `cd`) dosyayı görsel editörde aç, ikisini de seç, Mod-e'ye ya da araç çubuğunda koda bas, markdown'ı al.

- **Olan:** ``` `ab````cd` ```. Okuyunca kodun içinde backtick'ler görünür, satır sonu kaybolur.
- **Olması gereken:** okuyunca metin aynı: `` `ab cd` `` ya da satır başına ayrı kod.

Satır `\` ile bitiyorsa olmaz: iki ayrı kod yazılır.

**Doğrulama:** `test/visual-editor.test.ts`'e yukarıdaki örnek; `toggleInlineCodeCommand` ile, çıktı okununca metin aynı. Gerçek tarayıcıda denenmedi, komut view'suz çalıştırıldı.

- panel: todo → doing · work.start · 2026-12-25 14:31

## Sonuç

- **Neden:** kod mark'ı satır sonu node'una da konuyor, Milkdown onu boş kod olarak yazıyordu.
- **Düzeltme:** `codeWithoutEscapes` (`web/src/files/visual/escaped-dollar.ts`) metin olmayan node'u koda çevirmiyor. Çıktı satır başına ayrı kod: `` `ab` ``, alt satırda `` `cd` ``. Seçimdeki görsel de aynı nedenle siliniyordu; artık korunuyor.
- **Test:** `test/visual-editor.test.ts`'e 5 örnek (düz satır sonu, `\`, kalın, alıntı, görsel). Düzeltmesiz 4'ü kırmızı (`\` örneği zaten doğruydu), düzeltmeyle 497/497 yeşil. Typecheck ve web build temiz.
- Bütün testlerde iki kırmızı var: `cards-api.test.ts` (`EMFILE`) ve `card-work.test.ts` (worktree'de CLI); [[JOB-105]]'te de yazılı.
- **Denenmedi:** gerçek tarayıcı.

## QA

QA: geçti

- **Kabul:** iki satırın ikisi de seçilip kod uygulanınca `` `ab` `` / `` `cd` `` yazılıyor; okununca metin aynı, satır sonu duruyor, backtick görünmüyor.
- **Gerçek tarayıcı (headless Chromium):** Mod-e (düz satır sonu, `\`, `$…$` + görsel) ve araç çubuğundaki "Inline code" ile denendi, `⌘S` sonrası dosya doğru.
- **Kenarlar (view'suz):** `<br>`, tablo, liste, alıntı, başlık, dipnot, `\$`, `[[ID]]`, 2000 satır (ikinci uygulama 82 ms), kodun üstüne sonradan kalın/link: metin korunuyor.
- **Test:** `test/visual-editor.test.ts`'e `<br>` örneği eklendi. Bütün testlerde tek kırmızı `cards-api.test.ts` (`EMFILE`, bu makinedeki dosya izleme sınırı). Typecheck temiz.
- **Not (bu işten değil):** koda çevirmek seçimdeki link, kalın vb. işaretleri siler (Milkdown'ın komutu böyle; tek satırda da); geri alınca link adresi dönmez, Mod-z gerekir.

- panel: review → done · work.merge · 2026-12-25 19:42
