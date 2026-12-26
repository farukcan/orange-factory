---
title: Git menüsüne değişen dosya sayısı rozeti ekle
status: done
created: 2026-12-26
story: STORY-009
---

Sidebar'daki 06 Git satırında commitlenmemiş dosya sayısı görünsün; kullanıcı commit ve push'u hatırlasın.

## Yapılacaklar

1. `web/src/components/GitCount.tsx`: `SessionCounts` gibi küçük bileşen. `usePolled<GitStatus>("/api/git/status", 4000)` ile `changes.length`'i gösterir; yeni API gerekmez. Yoklama bileşenin içinde kalsın, bütün `Sidebar` yeniden çizilmesin.
2. `web/src/components/Sidebar.tsx`: `#/git` satırına ekle, dosya başındaki açıklamayı güncelle.
3. Görünüm: mevcut `.count` (turuncu). 0 ise, veri gelmediyse ya da hata varsa rozet yok; hatayı Git sayfası zaten gösteriyor. `truncated` ise "3000+".
4. `title` metni TR / EN (`web/src/i18n/git.tr.ts`, `git.en.ts`), ör. "12 dosya commitlenmedi".
5. `docs/spec.md`: sidebar rozetlerini anlatan paragrafa Git rozetini ekle.

**Kapsam dışı:** push bekleyen commit sayısı. Hikâye yalnız değişen dosyayı istiyor; commit bitince rozet, push edilmemiş commit olsa da kaybolur.

## Kabul ölçütleri

- [x] Rozetteki sayı, Git sayfasındaki "Değişiklikler · N" ile aynı (izlenmeyen dosyalar dahil; hem stage'de hem dışında değişen dosya bir kez sayılır).
- [x] Rozet her sayfada görünür; dosya değişince ya da commit atılınca sayfa yenilenmeden en geç birkaç saniyede güncellenir.
- [x] Değişiklik yokken ve git deposu olmayan projede rozet yok.
- [x] Dar ekranda, açık ve koyu temada satır bozulmaz.

**Doğrulama:** typecheck ve testler; geçici projede headless tarayıcıyla dosya ekle, stage'e al, commit at ve rozeti izle.

- panel: todo → doing · work.start · 2026-12-26 23:09
- panel: started by an agent (session 54a8e028-07cb-40d0-9868-2c25a40ccd7c) · 2026-12-26 23:09

## Sonuç

`of/JOB-139` branch'inde commit edildi; merge insanda.

- typecheck ve build geçti. Testler: 1164/1166; kalan ikisinden `cards-api` (file events) sandbox'taki `EMFILE` watch sınırından, `visual-editor` 5 sn zaman aşımından (tek başına geçti).
- Headless tarayıcı, geçici depo: temizken rozet yok; stage'de ve dışında değişen dosya + izlenmeyen dosya = 2 (Git sayfasıyla aynı); 390 px açık ve koyu temada satır düzgün; commit sonrası rozet yenilemeden kayboldu; git olmayan klasörde rozet yok.
- Denenmedi: "3000+" hali.

## QA

Dört kabul ölçütü de sağlanıyor; değişiklik yine de bir yan etki getiriyor (aşağıda).

- typecheck geçti. Testler 1167/1168; kalan `cards-api` (file events) sandbox'taki `EMFILE` watch sınırından.
- Headless tarayıcı, geçici projeler: temiz depoda rozet yok; stage'de ve dışında değişen dosya + boşluklu / Türkçe adlı izlenmeyen dosya = 2; commit sonrası Genel bakış'ta sayfa yenilenmeden kayboldu; git olmayan klasörde rozet yok; 3005 dosyada rozet "3000+" (Git sayfası "Değişiklikler · 3000"); 390 px açık ve koyu temada satır düzgün.
- Eklenen test: `test/git-status-count.test.ts` (dosya bir kez sayılır, 3000'de kesilir). Worktree'de duruyor, **commit edilmedi**.

### Sorun 1: git olmayan projede panel terminali hata logu ile doluyor

- Adımlar: `.git` içermeyen bir klasörde paneli aç; herhangi bir sayfayı (ör. Kullanım) açık bırak.
- Olan: her açık sekme için 4 saniyede bir `GET /api/git/status` 500 dönüyor ve sunucu `GitCommandError ... not a git repository` stack trace'ini (~19 satır) yazıyor. Ölçüm: 40 saniyede 10 yeni kayıt. Öncesinde bu yalnız Git sayfası açıkken oluyordu.
- Olmalı: git deposu olmaması beklenen bir durum; rozet yoklaması terminale sürekli hata yazmamalı (ör. sunucu bu durumu loglanmayan bir `HTTPException` olarak dönsün ya da rozet hatadan sonra yoklamayı kessin).

Not (hata sayılmadı): `git status --untracked-files=all` artık her sayfada, sekme başına 4 saniyede bir çalışıyor (Git sayfasında iki yoklama). Çok büyük depolarda maliyeti ölçülmedi.

QA: kaldı

- panel: review → done · work.merge · 2026-12-26 23:23
