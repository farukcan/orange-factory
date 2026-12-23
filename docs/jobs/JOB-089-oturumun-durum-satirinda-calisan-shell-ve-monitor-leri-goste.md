---
title: Oturumun durum satırında çalışan shell ve monitor'leri göster
status: todo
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
