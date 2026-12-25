---
title: Görsel modalına zoom, kaydırma ve gezinme ekle
status: done
created: 2026-12-24
plan: PLAN-017
story: STORY-012
---

Kurallar: [[MD-029]]. Kaynak kod: `/Users/farukcan/Projects/RemotionLab/admin/web/src/lightbox/`.

## Yapılacaklar

1. `zoom.ts`, `useZoom.ts`, `usePan.ts` ve `ZoomStage.tsx`'i taşı (yaklaşık 225 satır, React dışında bağımlılık yok); `ZoomImage`'ın `ModalFrame`'i içinde kullan. Provider'ı alma.
2. Modal bir görsel grubu ve başlangıç sırası alsın: ← →, sayaç.
3. Yeni sekme açan yerleri bağla: `ImageStrip` (`web/src/session/timeline/parts.tsx`), görsel (`web/src/files/FileBody.tsx`), `MediaGallery` (`web/src/files/preview/MediaView.tsx`). Dosya çubuğundaki "Aç" yeni sekmede kalır.
4. Klavye: `+` `−` `0` `1`; yakınlaşmışken oklar kaydırır, sığdırılmışken gezer. RemotionLab'da klavyeyle kaydırma yok, eklenir.
5. Metinleri TR / EN sözlüğe al (kaynakta sabit Türkçe). Stil: `.lightbox` sınıfı bizde `preview.css`'te var, çakışmasın; koyu temada renkleri kontrol et.
6. `docs/spec.md`.

**Doğrulama:** `zoom.ts`'e test; [[STORY-012]] ölçütleri headless tarayıcıda, ekran görüntüsüyle, açık ve koyu temada. Bir dialog'un içindeki görsel de denenir.

## Sonuç

Görüntüleyici `web/src/lightbox/`'ta; dört yüzey de `ZoomButton` ile açıyor. TR / EN metin ve spec §3.4 güncel. Karar: [[AD-016]].

- Tarayıcı (headless Chromium, geçici proje, açık ve koyu tema): [[STORY-012]] ölçütleri geçti; yeni kart dialog'unun içindeki görsel de üstte açıldı, Esc yalnız onu kapattı.
- Yol üstünde düzeltildi: karar formundaki galeri, önizleme açılmadan stilsiz ve tam boy görünüyordu (`preview.css` yüklenmiyordu).
- Galeride görselin adı artık link değil, "Yeni sekmede aç" modalda; video ve sesin adı link kaldı.
- Yalnız `viewBox`'ı olan SVG, tarayıcının verdiği boyutta (ör. 300x150) açılır.
- Test: typecheck ve build temiz; 806/807 geçti. Kalan `cards-api.test.ts` "file events", sandbox'ın EMFILE sınırı; değişiklikten önceki kodda da kalıyor.
- Denenmedi: gerçek trackpad (pinch), ekran okuyucu, Safari ve Firefox.

- panel: todo → doing · work.start · 2026-12-24 20:25

## QA

QA: geçti

[[STORY-012]]'nin yedi ölçütü de sağlanıyor. Headless Chromium, geçici proje, İngilizce arayüz.

- **Yüzeyler:** oturum şeridi, Dosyalar, markdown önizleme ve karar galerisi aynı modalı açıyor, yeni sekme açılmıyor.
- **Dialog içi:** yeni kart dialog'undaki görsel üstte açılıyor; Esc ve arka plan yalnız görüntüleyiciyi kapatıyor, odak görsele dönüyor.
- **Kenar durumlar:** 4000x2400, 300x6000, 24x24, `viewBox`'lı SVG, bozuk dosya, tek görselli galeri, videolu galeri (sayaç yalnız görselleri sayıyor), %2000 sınırı, 700x500 pencere, sürüklerken arka planda bırakma.
- **Testler:** typecheck ve build temiz; 806/807. Kalan `cards-api.test.ts` "file events", sandbox'ın EMFILE sınırı; bu işin dokunmadığı sunucu kodunda.

**Küçük kusur (ölçüt dışı, birleştirmeyi engellemez):** sürükleme sürerken yapılan zoom ya da kaydırma geri alınıyor.

1. Büyük bir görseli aç, `1`'e bas (4000 px).
2. Sol tuşla sürüklemeye başla, bırakmadan tekerleği çevir (7288 px olur) ya da `+`, `0`, ok tuşuna bas.
3. Fareyi biraz daha oynat.

- Olan: görsel sürüklemenin başındaki boyuta ve yere atlıyor (yine 4000 px).
- Olması gereken: sürükleme o anki görünümden sürmeli.
- Neden: `web/src/lightbox/usePan.ts` her harekette `onPointerDown`'da saklanan `view`'dan hesaplıyor.

Denenmedi: gerçek trackpad (pinch, ctrl + tekerlekle taklit edildi), dokunmatik, ekran okuyucu, Safari, Firefox.

- panel: review → done · work.merge · 2026-12-24 21:25
