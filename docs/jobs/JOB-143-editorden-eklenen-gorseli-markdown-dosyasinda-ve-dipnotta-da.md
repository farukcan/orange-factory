---
title: Editörden eklenen görseli .markdown dosyasında ve dipnotta da assets'e yaz
status: done
created: 2026-12-27
---

[[JOB-136]] QA'sında bulundu. Kurallar: [[MD-035]].

## Sorun

Editöre eklenen görsel iki yerde base64 kalıyor. Dosya 2 MB'ı geçince panel onu artık açamıyor ("çok büyük"); yaklaşık 1,5 MB'lık tek görsel yeter.

1. `x.markdown`: Editör modu açılıyor (`isMarkdown`), server ise yalnız `.md` dönüştürüyor (`server/files/images.ts`, `extractImages`).
2. `.md` içinde dipnot tanımı (`[^1]: …`): server CommonMark ayrıştırıyor, dipnottaki görseli görmüyor ([[JOB-135]]'te bilinen sınır; yapıştırmayla artık kolay ulaşılıyor).

**Adımlar:** dosyayı Editör'de aç → 3 MB PNG yapıştır (2. durumda imleç dipnot metninde) → Kaydet → dosyayı yeniden aç.

**Olan:** kayıt 200 döner, dosyada `data:image` kalır, dosya "çok büyük" görünür (`PUT /api/files/file` ile iki durum da yeniden üretildi).
**Olmalı:** görsel `assets/`'e yazılır, metinde göreli yol olur.

## Doğrulama

İki durum için `test/images.test.ts`'e test.

- panel: todo → doing · work.start · 2026-12-27 01:31
- panel: started by an agent (session 9b1b0773-cc23-4157-bef5-27565902c4c6) · 2026-12-27 01:31

## Sonuç

- `server/files/images.ts`: `.markdown` de dönüşür (`isMarkdown` artık `shared/markdown.ts`'te), dipnot metnindeki görsel de çıkar ([[AD-031]]).
- Test: `test/images.test.ts` (iki uzantı, iki dipnot biçimi). `docs/spec.md` güncellendi.
- Doğrulama: typecheck ve build temiz. 1199 testten 2'si sandbox'ta başarısız (`cards-api` dosya izleme, `card-work` worktree CLI). Tarayıcıda yapıştırma denenmedi.
- Commit yok; değişiklikler `of/JOB-143` worktree'sinde.

## QA

QA: geçti

- **`.markdown`:** tarayıcıda Editör'e 2,7 MB PNG yapıştırıldı → Kaydet → dosya 54 B, görsel `assets/`'te; yeniden açınca görsel görünüyor.
- **`.md` dipnotu:** aynı yapıştırma dipnot metnine → dosyada göreli yol, görsel `assets/`'te; Önizleme görseli gösteriyor.
- **Uç durumlar (geçici test):** CRLF, alıntı ve liste içinde dipnot, atıfsız dipnot, dipnot içinde `[x]: data:…`, sekme girintisi, emoji/Türkçe karakter, `.MARKDOWN` → çıkıyor; dipnot içinde kod ve `.mdx`/`.txt` → bayt bayt kalıyor.
- **Test eklendi:** `test/images.test.ts`, dipnot içindeki kod değişmez. Dosyanın 6 testi geçiyor; typecheck ve build temiz.
- **Tam test:** 1198/1199; kalan `cards-api` dosya izleme testi (`EMFILE`, sandbox). Commit edilmemiş değişiklik üzerinde bakıldı.
- **Not:** `[^1]: data:image/…` (görsel sözdizimi olmadan, çıplak adres) artık çıkarılmıyor; GFM'de o dipnot metnidir, görsel değil.
- Bakılmadı: tarayıcıda yeni kart formundan yapıştırma (aynı server fonksiyonu), `npm pack` ile temiz kurulum.
- Kapsam dışı: [[JOB-144]] (dipnota görsel ekleyince `<br />`).

- panel: review → done · work.merge · 2026-12-27 01:51
