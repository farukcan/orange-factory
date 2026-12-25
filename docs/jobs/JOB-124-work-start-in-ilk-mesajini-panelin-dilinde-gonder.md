---
title: work start'ın ilk mesajını panelin dilinde gönder
status: done
created: 2026-12-25
plan: PLAN-019
story: STORY-014
---

Karar: [[HD-019]]. [[JOB-116]] birleştikten sonra yapılır; [[JOB-117]] ile aynı dosyalara dokunur, aynı anda yapılmasın.

**Sorun:** Türkçe panelde Başlat dialog'u "JOB-NNN kartındaki işi yap: …" gönderir, `work start` ise "Do the work on card JOB-NNN: …".

## Yapılacaklar

1. Sunucu panelin dilini öğrensin. Bugün bilmiyor: dil tarayıcının `localStorage`'ında durur (`web/src/i18n/context.tsx`), seçilmemişse tarayıcının dilinden gelir.
   - `.orange-factory/config.yaml`'daki `project.language` panelin dili değildir: init'te seçilen kart dilidir, sidebar'daki seçimle değişmez.
   - Dil hiç bilinmiyorsa (panel tarayıcıda hiç açılmadıysa) hangisinin kullanılacağını bu iş seçer ve agent decision olarak yazar.
2. İlk mesajın metni tek yerde dursun; dialog (`workPrompt`, `byAgentPrompt`) ve sunucu (`promptFor`) onu kullansın, üçüncü kopya açılmasın.
3. `docs/spec.md`'deki `work start` bölümünde "İlk mesaj otomatik akışınkidir (İngilizce)" cümlesi güncellensin.

## Kabul ölçütleri

- [x] Panel Türkçeyken `work start`'ın ilk mesajı, dokunulmamış dialog'unkiyle harfi harfine aynıdır; statü cümlesi de buna dahil.
- [x] Panel İngilizceyken de aynıdır.
- [x] Sidebar'dan dil değiştirilince sonraki `work start` yeni dili kullanır.
- [x] Panel tarayıcıda hiç açılmadıysa komut yine çalışır.
- [x] Otomatik akışın mesajı değişmez.

**Doğrulama:** iki dil, dil değişimi ve bilinmeyen dil için test (`test/work-start-command.test.ts` mesajı zaten karşılaştırıyor).

**Sonuç:** Panel dilini `POST /api/language` ile bildirir, sunucu `cache/panel-language`'da tutar. Metinler `shared/work-prompt.ts`'te tek yerde. Dil bilinmiyorsa İngilizce: [[AD-025]]. Testler: iki dil, dil değişimi, bilinmeyen dil, otomatik akış; dil bildirimi gerçek panelde headless tarayıcıyla da denendi.

- panel: todo → doing · work.start · 2026-12-25 19:49

QA: geçti

Commit'lenmemiş diff beş kabul ölçütüne karşı denetlendi; hepsi karşılanıyor.

- **Testler:** `typecheck` temiz. Tam koşuda 920/921; kalan `test/cards-api.test.ts` "file events" testi `EMFILE: too many open files, watch` veriyor (sandbox; diff o koda dokunmuyor). `test/work-start-command.test.ts` eklenen testle 14/14.
- **Gerçek panel** (geçici proje, sahte `claude`, BrowserOS neo): hiç açılmadan İngilizce; `en-US` tarayıcıda ilk ziyaret `en`; sidebar'dan `tr` → sonraki `work start` Türkçe, statü cümlesiyle; panel yeniden başlayınca, sayfa açılmadan yine Türkçe.
- **Kenarlar:** `de`, boş, eksik, bozuk JSON → 400; yabancı origin → 403; content-type yok → 415; 200 eşzamanlı yazma hatasız. Elle boşaltılan `cache/panel-language` → `work start` nedeni ve çözümü yazıp oturum açmıyor.
- **Eklenen test:** bilinmeyen dil reddedilir, kayıtlı dil değişmez.
- **Otomatik testi olmayan:** tarayıcının dili bildirmesi (`web/src/i18n/context.tsx`); DOM test altyapısı yok, yalnız elle denendi.
- **Not (hata değil, [[AD-025]]):** son bildiren tarayıcı kazanır; paneli İngilizce bir tarayıcıda (ör. agent'ın test tarayıcısı) açmak `work start`'ın dilini İngilizceye çevirir.

- panel: review → doing · work.send_back · 2026-12-25 21:18
- panel: doing → review · work.review · 2026-12-25 21:19

QA: geçti

`main` merge'inden (c742c37) sonra yeniden denetlendi; diff artık commit'li, beş kabul ölçütü hâlâ karşılanıyor.

- **Merge:** tek çakışma `docs/spec.md`'deki `cache/` satırıydı; `attachments` ve `panel-language` ikisi de korunmuş. Sonradan `main`'e giren 82db0d8 (JOB-112) ile de çakışmasız birleşiyor (`git merge-tree`).
- **Testler:** `typecheck` temiz. Tam koşu 940/941; kalan yine `test/cards-api.test.ts` "file events" (`EMFILE: too many open files, watch`, sandbox).
- Gerçek panelde elle deneme tekrarlanmadı: yukarıdaki sonuç geçerli, merge bu işin koduna dokunmadı.

- panel: review → done · work.merge · 2026-12-25 21:23
