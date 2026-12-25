---
title: CRLF kartta alan değişince frontmatter'ın satır sonlarını koru
status: done
created: 2026-12-23
plan: PLAN-016
---

[[JOB-084]] testinde bulundu. Görsel editörden bağımsız.

**Tekrar:** `withFields("---\r\ntitle: a\r\n---\r\nhi\r\n", {title: "b"})`.

- **Olan:** `---\ntitle: b\n---\nhi\r\n`. Frontmatter LF olur, gövde CRLF kalır; dosyada satır sonları karışır.
- **Olması gereken:** CRLF kart CRLF kalır.

**Yer:** `shared/markdown.ts`, `withFields`. Kart formu, kanban, karar, toplantı ve oturumun statü değişikliği bunu kullanır.
İçerik kaybı yok; öncelik düşük.

**Doğrulama:** `withFields` testi: CRLF kartta alan değişince çıktıda yalnız `\r\n` var; LF kartın çıktısı değişmez.

## Yapılan

- `shared/markdown.ts`: `withFields` frontmatter'ı metnin ilk satır sonuyla yazar (yeni `eolOf`). Frontmatter'sız CRLF metin de CRLF kalır.
- `server/cards/work.ts`: `noted` da düzeltildi. Panelin her statü değişikliğinde eklediği `- panel: …` satırı hep LF'ti; yalnız `withFields` düzelseydi CRLF kart yine karışırdı.
- Testler: `test/cards.test.ts`, `test/card-work.test.ts` (CRLF alan, çok satırlı değer, panel satırı). LF testleri değişmeden geçiyor.
- Typecheck temiz, testler 743/746. Düşen üçü (`port`, `cards-api` file events, `card-work` CLI) değişiklik geri alınınca da düşüyor.
- **Sınır:** satır sonları zaten karışmış kart onarılmaz; ilk satırın stili kullanılır, gövdeye dokunulmaz.

**İnceleyen için:** değişiklik worktree'de, commit'lenmedi.

**QA (2026-12-24): geçti.** Kabul koşulu sağlanıyor.

- Karttaki tekrar artık `---\r\ntitle: b\r\n---\r\nhi\r\n` veriyor. İki yeni test eski kodda düşüyor, yeni kodda geçiyor.
- Geçici testle: `docs/` ve `templates/` altındaki 281 `.md` CRLF'e çevrildi; alan değiştirme, silme, ekleme ve panel satırı sonrası çıktı, LF sonucunun CRLF hali ile birebir aynı.
- Kenar durumlar temiz: yorum ve boş satırlar, `|` ve `>-` blokları, çok satırlı tırnaklı değer, boş gövde, sonda satır sonu olmaması, boş ya da hiç olmayan frontmatter, değerin içinde `\r\n`.
- Typecheck temiz. Tam koşu 743/746. Düşen üçü eski kodda da düşüyor: `port` (`listen EPERM`, sandbox), `cards-api` (dosya izleme), `card-work` CLI (`dist` yoktu; build sonrası geçti).
- Panelde tarayıcıyla denenmedi. Web build'i de denenemedi: sandbox `node_modules`'a yazdırmıyor.
- Kapsam dışı, eskiden beri: boş frontmatter'dan alan silmek (`withFields("hi\n", {x: undefined})`) hata fırlatıyor. LF'te de aynı; arayüzden ulaşan bir yol aranmadı, job açılmadı.

- panel: todo → doing · work.start · 2026-12-24 02:28
- panel: review → done · work.merge · 2026-12-24 02:33
