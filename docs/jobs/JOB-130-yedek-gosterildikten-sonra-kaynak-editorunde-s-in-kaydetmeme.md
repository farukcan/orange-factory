---
title: Yedek gösterildikten sonra kaynak editöründe ⌘S'in kaydetmemesini düzelt
status: todo
created: 2026-12-26
---

[[JOB-128]] incelemesinde bulundu; JOB-128'den önce de vardı. Koddan ve Monaco kaynağından okundu, tarayıcıda denenmedi.

**Adımlar:** Dosyalar'da bir dosya (Kaynak) → "Yedekler" → "Göster" → üstteki editöre dön, yaz → ⌘S.

**Olan (beklenen):** kaydetmez, tarayıcı penceresi de açılmaz. Yedek önizlemesi kapansa da sürer, yeni bir Monaco açılana dek.

**Neden:** `web/src/files/CodeEditor.tsx` ⌘S'i `editor.addCommand` ile bağlıyor. Bu bağ sayfadaki bütün Monaco'larda geçerli, son eklenen
kazanıyor ve editör kapanınca silinmiyor. Yedek önizlemesinin (`HistoryList.tsx`) `onSave`'i boş. Monaco tuşu yuttuğu için
`useSaveKey` de devreye girmiyor.

**Yapılacak:** `editor.addAction` kullan (editöre özel, `dispose` edilebilir), temizlikte `dispose` et.

**Doğrulama:** yedek önizlemesi açıkken ve kapandıktan sonra ⌘S üstteki editörü tek kez kaydeder.
