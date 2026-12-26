---
title: Görsel editöre yapıştırma ve sürüklemeyle görsel ekle
status: done
created: 2026-12-26
story: STORY-016
---

Kurallar: [[MD-036]]. [[JOB-135]] bitince başla.

## Yapılacaklar

1. **Önce tarayıcıda dene**, toplantıda yalnız koddan okundu: Finder'dan kopyalanan dosyayı yapıştırma, tarayıcıdaki "Görseli kopyala", editör içindeki görseli sürükleme (kopya oluşmamalı), tablo hücresine bırakma.
2. `web/src/files/visual/builder.ts`: yüklemeyi kapatan `uploader`'ın yerine, dosyayı base64 okuyup `src` ve `alt` ile `image-block` kuran kendi yükleyicimiz. Crepe'in `onUpload`'u alt yazmadığı için yetmez.
3. HTML'li pano: Milkdown HTML varken dosyayı almıyor (`enableHtmlFileUploader: false`). Kural [[MD-036]]'da; `isOnlyNames` (`web/src/session/picked-files.ts`) yeniden kullanılabilir.
4. Tür ve 10 MB denetimi tek fonksiyonda olsun, [[JOB-137]] de onu kullanacak. Hata görünür ve ekran okuyucuya duyurulur.
5. `data:` izni, yalnız dört türe ve yalnız görsele: `imageSrc` (`web/src/files/preview/links.ts`) ve `MarkdownPreview.tsx`'teki URL süzgeci.
6. `useFileEditor.ts`: kayıttan sonra `saved` server'ın `text`'i olur; `text` de, bu arada değişmediyse. `docKey` artmaz.
7. Editörün dışına bırakılan dosya sekmeyi değiştirip taslağı silmesin; mesaj eklerindeki koruma (`useAttachments.tsx`) örnek.
8. TR / EN metinler, `docs/spec.md`. [[FEAT-012]]'nin kapsamı güncel mi bak.

Metin önerileri: "{ad} eklenmedi: 10 MB'tan büyük.", "{ad} eklenmedi: yalnız PNG, JPEG, WebP, GIF.", "Görsel eklendi. Kaydedince dosyaya yazılır."

## Kabul ölçütleri

[[STORY-016]]'nın "Dosya seç" dışındaki ölçütleri. Ayrıca:

- [x] Kayıt sürerken yazılan metin kaybolmaz.
- [x] Görsel eklenip kaydedilmeden Önizleme'ye geçilince görsel görünür.
- [x] Görsel ekle, kaydet, yazmaya devam et, geri al, yeniden kaydet: dosyada `data:image` yok, `assets/`'te tek dosya var.
- [x] Değişmeyen blokların kaynağı bayt bayt aynı kalır.
- [x] 10 MB görselle yazma, kaydetme ve Kaynak'a geçme denenmiş, süreler karta yazılmıştır.

**Doğrulama:** headless tarayıcıda üç yüzeyde, açık ve koyu temada; kayıt akışı için test.

- panel: todo → doing · work.start · 2026-12-27 01:02
- panel: started by an agent (session 9b1b0773-cc23-4157-bef5-27565902c4c6) · 2026-12-27 01:02

## Sonuç

- Yeni: `web/src/files/visual/images.ts` (`readImage`: [[JOB-137]] bunu ve `withImages`'ı kullanacak), `shared/images.ts`,
  `test/editor-images.test.ts`. Karar: [[AD-030]].
- 10 MB süreleri (10,3 MB PNG, sınır 10 MiB): yapıştırma 128 ms, 10 karakter yazma 575 ms, kaydetme 1,9 sn,
  Kaynak'a geçme kaydedilmeden 2,0 sn, kayıttan sonra 0,5 sn.
- Doğrulama: typecheck temiz; 1186 testten 1'i başarısız (`cards-api` dosya izleme, sandbox `EMFILE`). Tarayıcıda üç
  yüzey, açık ve koyu tema, BrowserOS neo ile.
- **Elle denenmeli:** yapıştırma ve dışarıdan bırakma sayfa içinde üretilen olaylarla denendi (sandbox headless
  Chromium açtırmadı, gerçek pano kullanılmadı). Finder'dan kopyala / sürükle ve tarayıcıdaki "Görseli kopyala"
  gerçek panoyla denenmedi. Editör içi sürükleme gerçek mouse ile denendi: taşıyor, kopya yok.
- Review sonrası eklenen iki düzeltme (blok sınırına bırakma, viewer'da adsız görselin adı) yalnız testle doğrulandı.
- Bilinen sınırlar: kod bloğunun içine bırakılan görsel eklenmez, uyarı da çıkmaz (tarayıcıda görüldü);
  kaydedilmemiş görselin viewer'daki "yeni sekmede aç" linki tarayıcıda çalışmayabilir.
- [[FEAT-012]] kapsamı güncel. Commit yok; değişiklikler `of/JOB-136` worktree'sinde.

## QA

**QA: geçti** (2026-12-27). Beş kabul ölçütü ve [[STORY-016]]'nın "Dosya seç" dışındaki ölçütleri `.md` için sağlanıyor; tek istisna dipnot içi (aşağıda).

- Typecheck temiz. 1187 testten 1'i başarısız (`cards-api` dosya izleme, sandbox `EMFILE`).
- Her imleç, bırakma, seçim ve hücre konumu + 15 zorlu dosya adı: görsel kayıtta dosyaya çıkıyor, hata yok. Tek istisna dipnot tanımı.
- Tarayıcıda (BrowserOS neo, Dosyalar'daki `.md`): yapıştır → kaydet → yaz → geri al → kaydet; dosyada `data:image` yok, `assets/`'te tek dosya. Önizleme görseli gösteriyor. SVG ve 10 MB üstü PNG reddedildi, açık ve koyu temada okunuyor.
- `test/editor-images.test.ts`'e her bırakma konumunu gezen test eklendi.

Kapsam dışı sorun: `.markdown` dosyasında ve dipnotta görsel base64 kalıyor, büyükse panel dosyayı açamıyor → [[JOB-143]].

Denenmeyen:
- Gerçek pano ve Finder (kopyala / sürükle, "Görseli kopyala"): yalnız sayfa içinde üretilen olaylarla denendi. **Merge'den önce elle bir kez denenmeli.**
- Kart gövdesi ve yeni kart formu tarayıcıda yeniden denenmedi (geliştirici denemiş; aynı bileşen).
- 10 MB süreleri yeniden ölçülmedi.

Küçük not: hata metni "10 MB" yerine "10.0 MB" yazıyor (`bytes()`), TR'de de öyle.

- panel: review → done · work.merge · 2026-12-27 01:28
