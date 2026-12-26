---
title: CLI'a --help desteği ekle
status: done
created: 2026-12-27
---

`orange-factory work --help` bugün usage'ı stderr'e yazıp exit 2 dönüyor; agent oturumunda kart HATA görünüyor. Gösterici doğru, düzeltilecek yer CLI.

## Yapılacaklar

1. `server/cli.ts`, `run`: `switch`'ten önce tek kontrol. Argümanların herhangi birinde `--help` ya da `-h` varsa `USAGE`'ı stdout'a yaz, 0 dön. Komut başına `case` ekleme: bugün `serve --help` paneli başlatır, `card new docs/jobs --help` başlığı `--help` olan kart açar, `validate --help` onu path sanır.
2. `USAGE` sonuna `| --help` ekle.
3. `usage()` aynı kalır: yanlış kullanım stderr'e yazar, exit 2 döner.
4. CLI'ı gerçekten çalıştıran küçük bir test ekle.
5. Komut listesini anlatan dokümanları güncelle (`docs/spec.md` §8, gerekiyorsa README).

**Kapsam dışı:** komut başına ayrı yardım metni; oturum göstericisi.

**Bilinen bedel:** başlığı tam olarak `--help` ya da `-h` olan kart CLI'dan açılamaz.

## Kabul ölçütleri

- [x] `--help`, `-h`, `work --help`, `work start --help`, `validate --help`: usage stdout'ta, stderr boş, exit 0.
- [x] `serve --help` paneli başlatmaz.
- [x] `card new docs/jobs --help` kart açmaz.
- [x] Tek başına `work` ve bilinmeyen komut: usage stderr'de, exit 2.

**Doğrulama:** typecheck ve testler; build sonrası `node bin/orange-factory.js work --help; echo $?` → 0.

## Sonuç

- Branch `of/JOB-142`, commit `316af43`. Test: `test/cli-help.test.ts`.
- Karttan fazlası: `server/main-folder.ts` yardım istenince worktree yönlendirmesini atlıyor; yoksa `work --help` worktree'de stderr'e not basıyordu. Bu atlamayı otomatik test yalnız worktree içinden koşunca yakalar; CLI ile elle doğrulandı.
- typecheck geçti; testler 1183/1184. Kalan: `cards-api` "file events", sandbox'ta `EMFILE`.

- panel: todo → doing · work.start · 2026-12-27 01:06
- panel: started by an agent (session 3e39033a-ab0a-4ac9-bbb0-a0f4c688201f) · 2026-12-27 01:06

## QA

QA: geçti

`316af43` kontrol edildi. Gerçek CLI, server build'i sonrası geçici bir repoda ve onun worktree'sinde çalıştırıldı.

- `--help` / `-h` (tek başına; `work`, `work start`, `validate`, `serve`, `card new`, `hooks install`, `decisions install`, `--version`, bilinmeyen komut ve `--account -h` ile): usage stdout'ta, stderr boş, exit 0; repoda dosya değişmedi.
- `work`, `nope`, `card new`, boş argüman, `--helpx`, `-H`: stderr'de, exit 2. Worktree'de `work` ve `card new` önce yönlendirme notunu yazıyor (beklenen).
- Başlığında yalnız parça olarak `--help` geçen kart (`"--help ekle"`) açılıyor.
- README ve `docs/spec.md` §8 güncel.
- typecheck geçti; testler 1183/1184, kalan `cards-api` "file events" (sandbox `EMFILE`, bu diff dışında).
- Web build'i koşulmadı (sandbox `node_modules/.vite-temp` yazamıyor); diff web'e dokunmuyor.

Ek test: `test/cli-help.test.ts` artık kendi geçici worktree'sini kurup `work --help` için yönlendirme atlamasını ana klasörden koşulsa da yakalıyor (atlama kaldırılınca kaldığı doğrulandı). **Commit edilmedi**, `of/JOB-142` worktree'sinde duruyor; merge'den önce commit edilmeli.

- panel: review → done · work.merge · 2026-12-27 01:12
