---
title: Komutlar sayfasında justfile tariflerini listele
status: done
created: 2026-12-24
plan: PLAN-018
---

Tasarım: [[SPEC-006]] "Tarifleri okuma" ve "Sayfa".

## Yapılacaklar

1. **Önce ölç:** worktree oturumunun sandbox'ındaki bir agent panelin portuna istek atabiliyor mu? `allowLocalBinding` açık ve kapalıyken dene ([[HD-013]]). Sonucu [[SPEC-006]] "Güvenlik"e yaz. Erişebiliyorsa insan kararı aç; bu iş sürer, çalıştırma işi yayına çıkmaz.
2. Server: kökteki justfile'ı `just --dump --dump-format json` ile oku, dosya yolunu açıkça ver. Dış çıktı zod ile doğrulanır. Ayrı durumlar: justfile yok, `just` yok, justfile hatalı.
3. Sidebar'da "Komutlar" sayfası: ad, açıklama, grup. `private` ve modül tarifleri listelenmez. Henüz "Çalıştır" düğmesi yok.
4. justfile yokken kısa örnek ve kopyala düğmesi.
5. justfile değişince liste yenilensin (var olan `files` olayı).
6. TR / EN metinler, `docs/spec.md`.

**Doğrulama:** dump çözümlemesine test (gizli tarif, açıklamasız tarif, parametreler, bozuk justfile, üst klasördeki justfile). CI'da `just` yoksa testler kayıtlı JSON kullanır. Kabul 1 ve 8 tarayıcıda.

- panel: todo → doing · work.start · 2026-12-25 00:51

## Sonuç (2026-12-25)

- **Port ölçümü:** yerel port izni açıkken sandbox'taki agent gerçek panele erişiyor (200). [[HD-018]] açıldı, [[JOB-102]]'nin yayını onu bekler. İzin kapalı durum canlı denenemedi; ayrıntı [[SPEC-006]] "Güvenlik".
- Liste sayfası: `server/just.ts`, `GET /api/recipes`, `web/src/pages/CommandsPage.tsx`. Parametre adları da tarif adının yanında görünür.
- **Doğrulandı:** typecheck, build, `test/just.test.ts`; kabul 1 ve 8 tarayıcıda (dört durum, kopyala, TR / EN). Üst klasördeki justfile görünmedi.
- **Sandbox'ta denenemedi:** gerçek dosya izleme (`EMFILE`; `cards-api` file events testi de bu yüzden kırık). Yenileme, taklit `files` olayıyla denendi: `justfile` listeyi yeniledi, `a.txt` yenilemedi.
- **Bilinen sınır:** `import` ile alınan ve adı `*.just` olmayan dosya değişince liste kendiliğinden yenilenmez.

## QA: geçti (2026-12-25)

- **Kabul 1:** tarayıcıda ad, parametre, açıklama ve grup doğru; `private` ve modül tarifleri yok. Üst klasördeki justfile görünmedi, `set fallback` varken de.
- **Kabul 8:** justfile yok, `just` yok (PATH'siz panel) ve bozuk justfile ayrı ayrı anlatılıyor. Kopyala düğmesi örneği olduğu gibi veriyor; Türkçe örneği `just` kabul ediyor.
- **Yenileme:** gerçek `files` olayı zinciriyle denendi (sandbox izlemeyi kestiği için yalnız `fs.watch` yerine polling kondu): justfile eklenince, bozulunca, silinince ve import edilen `x.just` değişince sayfa kendiliğinden yenilendi.
- **Kenar durumlar** (gerçek `just` 1.59): boş dosya, yalnız gizli tarif, 3000 tarif (25 ms), boşluklu klasör adı, klasör / kırık link / okunamayan / UTF-8 olmayan justfile, eksik import, `[confirm]`, `[arg(long)]`. Hepsi doğru duruma düştü.
- **Test:** `test/just.test.ts`'e boş ve yalnız gizli tarifli justfile eklendi. Typecheck temiz. Tam takımda yalnız bilinen `cards-api` file events testi (`EMFILE`, sandbox) kırık; `card-work` CLI testi `dist` derlenince geçti.
- **Eksik kalan:** adım 1'in "izin kapalı" ölçümü canlı yapılmadı, port ölçümü QA'da tekrarlanmadı. Açık durum erişilebilir çıktığı ve [[HD-018]] açıldığı için işi durdurmaz. Gerçek işletim sistemi izleyicisi ve eski `just` sürümleri denenmedi.

- panel: review → done · work.merge · 2026-12-25 01:04
