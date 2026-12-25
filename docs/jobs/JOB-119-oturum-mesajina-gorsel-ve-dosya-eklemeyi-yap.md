---
title: Oturum mesajına görsel ve dosya eklemeyi yap
status: done
created: 2026-12-24
plan: PLAN-019
story: STORY-015
---

Kurallar: [[MD-033]]. [[JOB-118]]'in sonucuna göre başla.

## Yapılacaklar

1. Yükleme ucu: sunucu boyutu denetler, dosya adını temizler, dosyayı `.orange-factory/cache/attachments/` altına yazar ve yolunu döner. `ensureCacheDir` yalnız `.orange-factory/cache/` ile `.gitignore`'u kurar: `attachments/`'ı ayrıca kur, oturum argümanları hazırlanmadan önce (6. maddedeki `realpath` olmayan klasörde `ENOENT` verir). Var olan istek korumasını (`requestGuard`) gevşetme.
2. `Composer.tsx`: yapıştır, sürükle, "Dosya ekle", ek listesi, kaldır, hata metinleri. Kaldırınca odak sonraki eke, yoksa "Dosya ekle"ye geçer.
3. Gönderirken ek yolları mesajın sonuna eklenir; panel oturumu ve terminal kuyruğu aynı yolu kullanır. Metinsiz mesaja izin ver.
4. 30 günden eski ekleri sil; kuyrukta bekleyen mesajın ekine dokunma.
5. TR / EN metinler, `docs/spec.md`.
6. Worktree oturumuna ek klasörü için yalnız okuma izni ver: `worktreeSettings`'e `Read` kuralı, `--add-dir` değil ([[AD-023]]). Yoksa `manual` modda her ek için izin sorulur ([[JOB-118]]). Yol için [[AD-023]]'teki iki şart: yalnız `[ ]` kaçırılır; mantıksal yol ve `realpath` ikisi de yazılır.
7. `Read` HEIC ve BMP açmıyor, 2576 px üstü bazı görselleri de küçültemiyor. Ek yine gönderilir; agent kullanıcıya söyler. Dönüştürme kapsam dışı ([[JOB-118]]).

## Kabul ölçütleri

[[STORY-015]]'in Başlat dialog'ları dışındaki ölçütleri. Ayrıca:

- [x] `../` ya da kontrol karakteri içeren dosya adı klasörün dışına yazamaz, mesajın biçimini bozamaz.
- [x] Aynı adlı iki dosya birbirinin üstüne yazılmaz.
- [x] `worktreeSettings` testi `[ ]` içeren proje yolunu, symlink `cache` klasörünü ve henüz `attachments/` olmayan projeyi kapsar.
- [ ] Panelden açılan worktree oturumunda ek klasörüne Bash ile `touch` reddedilir.

**Doğrulama:** yükleme ucu ve temizlik için test; akış headless tarayıcıda, bir kez gerçek oturumla.

- panel: todo → doing · work.start · 2026-12-25 19:49

## Sonuç (2026-12-25)

Kod `of/JOB-119` branch'inin worktree'sinde, commit'lenmedi. Kapalı oturumda da ek eklenir; "Panelde devam ettir" yolları dialog'un mesajına koyar.

**Denendi**
- Testler: yükleme ucu (ad temizleme, aynı ad, 10 MB, bozuk base64, başka origin), 30 günlük temizlik ve kuyruktaki ek, `[ ]` ve symlink `cache`.
- Tarayıcı (arka plan sekmesi, sentetik yapıştırma ve sürükleme olaylarıyla): yapıştır, seç, bırak, sınır hataları, klavyeyle kaldırma ve odak, başarısız yükleme ve gönderme, kutu dışına bırakma.
- Gerçek panel oturumu (`haiku`, `manual`): görseli ve metin dosyasını izin sormadan okudu.
- Worktree'de `claude -p` (`manual`): `worktreeSettings`'in kuralıyla sormadan okudu, kuralsız sordu.

**Denenmedi**
- Bash `touch` reddi: bu oturumun sandbox'ı içinde ikinci sandbox açılmıyor (`listen EPERM`). Panelden açılan bir worktree oturumunda şu komut reddedilmeli: `touch <ana klasör>/.orange-factory/cache/attachments/x`.
- Terminal kuyruğu gerçek terminalle, klasör bırakma ve Finder'dan kopyalanan dosyayı yapıştırma.
- Review sonrası iki düzeltme tarayıcıda yeniden denenmedi: dialog açıkken bırakılan dosya reddedilir; "Tekrar dene" odağı satırda tutar.

## QA (2026-12-25)

Denetlenen: `of/JOB-119` worktree'sindeki commit'lenmemiş diff. Ürün kodunda hata bulunmadı.

**Koşulan**
- `typecheck`, `build` (worktree'de `--configLoader runner` ile), `validate docs`: temiz.
- `npm test`: 936 testten 935'i geçti. Düşen `file events` testi sandbox'ın `EMFILE` hatası; bu işle ilgili değil.
- Test eklendi (`test/edit-guard.test.ts`): sandbox `allowWrite` yalnız kart klasörleri ve `~/.npm`; ek klasörü yok.
- Headless panel (geçici klon, sentetik yapıştırma ve sürükleme): başarısız yükleme ve "Tekrar dene" odağı; dialog açıkken bırakılan dosya eklenmiyor ve sekme değişmiyor; 10 MB ve altıncı dosya hataları; kutu dışına bırakma; kaldırınca odak; duyurular; başarısız göndermede metin ve ekler kalıyor. Sonuçtaki "yeniden denenmedi" iki düzeltme tutuyor.

**Açık: birleştirmeden önce insan denemeli**
1. "Bash ile `touch` reddedilir" ölçütü denenmedi (iç içe sandbox yok); yalnız ayar testle doğrulandı. Panelden açılan worktree oturumunda `touch <ana klasör>/.orange-factory/cache/attachments/x` reddedilmeli.
2. Terminal kuyruğu gerçek terminalle, klasör bırakma, Finder'dan kopyalanan dosyayı yapıştırma.
3. Gerçek oturumda ekin okunması bu turda denenemedi (sandbox içindeki `claude` yanıt vermedi); yukarıdaki "Sonuç" esas alındı.

**Küçük not (düşürmüyor):** aynı adlı iki ekin "Kaldır" düğmeleri ekran okuyucuda aynı okunuyor (yapıştırılan görseller hep `image.png`).

QA: geçti

- panel: review → done · work.merge · 2026-12-25 21:17
