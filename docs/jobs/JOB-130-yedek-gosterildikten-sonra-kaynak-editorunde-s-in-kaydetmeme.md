---
title: Yedek gösterildikten sonra kaynak editöründe ⌘S'in kaydetmemesini düzelt
status: done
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

- panel: todo → doing · work.start · 2026-12-26 23:09
- panel: started by an agent (session 54a8e028-07cb-40d0-9868-2c25a40ccd7c) · 2026-12-26 23:09

## Sonuç

`CodeEditor.tsx`: ⌘S artık `editor.addAction` ile bağlanıyor, temizlikte `dispose` ediliyor. Branch `of/JOB-130`.

Headless Chromium'da doğrulandı:
- Eski kod: yedek önizlemesi açıkken ve kapandıktan sonra ⌘S 0 `PUT` (bug tekrarlandı).
- Yeni kod: her ikisinde tam 1 `PUT` (3 tur). Odak salt okunur önizlemedeyken 0 (beklenen).

Typecheck ve build geçti. Testler 1165/1166; tek hata sandbox'taki file watcher testi (`EMFILE`). Otomatik regresyon testi eklenmedi: Monaco tarayıcı ister.

## QA

Commit `3fd25c0` incelendi; headless tarayıcıda (atılacak proje, kayıt istekleri sayıldı) denendi.

- Yedek önizlemesi açıkken ve kapandıktan sonra ⌘S üstteki editörü tek kez kaydeder: **tamam**.
- Eski kodla aynı adımlar: önizleme açıkken ve kapandıktan sonra 0 kayıt (bug tekrarlandı).
- Kenar durumlar tamam: başka yedeğe geçme, önizlemeyi tekrar açma, odak önizlemedeyken (0 kayıt, tarayıcı penceresi de engellenir),
  temiz dosya (0), find widget, odak editör dışında, Ctrl+S, dosya değiştirme, başarısız istek sonrası tekrar, çift ⌘S (tek kayıt).
- Kart sayfası editörü kendi kartını kaydeder; "New card" dialog'unda ⌘S yalnız yeni kartı yaratır; dialog kapanınca sayfa editörü yine kaydeder.
- Not (hata sayılmadı): Monaco komut paletinde (F1) artık "Save ⌘S" satırı görünüyor ve kaydediyor. Etiket, paletin kalanı gibi İngilizce.
- Eklendi, **commit edilmedi**: `test/editor-keys.test.ts` (`web/src` içinde `.addCommand(` yasak; eski kodda düşüyor, yenide geçiyor).
  Merge'den önce commit edilmeli.
- Typecheck ve build geçti. Testler 1166/1167; tek hata sandbox'taki file watcher testi (`EMFILE`). `card-work` testi tam koşuların
  birinde bir kez düştü, tek başına iki kez ve ikinci tam koşuda geçti.

QA: geçti

- panel: review → done · work.merge · 2026-12-26 23:29
