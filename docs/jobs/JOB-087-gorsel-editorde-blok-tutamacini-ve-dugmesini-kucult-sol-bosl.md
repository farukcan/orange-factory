---
title: Görsel editörde blok tutamacını ve + düğmesini küçült, sol boşluğu daralt
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

**Olan:** satırın solundaki tutamaç (`::`) ve `+` 32'şer px; ikisi 66px, 16px aralıkla solda 84px boşluk istiyor. Sağda boşluk 26px, metin sağa kaymış duruyor.

**Olması gereken:** düğmeler küçük, sol boşluk ona göre dar; asimetri belirgin azalır.

## Yapılacaklar

1. `web/src/styles/visual-editor.css`: `.milkdown-block-handle .operation-item` ve içindeki `svg` küçülür (öneri: düğme 20px, ikon 16px). Crepe'in varsayılanı `block-edit.css`'te: 32px ve 24px.
2. Aynı dosyada `.ProseMirror`'ın sol `padding`'i yeni genişliğe iner (öneri: 20 + 2 + 20 + 16px aralık = 58px) ve üstündeki yorum güncellenir. Aralık da daralacaksa ayarı `web/src/files/visual/builder.ts`'te aranır.

**Doğrulama:** Dosyalar, kart detayı ve yeni kart formunda, açık ve koyu temada:

- Düğmeler metnin üstüne binmiyor, soldan kırpılmıyor; paragraf, başlık, liste, tablo ve kod bloğunda ilk satırla hizalı.
- `+` menüyü açıyor, `::` bloğu sürüklüyor.
- 720px altında Crepe tutamacı gizliyor; orada boş kalan sol boşluğa da bak.

- panel: todo → doing · work.start · 2026-12-24 02:11

## Sonuç

- Düğme 32 → 20 px, ikon 24 → 16 px, sol boşluk 84 → 58 px (sağ 26 px). 720px altında tutamaç olmadığı için sol boşluk da 26 px.
- **Yolda çıktı:** küçülen düğme paragraf, liste ve alıntıda ilk satırın 4,5 px, tabloda 9,5 px üstünde kaldı. Tutamaca paragrafınki kadar (4 px) dikey `padding`, tablo ve kod bloğuna `builder.ts`'te 6 px kayma verildi.
- **Gerçek tarayıcıda ölçüldü** (gerçek `VisualEditor`, tek sayfalık deneme build'i): paragraf, başlık, liste, alıntı, tablo ve kod bloğunda sapma en çok 0,5 px. Kod bloğunda hiza, dil düğmesinin satırına göre. Düğmeler soldan kırpılmıyor, metinle ara 16 px.
- `+` menüyü açıyor (koyu tema), `::` başlığı en üste sürükledi (açık tema). 600 px genişlikte boşluklar 26 / 26.
- Typecheck temiz, testler 724/726. Kalan ikisi sandbox'tan (`listen EPERM`, dosya izleme).
- **Denenmedi:** panelin kendi içinde Dosyalar, kart detayı ve yeni kart formu (sandbox port açtırmıyor); üçü de aynı editörü kullanıyor. Kalıcı otomatik test yok, projede DOM test aracı yok.

## QA (2026-12-24): geçti, bir kusur bulundu ve düzeltildi

- **Kusur:** satıra sığmayan başlıkta düğmeler ilk satırda değil, başlığın ortasında duruyordu (5 satırlık H2'de 39 px, 6 satırlık H1'de yaklaşık 71 px aşağıda). Crepe'in varsayılanı, bu işten önce de vardı. `builder.ts`'teki `handleShift` başlığın satır yüksekliğine göre düzeltiyor; şimdi sapma 0,5 px'in altında.
- **Yukarıda "Denenmedi" yazan üç yer denendi:** panelin gerçek arayüzü, gerçek server'dan kaydedilmiş yanıtlarla tek sayfa olarak açıldı. Kart detayı (açık), Dosyalar (koyu), yeni kart formu (açık).
- Ölçülen bloklar: paragraf, başlık, liste, iç liste, görev, alıntı, tablo, tek satırlık tablo, kod, boş kod, mermaid, ayraç, görsel. Metinli bloklarda sapma en çok yaklaşık 0,5 px, soldan kırpılma ve metne binme yok.
- `+` menüyü açtı (yeni kart formu), `::` iki başlığı en üste taşıdı (kart detayı). 721 px'te sol boşluk 58 px, 720 px ve altında 26 px ve tutamaç gizli.
- Typecheck temiz, testler 724/726; kalan ikisi sandbox'tan (`EPERM`, `EMFILE`). Kalıcı otomatik test yok: projede DOM test aracı yok.
- **Denenmedi:** canlı server'a kaydetme, her yerin iki temada birden ölçümü, Safari ve Firefox.

**İnceleyen için:** değişiklik commit'lenmedi. 20 px düğme, WCAG 2.2'nin 24 px'lik en küçük hedef önerisinin altında; boyut kartın önerisi.

- panel: review → done · work.merge · 2026-12-24 02:22
