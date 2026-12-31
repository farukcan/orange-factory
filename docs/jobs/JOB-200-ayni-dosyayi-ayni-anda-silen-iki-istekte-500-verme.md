---
title: Aynı dosyayı aynı anda silen iki istekte 500 verme
status: done
qa: passed
created: 2026-12-31
---

[[JOB-197]] QA'sında görüldü. `server/files/remove.ts` değişmedi, `main`'de de var.

## Sorun

**Adımlar:** bir dosya için aynı `baseVersion` ile iki `POST /api/files/delete` isteğini aynı anda gönder.

**Olan:** 20 turun 20'sinde biri 200, öteki 500 (`EEXIST: file already exists, copyfile`).
**Olmalı:** kaybeden 404 ya da 409 alır.

`backupFile` milisaniyelik ad kullanıyor; silme kayıt sırasının dışında ([[AD-056]]).

## Doğrulama

Test: eşzamanlı iki silme → biri 200, öteki 404/409.

- panel: todo → doing · kanban · 2026-12-31 23:08

**Not ([[JOB-197]], commit `cc667ca`, henüz `main`'de değil):** `backupFile` artık ad çakışmasında `EEXIST` vermiyor. O commit'le birlikte kaybeden silme `copyFile` ya da `unlink`'te `ENOENT` alır, yine 500 (koddan okundu, denenmedi).

## Sonuç

`deleteFile` silinmekte olan dosyayı sahipleniyor: ikinci silme 409, silme bittikten sonra gelen 404 alır ([[AD-057]]).

- Neden iki parçalıydı: yedek adı çakışması (`EEXIST`) ve macOS'ta eşzamanlı iki `unlink`'in ikisinin de başarılı dönebilmesi.
- Test `test/cards-api.test.ts`: eşzamanlı iki silme → 200 + 404/409, kazananın yedeği geri alınıyor (8 koşu yeşil).
- `typecheck` temiz. Son `npm test`: 1606 geçti, 1 kaldı (sandbox `EMFILE` watch). Önceki koşuda `merge.test.ts`'te bir 5 sn timeout da görüldü, tekrarlamadı.
- Post-change review: temiz.
- Açık: panel 409'u "kart diskte değişti" diye gösterir; silme ile kayıt aynı milisaniyede çakışırsa `EEXIST` hâlâ mümkün.

## QA

QA: geçti (`d23b45f`)

- Kabul: eşzamanlı iki silme → 200 + 404/409, 500 yok. Geçici stres testi, her senaryo 100 tur: 10 istek birden, boş dosya, 900 KB dosya, symlink klasör üzerinden aynı dosya, farklı harf büyüklüğü, eski `baseVersion` (hepsi 409). Hiçbirinde 500 ya da çift 200 yok.
- Düzeltme geri alınınca aynı senaryolarda 500 (`EEXIST`) ve çift 200 çıkıyor; `test/cards-api.test.ts`'teki yeni test de kalıyor. Yeni kalıcı test eklenmedi.
- `typecheck` temiz. Branch'te `npm test`: 1606 geçti, 1 kaldı.
- [[JOB-197]] artık `main`'de: çakışmasız birleşiyor. Birleşik ağaçta `typecheck` temiz, 1609 geçti, 2 kaldı: aşağıdaki `EMFILE` ve geçici kopyada `dist` olmadığı için CLI testi.
- Kalan `reports a changed project file` (`EMFILE` watch) sandbox'ta `main`'de de kalıyor.

- panel: review → done · work.merge · 2026-12-31 23:16
