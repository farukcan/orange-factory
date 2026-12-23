---
title: Yeni kart dialog'unu şemaya özgü forma çevir
status: doing
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[JOB-068]] ve [[JOB-070]]'ten sonra. Kurallar [[MD-025]].

## Yapılacaklar

1. `CardForm.tsx`'in gövde bölümünü (Kaynak / Önizleme anahtarı + editör) ortak bileşene ayır; kart detayı aynı çalışsın.
2. `NewCardDialog.tsx`: başlık, zorunlu alanlar, isteğe bağlı alanlar, gövde. Alanlar `FieldInput` ile; ilişki alanı kart seçici (`choicesFor` bugün `CardDetail.tsx`'te). Gövde Kaynak modunda açılır.
3. Zorunlu alanlar yazıyla işaretli; eksikse hata alanın altında, odak ilk hatalı alanda.
4. Dolu form Esc, İptal ya da arka plan tıklamasıyla sormadan kapanmasın (`ModalFrame.tsx` bugün hemen kapatıyor; diğer dialog'lar etkilenmesin).
5. Geniş dialog; dar ekranda tam ekran, düğmeler hep görünür.
6. `docs/spec.md`'nin ilgili bölümünü güncelle.

**Doğrulama:** alan seçimi (rollü / rolsüz sınıf) ve eksik alan kontrolü için saf fonksiyon testi; [[STORY-007]] ölçütleri tarayıcıda. Monaco menülerinin `<dialog>` içinde kırpılmadığına özellikle bakılır (denenmedi).

- panel: todo → doing · work.start · 2026-12-23 18:18
