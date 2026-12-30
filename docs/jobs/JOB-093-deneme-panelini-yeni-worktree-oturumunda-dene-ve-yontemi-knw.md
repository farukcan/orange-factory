---
title: Deneme panelini yeni worktree oturumunda dene ve yöntemi KNW kartına yaz
status: blocked
created: 2026-12-23
---

[[JOB-067]]'nin kalan adımları. O oturumun sandbox'ı eski izinlerle açıldığı için orada denenemedi.

**Ön koşul (insan), sırayla:**

1. [[JOB-067]]'yi merge et.
2. Ana klasörde `.claude/settings.json`'da `sandbox.network`'e ekle: `"allowMachLookup": ["com.apple.FSEvents"]`.
3. Paneli bu sürümün build'iyle yeniden başlat (`npm run panel`), sonra bu kartı oradan başlat.

## Yapılacaklar

1. `npm ci --ignore-scripts`, sonra `npx --no-install vitest run test/port.test.ts test/cards-api.test.ts`. `EPERM` ya da `EMFILE` sürerse
   nedeni bul; iki iznin `--settings`'ten geçerli olduğu ve FSEvents izninin yettiği henüz görülmedi ([[HD-013]]).
2. İki deneme paneli aç, birinden diğerine geç: ayrı `HOME` ve iki ayrı deneme klasörü. Build ve `HOME` komutları [[JOB-067]]'de.
   Yalnız kendi açtığın panellere bağlan; gerçek panele istek atma. Bitince ikisini de kapat.
3. Çalışan yöntemi KNW kartına yaz: başlatma, `HOME`, build, kapatma, gerçek panele dokunmama kuralı.

**Doğrulama:** iki test dosyası geçiyor; iki deneme paneli arasında geçiş görüldü; KNW kartı yazıldı.

**Bekliyor:** insan ön koşulu: `.claude/settings.json`'da `allowMachLookup` henüz yok (adım 2), sonra panel yeniden başlatılacak (adım 3). [[JOB-067]] bitti. Ayar yapılınca `todo` olur.
