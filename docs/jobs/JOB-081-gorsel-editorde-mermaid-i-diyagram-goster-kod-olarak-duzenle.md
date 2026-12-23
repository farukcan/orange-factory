---
title: Görsel editörde mermaid'i diyagram göster, kod olarak düzenlet
status: todo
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
