---
title: Görsel editörde CRLF dosyanın satır sonlarını koru
status: todo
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
