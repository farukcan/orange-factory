---
title: Oturumun durum satırında çalışan shell ve monitor'leri göster
status: done
created: 2026-12-23
---

**Olan:** oturumun durum satırı yalnız subagent'ları gösterir. Arka planda çalışan shell (dev server gibi) ya da Monitor panelde görünmez.

**Olması gereken:** terminaldeki gibi sayı ("2 shell · 1 monitor") ve subagent listesinin yanında her biri için bir satır: tür, açıklama ya da komut, süre.

## Bilgi nereden gelir

Claude Code 2.1.357 ile bakıldı (2026-12-23):

- **Panelin başlattığı oturum:** bilgi zaten geliyor. Stdout'taki `system/background_tasks_changed` o an süren işlerin listesini taşır; `server/sessions/panel-process.ts` yalnız sayısını saklıyor (`backgroundTasks`), gerisini atıyor.
- **Terminal oturumu:** hazır liste yok, transcript'ten çıkarılır.
  - Başlangıç: Bash sonucunda `backgroundTaskId`, Monitor sonucunda `taskId` (`toolUseResult` içinde).
  - Bitiş: aynı id ile `<status>` taşıyan `<task-notification>` ya da başarılı `TaskStop`. Monitor'ün `<status>`'suz bildirimi ara olaydır, bitiş değildir.
  - Bitiş kaydı güvenilir değil: bu makinedeki son 600 transcript'te 275 arka plan shell'inin 136'sında, 35 Monitor'ün 14'ünde bitiş işareti bulunamadı.
  - `<configDir>/sessions/<pid>.json` içindeki `status` bazı oturumlarda `shell`. Anlamı doğrulanmadı; ek ipucu olabilir.

İki kaynak da belgelenmemiş.

## Yapılacaklar

1. Gerçek bir panel oturumunda arka plan shell'i ve Monitor başlat, `background_tasks_changed` satırını kaydet: öğelerin alanları, shell ile Monitor'ün nasıl ayrıldığı, subagent'ların da listede olup olmadığı. Örneği test fixture'ı yap.
2. Panel oturumu: sayı yerine listeyi sakla. Subagent'lar iki kez gösterilmez. Sayıyı kullanan kurallar (otomatik `work.review`, `manager.ts`'teki 409) aynı kalır.
3. Terminal oturumu: transcript'ten çıkar. Claude Code süreci kapalıysa hiçbiri gösterilmez. Açıksa bitiş işareti olmayan iş kesin "çalışıyor" değil, "bitişi görülmedi" diye gösterilir. Büyük transcript her yenilemede baştan okunmaz.
4. `SessionStatus`'a (`shared/sessions.ts`) alanı ekle; `StatusLine.tsx`'te sayıyı ve satırları göster, metinler `tr.ts` ve `en.ts`'te.
5. Liste değişince durum satırı kendiliğinden yenilenir, yeni mesaj beklemez.
6. `docs/spec.md`'yi güncelle; belgelenmemiş kaynaklara `shortcut:` yorumu koy.

## Kapsam dışı

Shell'i panelden durdurma, çıktısını gösterme, sidebar'daki oturum rozetlerini değiştirme.

**Doğrulama:**

- Panel oturumunda arka plan shell'i ve Monitor başlat: ikisi de görünür; bitince ya da durdurulunca kaybolur.
- Terminal oturumunda aynısı; oturum kapatılınca satırlar kalkar.
- Yalnız subagent çalışırken shell ya da monitor sayısı çıkmaz.
- Çıkarım mantığı için test: bitiş, `TaskStop`, Monitor ara olayı, bitiş işareti olmayan iş.
- Otomatik `work.review` testleri, typecheck ve `npm test` temiz.

- panel: todo → doing · work.start · 2026-12-24 02:28

## Sonuç (2026-12-24)

Kod `of/JOB-089` worktree'sinde, commit'lenmedi. Karar: [[AD-013]].

- **Gerçek örnek** (Claude Code 2.1.357, `claude -p`): `background_tasks_changed` öğesi `task_id`, `task_type`, `description`, `start_time` taşıyor. Subagent'lar da listede (`local_agent`). Monitor shell ile aynı `local_bash`; çağrı sonucundaki `taskId` + `timeoutMs` ile ayrılıyor. Kayıt: `test/fixtures/background-tasks.jsonl`.
- **Terminal çıkarımı** bu makinedeki 297 transcript'te, 313 arka plan shell'inde denendi: yalnız 2'sinin bitişi yok ve ikisinin oturumu da `sessions/<pid>.json`'da `status: shell`. Karttaki 275'te 136 oranı bu yöntemle çıkmadı.
- Liste durum satırının 3 saniyelik yenilemesiyle güncellenir, ayrı bir olay eklenmedi.
- Subagent'ın başlattığı işler terminal oturumunda gösterilmez (kendi transcript'indedir).

**Doğrulandı:** typecheck; `npm test` 748 geçti, 2 hata (`port`, `cards-api` dosya olayı) değişiklikten önce de sandbox'ta vardı; otomatik `work.review` testleri temiz; satırların HTML çıktısı.

**Kaldı (insan):** sandbox port açtırmadığı için canlı panel denenmedi.

- [ ] Panel oturumunda shell ve Monitor başlat: ikisi görünüyor, bitince ya da durdurulunca kayboluyor.
- [ ] Terminal oturumunda aynısı; oturum kapanınca satırlar kalkıyor.
- [ ] Satırların görünüşü (açık ve koyu tema).
- [ ] `npm test` sandbox dışında temiz.

## QA (2026-12-24)

Hata bulunmadı, yeni iş açılmadı.

- [x] **Panel oturumu, gerçek `claude -p` (haiku):** panelin `startSession`'ı ile shell, Monitor ve `TaskStop` ile durdurulan ikinci shell. Üçü de doğru türle çıktı; biten ve durdurulan kayboldu; `onTurnDone` ancak son iş bitince çalıştı. Oturum durdurulunca liste kalktı.
- [x] **Terminal çıkarımı, gerçek transcript:** canlı bir oturumda başlangıç, bitiş, `TaskStop`, Monitor ara olayı ve süresi dolan Monitor doğru. Çıktısında `<status>` geçen Monitor bitmiş sayılmıyor (Claude Code escape ediyor). Bu projenin 43 transcript'inde 45 shell'den yalnız 1'i açık kaldı, oturumu da `status: shell`.
- [x] **Yalnız subagent:** sayı ve satır çıkmıyor (fixture ve ekran görüntüsü).
- [x] **Görünüş, açık ve koyu tema:** uzun komut kesiliyor, çok satırlı komut tek satırda, 12 iş kaydırılıyor.
- [x] Typecheck temiz. `npm test`: 750'de 747 geçti. `card-work` yalnız `dist` olmadığı için düştü, build sonrası geçti. `port` (port açılamıyor, EPERM) ve `cards-api` dosya olayı (EMFILE) sandbox'ta düşüyor.

**Kaldı (insan, sandbox dışında):**

- [ ] `npm test`: `port` ve `cards-api` geçiyor.
- [ ] Çalışan panelde bir terminal oturumu: satırlar görünüyor, oturum kapanınca kalkıyor. Sandbox başka process'in pid'ini yoklatmadığı için burada pid kontrolü taklit edildi; kapanma yalnız birim testiyle doğrulandı.

- panel: review → done · work.merge · 2026-12-24 20:01
