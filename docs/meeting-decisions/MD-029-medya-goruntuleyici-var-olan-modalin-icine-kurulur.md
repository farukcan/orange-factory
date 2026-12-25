---
title: Medya görüntüleyici var olan modalın içine kurulur
status: active
created: 2026-12-24
meeting: MTG-007
---

**Karar:** RemotionLab'ın görüntüleyicisi olduğu gibi taşınmaz. Zoom ve kaydırma kodu (`admin/web/src/lightbox/`: `zoom.ts`, `useZoom.ts`, `usePan.ts`, `ZoomStage.tsx`) alınır, bizim `ZoomImage`'ın `ModalFrame`'i içine konur.

- **Alınmaz:** `LightboxProvider` ve `inert` / `z-index` katmanı. Bizde modallar native `<dialog>`; o katman, dialog içinden açılan görselde altta kalırdı.
- **Açıldığı yerler:** markdown önizleme (bugün de), oturumdaki görsel şeridi, Dosyalar'daki görsel, kart alanı galerisi (karar medyası).
- **← → yalnız aynı gruptaki görsellerde** gezer: bir şerit ya da bir galeri.
- **İlk sürümde yok:** mermaid büyütme, video için büyük görünüm (bugünkü gibi yerinde oynar), indirme.
- Yeni bağımlılık yok; metinler TR / EN sözlükten.

**Gerekçe:** İstek, görsellerin yeni sekmede açılması. Modal zaten var; eksik olan zoom ve diğer yüzeylere bağlanması.

**İtirazlar:** designer mermaid'i ilk sürümde istedi, çünkü zoom'a en çok diyagramın ihtiyacı var (3-1). Diğerleri SVG'nin ayrı ölçüm ve id işi istediğini söyledi; görseller bitince ayrı iş olarak bakılır.

**Etkilediği işler:** [[JOB-099]], [[STORY-012]].
