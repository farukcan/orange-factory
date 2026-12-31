---
title: Aynı anda gelen iki kayıtta yedek adı çakışınca 500 verme
status: done
created: 2026-12-31
qa: passed
---

[[JOB-135]] QA'sında (4. bulgu) ve [[JOB-190]] QA'sında görüldü. `main`'de de var.

## Sorun

Yedek adı milisaniyelik zaman damgası (`server/files/history.ts` `backupFile`, `COPYFILE_EXCL`).

**Adımlar:** aynı dosyaya, aynı `baseVersion` ile iki `PUT /api/files/file` isteğini aynı anda gönder (görselsiz metin; 20 denemenin 20'sinde oldu).

**Olan:** biri 200, öteki 500 (`EEXIST: file already exists, copyfile`). Dosyada kazananın metni var.
**Olmalı:** kaybeden 409 (`changed_on_disk`) alır.

## Yapılacak

Aynı path'e kayıtları sıraya sok (denetim → yedek → yazma); bu, `server/files/save.ts`'teki `shortcut:` notunun panel içi kısmını da kapatır.

## Doğrulama

`test/images.test.ts` ya da kayıt testine: eşzamanlı iki kayıt → biri 200, biri 409.

- panel: todo → doing · kanban · 2026-12-31 22:52

## Sonuç

İkinci sürüm denetimi → yedek → yazma artık dosya başına sıraya giriyor (commit `58482f8`, [[AD-056]]); kaybeden 409 alır.

- Test `test/images.test.ts`: düzeltmeden önce `200, 500` dönüyordu, sonra `200, 409`.
- `typecheck` temiz. `npm test`: 1592 geçti, 2 bilinen sandbox hatası (EMFILE watch, CLI).
- Post-change review: temiz.
- Kalan pencere: yedek alınırken panel dışı bir süreç yazarsa ezilir (o içerik yedeğe girebilir).

## QA: kaldı

### Geçen

- Kartın adımları (farklı metinli iki kayıt) → `200, 409`; dosyada kazananın metni. Eski `save.ts` ile test kırmızı.
- 20 tur × 50 eşzamanlı kayıt (`/file` ve `/field` karışık, yarısı symlink üzerinden) → her turda 1×200, 49×409.
- Boş + 900 KB eşzamanlı → `200, 409`. Yedeği alınamayan kayıt kuyruğu kilitlemiyor, sonraki kayıt 200.
- Aynı karta eşzamanlı iki `noteOnCard` → biri anlaşılır 409 (eskiden `EEXIST`).
- `typecheck` temiz. `npm test`: 1593 geçti, 2 bilinen sandbox hatası (CLI in a worktree, file events), 1 expected fail. Bu koşuda aşağıdaki yeni test de vardı ve `images.test.ts` tek başına koşulunca kırmızı; tam koşuda zamanlamaya bağlı olarak geçti.

### Problem: içeriği değiştirmeyen eşzamanlı kayıtta hâlâ 500

**Adımlar:** içeriği `old\n` olan dosyaya aynı `baseVersion` ile iki `PUT /api/files/file` isteğini aynı anda gönder: biri `old\n` (değişiklik yok), öteki `new\n`. İki isteğin de metni `old\n` ise de olur.

**Olan:** 20 turda 5-6 kez ikinci istek 500 (`EEXIST: file already exists, copyfile …/history/…`). Dört aynı içerikli istekte 400 yanıtın 175'i 500.

**Olmalı:** 500 yok; kartın başlığı ve sorunu yedek adı çakışmasının 500 vermemesi.

**Neden:** ilk kayıt içeriği değiştirmeyince sürüm aynı kalıyor, sıradaki de denetimi geçip aynı milisaniyede yedek alıyor. Sıra, yedek adını tek başına benzersiz yapmıyor (`save.ts`'teki "backup ids do not collide" yorumu bu durumda doğru değil). Olası yön: metin diskteki ile aynıysa yedek/yazma yapma, ya da `backupFile` çakışmada yeni ad alsın (bu [[JOB-200]]'ü de kapatır).

Panelin editöründe Kaydet değişiklik yokken kapalı; yol API'den (agent, iki sekme) tetiklenir.

**Test:** `test/images.test.ts` → "answers no 500 when one of two simultaneous saves leaves the content as it is" (3 koşunun 3'ünde kırmızı). Worktree'de **commit edilmedi**.

Kapsam dışı: eşzamanlı iki silmede 500 → [[JOB-200]].

- panel: review → doing · work.send_back · 2026-12-31 23:07

## QA sonrası düzeltme

`backupFile` alınmış adda artık hata vermiyor, sonraki boş milisaniyeye geçiyor (en çok 1000 deneme; commit `cc667ca`, [[AD-056]]). `save.ts`'teki yanlış yorum düzeltildi.

- QA'nın testi commit edildi: düzeltme olmadan kırmızı, düzeltmeyle 5 koşunun 5'inde yeşil.
- `typecheck` temiz. `npm test`: 1593 geçti, 2 bilinen sandbox hatası (CLI in a worktree, file events), 1 expected fail.
- Post-change review: temiz.
- [[JOB-200]] bununla kapanmıyor: kaybeden silme artık `EEXIST` değil, dosya gittiği için `ENOENT` alır (koddan okundu, denenmedi).

- panel: qa: failed → — · QA started · 2026-12-31 23:09

## QA: geçti

İki commit (`58482f8`, `cc667ca`) denetlendi.

- Kartın adımları → `200, 409`; dosyada kazananın metni.
- İçeriği aynı 50 eşzamanlı kayıt × 20 tur → 1000×200, 500 yok, her kayda ayrı yedek.
- Aynı dosya `a.md` / `A.md` yazımıyla eşzamanlı → 20 turda hep `200, 409`.
- Aynı `baseVersion` ile restore + kayıt → hep `200, 409`.
- Eklenen test (`test/images.test.ts`, "gives backups taken in the same millisecond their own ids"): saat sabit, çakışma her koşuda olur; `cc667ca` öncesi `history.ts` ile kırmızı, şimdi yeşil. **Commit edilmedi**, merge'den önce commit edilmeli.
- `typecheck` temiz. `npm test`: 1594 geçti, 2 bilinen sandbox hatası (CLI in a worktree, file events), 1 expected fail.
- Eşzamanlı silmede 500 bu branch'te sürüyor (20/20, `ENOENT`); [[JOB-200]] kapsamı. `of/JOB-200` ile deneme merge'ü çakışmasız.

- panel: review → done · work.merge · 2026-12-31 23:12
