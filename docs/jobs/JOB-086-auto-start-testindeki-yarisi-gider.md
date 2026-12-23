---
title: auto-start testindeki yarışı gider
status: todo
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
