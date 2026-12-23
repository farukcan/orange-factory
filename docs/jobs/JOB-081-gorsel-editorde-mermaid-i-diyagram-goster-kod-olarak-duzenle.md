---
title: Görsel editörde mermaid'i diyagram göster, kod olarak düzenlet
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]]'den sonra. Kurallar [[SPEC-005]] "Referans ve mermaid".

## Yapılacaklar

1. Mermaid kod bloğu varsayılan olarak diyagram görünür, kod gizlidir. Crepe'in kod bloğu ayarları: `renderPreview` ve `previewOnlyByDefault` (7.26.1 kaynağında var, denenmedi). Diğer dillerde kod hep görünür.
2. "Düzenle" kodu açar, "Gizle" diyagrama döner; klavyeyle de çalışır. Kod değişince diyagram yenilenir.
3. Çizim önizlemeyle ortak: `MermaidBlock.tsx`'teki yükleme ve tema ayarı kullanılır, kopyalanmaz. Tema değişince yeniden çizilir.
4. Hatalı mermaid'de hata mesajı ve kod birlikte görünür.
5. `/` menüsünden eklenen boş mermaid bloğu kod olarak açılır.

**Doğrulama:** diyagrama bakmak dosyayı değiştirmiyor (0 bayt); düzenleyip kaydedince yalnız o blok değişiyor; hatalı kod, açık ve koyu tema tarayıcıda. mermaid yalnız diyagram varsa yükleniyor.

## Sonuç

Beş madde de yapıldı. Çizim `web/src/files/preview/mermaid-draw.ts`'e taşındı, önizleme ve editör aynısını kullanıyor; editör tarafı `web/src/files/visual/mermaid-view.ts`. Davranış seçimleri [[AD-007]].

- **Tarayıcıda** (Chromium, tek dosyalık sayfa, `file://`): bakmak, tıklamak, aç / gizle ve tema değişimi 0 bayt fark, "değişti" haberi yok; düzenleyince yalnız o blok değişiyor; hata ve kod birlikte, düzeltirken kod kapanmıyor; `/` menüsü ve ` ```mermaid ` ile eklenen boş blok kod olarak açılıyor; klavyeyle aç, yaz, gizle; açık ve koyu tema.
- **Build:** mermaid editör chunk'ında değil, yalnız çizimde `import()` ediliyor. Giriş bundle'ı 730,7 KB, aynı.
- Typecheck ve build temiz, testler 650/652. Kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`): merge'den önce sandbox dışında `npm test`.

**Bilinen sınır:** diyagram açılan blokta "Düzenle"ye basmadan dil değiştirilir, kod silinir ve dil yeniden mermaid yapılırsa ilk harfte kod gizlenir; "Düzenle" açar.

**Denenmedi:** çalışan panel (editör henüz bir sayfada değil, [[JOB-079]]), Safari ve Firefox, ekran okuyucu. DOM davranışının otomatik testi yok (projede jsdom yok).

**Merge:** [[JOB-080]] ile `builder.ts`, `VisualEditor.tsx` ve `test/visual-editor.test.ts`'te aynı satırlara dokunuluyor; ikisinin seçenekleri de kalmalı.

**QA (2026-12-23): geçti, yeni hata yok.** Typecheck temiz, testler yine 650/652 (aynı iki sandbox hatası). Chromium'da tek dosyalık sayfayla yeniden denendi:
- Yukarıdaki davranışların hepsi (geri alma dahil) doğrulandı; geri alınca dosya yine 0 bayt fark, "değişti" kalkıyor.
- Ek kenarlar: liste içindeki, `~~~` ile yazılan ve dil sonrası bilgisi olan mermaid diyagram açılıyor; ` ```Mermaid ` (büyük harf) önizlemedeki gibi kod kalıyor.
- 30 diyagramlı belge: yalnız ekrana yakın olanlar çiziliyor; uzaklaşıp dönünce açılmış kod açık kalıyor, tema hepsinde yenileniyor.
- Etiketteki `onerror` ve `javascript:` linki çalışmıyor.
- mermaid ayrı chunk, giriş onu statik import etmiyor.

**QA, main ([[JOB-078]]) branch'e alındıktan sonra (2026-12-23, `2a60542`): geçti.** Conflict çözümünde iki işin seçenekleri de duruyor. Typecheck temiz, testler 654/656 (aynı iki sandbox hatası).
- Chromium'da tek dosyalık sayfayla: beş madde ve 0 bayt yeniden doğrulandı.
- İki iş birlikte: yeni `/` menüsünden klavyeyle kod bloğu → dil listesinden mermaid → kod açık kalıyor, yazınca çiziliyor; Alt+F10 ile metin biçimlendirmek diyagramı ve kaynağını değiştirmiyor.
- **Küçük sınır:** panelin dili değişince açılmış mermaid kodu diyagrama döner (bloklar yeniden çiziliyor). İçerik kaybı yok, "Düzenle" açar; iş açılmadı.

- panel: todo → doing · work.start · 2026-12-23 19:41
- panel: review → doing · work.send_back · 2026-12-23 21:00
- panel: doing → review · work.review · 2026-12-23 21:01
- panel: review → done · work.merge · 2026-12-23 21:05
