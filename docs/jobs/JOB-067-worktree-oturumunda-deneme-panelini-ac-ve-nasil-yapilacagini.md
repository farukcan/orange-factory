---
title: Worktree oturumunda deneme panelini aç ve nasıl yapılacağını yaz
status: done
created: 2026-12-22
---

[[HD-011]] kararının uygulaması. Yapılan: worktree `of/HD-009`'da `.claude/settings.json`'a `sandbox.network.allowLocalBinding: true`.

**Henüz çalıştığı görülmedi.** Ayar eklendikten sonra aynı oturumda `listen` hâlâ `EPERM` verdi (3 deneme, yaklaşık 15 sn).
Olası neden: açık oturum ayarı sonradan almıyor. Bu yüzden yeni bir worktree oturumunda, ayar `main`'e merge edildikten sonra bakılmalı.

## Yapılacaklar

1. Yeni worktree oturumunda `npx vitest run test/port.test.ts`. Hâlâ `EPERM` ise neden bulunur: panelin `--settings` ile verdiği
   `sandbox.network` (`server/hooks/worktree-settings.ts`) proje ayarını eziyor olabilir.
2. Deneme panelini gerçek panelden ayrı durum klasörüyle aç; kod gerekmez, `HOME` yeter:
   `mkdir -p $TMPDIR/home/.orange-factory && cd <deneme klasörü> && HOME=$TMPDIR/home node <worktree>/bin/orange-factory.js`.
   Kaydın `$TMPDIR/home/.orange-factory/panels`'a yazıldığı görüldü (port açılmadan, `registerPanel` doğrudan çağrılarak).
   Bu `HOME`'da Claude hesabı ve oturum yok; oturum gösteren özellikler için ayrıca veri gerekir.
3. `localhost`'a bağlanabiliyor mu bak (yalnız kendi açtığın deneme paneliyle; gerçek panele istek atma).
4. `cards-api` file events testindeki `EMFILE: too many open files, watch` port ayarından bağımsız görünüyor; nedenini bul.
5. Çalışan yöntemi bir KNW kartına yaz: başlatma, `HOME`, build (`vite build --configLoader runner`), kapatma, gerçek panele dokunmama kuralı.

**Doğrulama:** yeni bir worktree oturumunda agent iki deneme paneli açıp birinden diğerine geçmiş; `port.test.ts` geçiyor.

- panel: todo → doing · work.start · 2026-12-23 23:29

## Bulgular (2026-12-23, yeni worktree oturumu)

Ayar `main`'de olduğu hâlde `listen` `EPERM` veriyor (`127.0.0.1`, `::1`, `0.0.0.0`).

1. **Port:** panelin `--settings`'indeki `allowUnsandboxedCommands: false`, Claude Code'a proje ayarındaki
   `allowLocalBinding: true`'yu yok saydırıyor. `sandbox.network`'ün ezilmesi ya da oturumun eski olması değil.
2. **Deneme paneli:** açılamadı (port). Build worktree'de çalışıyor:
   `npm ci --ignore-scripts && npx --no-install tsc -p tsconfig.server.json && npx --no-install vite build --config web/vite.config.ts --configLoader runner`.
   `npm ci`'den önce vitest koşma: `node_modules` klasörünü açar, sonradan verilen `ln -s` onun içine düşer.
3. **localhost'a bağlanma:** denenmedi; dokümana göre aynı ayar açıyor.
4. **`EMFILE`:** açık dosya sınırı değil (`ulimit -n` 1048576, tek dosyalık klasörde de oluyor). Sandbox `com.apple.FSEvents`
   servisini vermiyor (`bootstrap_look_up` 1100, izin yok); Node bunu `EMFILE` diye gösteriyor. Tek dosya izlemek çalışıyor.
5. **KNW kartı:** yazılmadı; çalışan yöntem henüz yok.

Vitest: 659/664. Kalanlar `port.test.ts`, file events ve `auto-start.test.ts`'in 3 testi. Sonuncusu kararsız: tek başına 3 koşunun
ilki kaldı, ikisi geçti; nedeni araştırılmadı.

## Sonuç

[[HD-013]] seçenek 1 uygulandı: panel, ana klasördeki `.claude/settings.json`'dan yalnız `allowLocalBinding: true` ve
`com.apple.FSEvents` iznini worktree oturumunun `--settings`'ine ekliyor (`server/hooks/worktree-settings.ts`). `docs/spec.md` §4 düzeltildi.

- typecheck temiz, vitest 663/665. Kalan `port.test.ts` ve file events bu oturumun eski sandbox'ında geçemez.
- post-change-review: kodda düzeltilecek hata yok.
- **Etkisi görülmedi.** Deneme paneli, localhost ve KNW kartı [[JOB-093]]'e taşındı; oradaki ön koşullar insanda.

## İkinci bakış (2026-12-23, 23:53)

- Bu oturumda `listen` hâlâ `EPERM`, klasör izleme `EMFILE`. Değişiklik merge edilmediği için beklenen sonuç; düzeltmenin çalışıp çalışmadığını göstermez.
- Bozuk ayar biçimleri (`sandbox: null`, metin olarak `"true"` gibi) izin açmıyor; `test/edit-guard.test.ts`'e eklendi.
- Tam vitest 663/665, kalan ikisi yine `port.test.ts` ve file events.
- `auto-start.test.ts` tek başına 17 koşunun 1'inde kaldı (3 testi birden); bilinen yarış: [[JOB-086]].

- panel: review → done · work.merge · 2026-12-24 01:10
