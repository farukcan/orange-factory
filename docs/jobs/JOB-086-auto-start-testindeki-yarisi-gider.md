---
title: auto-start testindeki yarışı gider
status: done
created: 2026-12-23
---

`test/auto-start.test.ts` arada bir düşüyor. [[JOB-080]] QA'sında 14 tam koşunun 2'sinde fazladan 3 test düştü; adları birinde kaydedildi, üçü de bu dosyadan. Ürün hatası değil, test hatası.

**Ne oluyor:** ilk test `expected { agent: 'qa', … } to deeply equal { text: … }` ile düşüyor. Sonraki ikisi onun açık bıraktığı iş yüzünden "the worktree of JOB-001 is being opened, sent back…" hatası veriyor.

**Ne olmalı:** makinenin hızından bağımsız geçmeli.

**Neden:** sahte `claude` önce `agent` satırını, mesaj gelince `text` satırını yazıyor. Test 2. `agent` satırını bekliyor, sonra `text`'i beklemeden son satıra bakıyor (satır 83).

**Tekrar üretme:** sahte `claude`'da `createInterface`'ten önce 300 ms beklet (`Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300)`). Üç test de düşüyor.

## Yapılacaklar

1. 83. satırdaki `expect(logged().at(-1))…` kontrolünü `vi.waitFor(() => …, {timeout: 10_000})` içine al.

**Doğrulama:** yukarıdaki gecikmeyle 3/3 geçiyor (geçici kopyada denendi, geçti); gecikme silinince de geçiyor.

- panel: todo → doing · work.start · 2026-12-24 02:09

## Sonuç

`test/auto-start.test.ts` içinde son satır kontrolü `vi.waitFor(…, {timeout: 10_000})` içine alındı (branch `of/JOB-086`).

- Gecikmeyle: düzeltmeden önce 3/3 düştü, sonra 3 koşuda 3/3 geçti. Gecikme silinince 5 koşuda 3/3 geçti.
- `npm run typecheck` temiz. `npm test`: 723/726; düşen 3 test `port`, `cards-api` (file events) ve `card-work` (CLI) içinde, sandbox kaynaklı, bu dosyayla ilgisiz.

Statü `done` → `review` olarak düzeltildi: `of/JOB-086` henüz merge edilmedi.

## QA (2026-12-24)

Geçti; yeni hata yok.

- Eski test + 300 ms gecikme: 3/3 düştü (karttaki hatalarla aynı).
- Yeni test: 300 ms gecikmeyle 3 koşu, gecikmesiz 5 koşu, 1 s ve 3 s gecikmeyle birer koşu, 6 paralel koşu — hepsi 3/3.
- `npm run typecheck` temiz. `npm test`: 723/726; düşenler `port`, `cards-api` (file events) ve `card-work` (CLI), bu dosyayla ilgisiz.
- Değişiklik worktree'de commit edilmemiş duruyor; panelin merge'ü kalanları commit eder. Elle `git merge of/JOB-086` yapılırsa değişiklik gelmez.

- panel: review → done · work.merge · 2026-12-24 02:20
