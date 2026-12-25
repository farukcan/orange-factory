---
title: Tarifi panelden çalıştır, çıktısını canlı göster ve durdur
status: done
created: 2026-12-24
plan: PLAN-018
---

[[JOB-101]]'ten sonra. Tasarım: [[SPEC-006]] "Çalıştırma" ve "Güvenlik".

## Yapılacaklar

1. Server: tarifi o anki dump'ta bul, `just`'ı ana klasörde shell'siz ve ayrı süreç grubunda başlat. Olmayan ad 404, çalışan tarif 409. Parametre ya da onay isteyen tarif bu işte reddedilir.
2. Çıktının son 200 KB'ı bellekte; canlı akış SSE ile; sayfa yenilenince geri gelir.
3. Durdur: gruba SIGTERM, 5 saniye sonra SIGKILL. Panel kapanınca hepsi durur. `server/work/setup.ts`'teki `killGroup` ve sinyal kalıbı ortak kullanılsın, kopyalanmasın.
4. Sayfa: Çalıştır, Durdur, çıktı, çıkış kodu.
5. TR / EN metinler, `docs/spec.md`.

**Doğrulama:** test: çıktı bitmeden gelir, çıkış kodu, alt sürecin de ölmesi, SIGTERM'i yok sayan süreç, ikinci başlatmada 409, panel kapanınca süreç kalmaması. Kabul 2, 5, 6 ve 7'nin ad kısmı.

**Yayın şartı:** [[JOB-101]]'teki port ölçümü temiz çıkmadıysa insan kararı olmadan yayınlanmaz.

- panel: todo → doing · work.start · 2026-12-25 01:06

## Sonuç (2026-12-25)

- **Yayın şartı:** karşılandı, risk [[HD-018]]'de kabul edildi. [[SPEC-006]] güncellendi.
- Çalıştırma `server/recipe-runs.ts` ve `server/routes/recipes.ts`'te; süreç grubu ve sinyal kodu `worktree.setup` ile ortak (`server/process-group.ts`). Sayfa parçaları `web/src/commands/`'ta. Bitiş ve kapanış kuralı: [[AD-019]].
- Parametre ya da `[confirm]` isteyen tarif listelenir, çalıştırılamaz (422); [[JOB-103]] açar.
- **Testler:** `test/recipe-runs.test.ts`. `just` gerektiren tek test CI'da atlanır, süreç testleri orada da çalışır.
- **Tarayıcıda, gerçek panelle:** canlı çıktı, çıkış kodu 3, sayfa yenilenince çıktının geri gelmesi, sel gibi akan çıktı ve Durdur, justfile bozulunca Durdur'un kalması. Panel SIGTERM ile kapatılınca SIGTERM'i yok sayan arka plan süreci de öldü.
- **Review'da bulunup düzeltilen:** gruptan ayrılıp çıktıyı açık tutan daemon tarifi "durduruluyor"da kilitliyordu. Artık tarif biter; ayrılan daemon'u panel durduramaz. Bu düzeltme testle doğrulandı, tarayıcıda yeniden denenmedi.
- **Bilinen sınır:** panel SIGKILL ile öldürülürse tarifler geride kalır. Başka kullanıcıya ait süreç (`sudo`) durdurulamaz.
- **Denenmedi:** Linux, eski `just` sürümleri. Tam takımda yalnız bilinen `cards-api` file events testi kırık (`EMFILE`, sandbox).

## QA: geçti (2026-12-25)

Gerçek panel ve `just` 1.59 ile, boşluk içeren bir proje klasöründe; API ve tarayıcıdan.

- **Kabul 2:** çıktı bitmeden geldi, sonunda çıkış kodu 3 göründü.
- **Kabul 5:** Durdur alt süreci de bitirdi; SIGTERM'i yok sayan süreç 5,2 saniyede SIGKILL aldı. Panel SIGTERM, SIGINT ve SIGHUP ile ayrı ayrı kapatıldı: alt süreç, inatçı süreç ve arka plan sürecinden geride kalan olmadı.
- **Kabul 6:** aynı anda 8 başlatmanın biri 200, yedisi 409. Yenilemede çıktı geri geldi ve akmaya devam etti.
- **Kabul 7 (ad):** olmayan, gizli, `--list`, `live; touch X`, `../x` ve `__proto__` 404; boş ya da metin olmayan ad 400; parametreli ve `[confirm]`'li tarif 422. Yabancı origin 403.
- **Kenar durumlar:** çıktısız tarif, girdi bekleyen tarif, ikili çıktı, 1,3 MB çıktı, `yes` seli (sayfa en çok 84 ms takıldı, Durdur çalıştı), justfile bozukken Durdur, panel yeniden başlayınca sayfanın kendiliğinden bağlanması. Hepsi doğru.
- **Daemon düzeltmesi** tarayıcıda da denendi: tarif "durduruluyor"da kalmadan bitti.
- **Test:** `test/recipe-runs.test.ts`'e iki test eklendi: `[confirm]`'li tarif, ona bağımlı tarif üzerinden onaysız çalışmaz; aynı anda gelen başlatmalardan yalnız biri çalışır. Typecheck temiz. Tam takımda (bu iki test eklenmeden önce) yalnız bilinen `cards-api` file events testi (`EMFILE`, sandbox) kırık.
- **[[JOB-103]] için not:** `[confirm]`'li tarife bağımlı tarif listede normal görünür, Çalıştır'a basınca `just` "was not confirmed" deyip 1 ile çıkar. Güvenli, ama onay modalı bu durumu da düşünmeli.
- **Denenmedi:** Linux, eski `just` sürümleri, `sudo` ile başlayan süreç, dar ekran.

- panel: review → done · work.merge · 2026-12-25 01:30
