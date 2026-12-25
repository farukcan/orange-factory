---
title: Görsel editörde CRLF dosyanın satır sonlarını koru
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]] testinde bulundu. [[SPEC-005]] kural 2 ve 3: düzenlemede satır sonu değişimi yok.

**Tekrar:** satır sonları CRLF olan `# T`, `satır`, `* a` gövdesini görsel editörde aç, her bloğa bir harf ekle.

- **Olan:** düzenlenen bloklar ve aralarındaki boş satırlar LF olur, dokunulmayanlar CRLF kalır; dosyada satır sonları karışır. Kod bloğunda ikisi aynı blokta karışıyor.
- **Olması gereken:** CRLF dosya CRLF kalır.

İçerik kaybı yok; öncelik düşük.

**Doğrulama:** `test/visual-editor.test.ts`: `crlf` örneği düzenlenince çıktıda yalnız `\r\n` var.

## Sonuç

`markdown-syntax.ts`: bütün satır sonları CRLF olan gövde editöre LF olarak veriliyor, `joinedBody` çıkışta CRLF'e geri çeviriyor. Dokunulmayan gövde yine bayt bayt aynı.

- Yeni testler: `crlf` örneği ve kod bloklu bir CRLF gövde, her blok düzenlenince yalnız `\r\n` içeriyor. Eski kodda ikisi de düşüyor.
- Typecheck ve build temiz, editör testleri 460/460. Tam koşuda 694/697: `card-work` `dist` olmadığı için düştü, build sonrası geçti; `port` (`listen EPERM`) ve `cards-api` (dosya izleme) eski kodda da düşüyor.
- Tarayıcıda denenmedi.

**Bilinen sınır:** satır sonları zaten karışık olan gövde çevrilmez; orada düzenlenen blok eskisi gibi LF olur. Karar yalnız gövdeye bakar: frontmatter'ı CRLF, gövdesi boş ya da tek satır (sonunda satır sonu yok) olan dosyada eklenen satırlar LF olur.

**QA (2026-12-23):** kabul koşulu sağlanıyor.

- İki CRLF testi eski kodda düşüyor, yeni kodda geçiyor. Typecheck temiz.
- Geçici testle: bütün örnekler ve `docs/` kartları CRLF'e çevrildi. Dokunulmayınca bayt bayt aynı, her blok düzenlenince yalnız `\r\n` (448/448).
- Tam koşu 695/697; düşen ikisi `port` (`EPERM`) ve `cards-api` (`EMFILE`), ikisi de sandbox kaynaklı.
- Bilinen sınırın boş gövde kısmı yeniden üretildi: [[JOB-091]]. Ayrıca kart alanı değişince frontmatter LF oluyor: [[JOB-090]].
- Tarayıcıda yine denenmedi: sandbox port açtırmıyor.

- panel: todo → doing · work.start · 2026-12-23 23:33
- panel: doing → review · work.review · 2026-12-23 23:35
- panel: review → done · work.merge · 2026-12-24 01:12
