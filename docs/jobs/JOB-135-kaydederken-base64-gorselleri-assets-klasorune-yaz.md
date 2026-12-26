---
title: Kaydederken base64 görselleri assets klasörüne yaz
status: done
created: 2026-12-26
story: STORY-016
---

Kurallar: [[MD-035]]. Fikir: [[IDEA-017]].

## Yapılacaklar

1. Base64 görselleri bulan ve dosyaya yazan tek server fonksiyonu. Gövdeyi `splitMarkdown` ile ayır, `mdast-util-from-markdown` ile `image` ve `definition` düğümlerini bul.
   - `position` bütün düğümü verir, adresi değil: adresi düğümün içinde `lastIndexOf(url)` ile bul, bulunamazsa düğüme dokunma. Değişimi sondan başa yap.
   - Metinde `data:image` yoksa ayrıştırma.
2. `.md` için `PUT /api/files/file` ve `createLocked` (`server/cards/write.ts`) bunu çağırsın. `saveFile`'ı `restoreFile` ve `server/cards/rewrite.ts` de kullanıyor: onlar dönüştürmesin.
3. Sıra: sürüm kontrolü → görseller (var olan dosyaya yazmadan) → yedek → markdown. Aynı adlı dosya varsa içerik aynıdır, başarı say.
4. `SaveFileResult`'a yazılan `text`'i ekle; `version` bu metnin sürümü olsun.
5. `assets/` yolu da bugünkü yol korumasından (`server/files/paths.ts`) geçsin; symlink proje dışına yazdırmasın.
6. `mdast-util-from-markdown`'ı `dependencies`'e taşı. `docs/spec.md`'yi güncelle.

## Kabul ölçütleri

- [x] Kayıtta ve kart oluşturmada geçerli PNG, JPEG, WebP, GIF dosyaya çıkar, metinde `assets/<hash>.<uzantı>` olur.
- [x] Frontmatter, kod bloğu, satır içi kod, HTML `<img>`, SVG, bozuk veri ve 10 MB'tan büyük görsel bayt bayt aynı kalır.
- [x] Uzantı ilk baytlardan gelir; tür yalan söylüyorsa veri olduğu gibi kalır.
- [x] Aynı görsel iki kez kaydedilince tek dosya vardır.
- [x] Sürüm çakışmasında ne görsel ne markdown yazılır. Görsel yazılamazsa hata döner, markdown değişmez.
- [x] Yedekten dönme ve kanban'da taşıma metni dönüştürmez.
- [x] `assets/` olan sınıf klasöründe `validate docs` temizdir.
- [x] `npm pack` ile kurulan paket yalnız `dependencies` ile açılır.

**Doğrulama:** her ölçüt için test; `npm pack` denemesi elle.

## Sonuç

- `server/files/images.ts` (yeni); `saveEdited` (panel kaydı) ve `createLocked` çağırıyor. Test: `test/images.test.ts`.
- Kanban taşıması yeni `PUT /api/files/field` yolunda ([[AD-029]]).
- Doğrulama: typecheck temiz. 1170 testten 2'si sandbox'ta başarısız, değişiklikten önce de başarısızdı. `npm pack` + `npm install --omit=dev` paketi açıldı. 9,9 MB görsel 3,4 sn'de çıkarıldı.
- Commit yok; değişiklikler `of/JOB-135` worktree'sinde.
- Bilinen sınırlar: GFM footnote içindeki görsel base64 kalır. Editör dönen `text`'i henüz almıyor ([[JOB-136]] madde 6). Görseller yazılırken dosyayı başkası değiştirirse kayıt onun üstüne yazar (yedekte kalır).

- panel: todo → doing · work.start · 2026-12-26 23:09
- panel: started by an agent (session 54a8e028-07cb-40d0-9868-2c25a40ccd7c) · 2026-12-26 23:09

## QA

**QA: geçti** (2026-12-26). Sekiz kabul ölçütünün sekizi sağlanıyor.

- Typecheck temiz. 1171 testten 1'i başarısız (`cards-api` dosya izleme, sandbox `EMFILE`), 10 koşuda 10'unda aynı.
- `npm pack` + `npm install --omit=dev`: paket açıldı, kayıt ve yeni kart görseli dosyaya yazdı, `validate docs` temiz.
- Ayrıca denendi: tam 10 MB, BOM, CRLF + alıntı içinde tanım, tab'lı liste, NUL ve emoji, kapanmamış kod bloğu, sarkan `assets` symlink'i.
- `test/images.test.ts`: büyük veri testi tam suite'te 5 sn'yi aşıp arada düşüyordu (12 koşuda 2), süresi 30 sn yapıldı. "Görsel yazılamazsa kart oluşmaz" testi eklendi.

Ölçütleri bozmayan ama bilinmesi gerekenler:

1. **Kayıt sürerken diske yapılan yazma ezilir** (yeniden üretildi). Adımlar: `a.md`'yi 9 MB görselle kaydet; kayıt sürerken (yaklaşık 4 sn) başka süreçle dosyaya yaz. Olan: kayıt 200 döner, dışarıdan yazılan metin gider. Olmalı: 409, markdown değişmez. Pencere eskiden çok kısaydı, görselle saniyelere çıktı. Öneri: `guardedSave`'de `prepare`'den sonra sürümü yeniden kontrol et. Merge'den önce düzeltmeye değer.
2. **Büyük görselde panel donar:** ayrıştırma event loop'u tutuyor. 9 MB'lık bir görsel yaklaşık 4 sn, beş tanesi tek kayıtta 20 sn; bu sürede hiçbir istek yanıtlanmaz. Küçük ekran görüntülerinde kısa. Olası çözüm: ayrıştırmadan önce uzun base64 verisini yer tutucuyla değiştirmek.
3. Aynı `data:` adresi başlıkta da yazılıysa (`![a](data:X "data:X")`) adres yerine başlık değişir, görsel base64 kalır. Uç durum.
4. Aynı sürümden aynı milisaniyede iki kayıt: biri 200, öteki 500 (yedek adı çakışıyor). Bu değişiklikten önceki koda ait.

- panel: review → done · work.merge · 2026-12-27 01:01
