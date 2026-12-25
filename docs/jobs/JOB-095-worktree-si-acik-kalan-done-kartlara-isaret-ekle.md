---
title: Worktree'si açık kalan done kartlara işaret ekle
status: done
created: 2026-12-24
plan: PLAN-017
story: STORY-010
---

Kurallar: [[MD-027]].

## Yapılacaklar

1. Saf fonksiyon: kartın statüsü `work.merge` hedeflerinden biri mi ve worktree'si `present` mi. Statü adı koda girmez.
2. Kanban kartına rozet: `CardTurn` (`web/src/work/TurnBadge.tsx`) gibi oturum özetindeki `worktree.cardId` ve `present`'ten okur, yeni API gerekmez. `Kanban`'a sınıf (`cls`) verilmeli.
3. Kart sayfası (`web/src/work/WorkPanel.tsx`): uyarı ve İncele linki. Bu durumda bugünkü "Statü akışa uymuyor" satırı (`outsideFlow`) gösterilmez.
4. TR / EN metinler, `docs/spec.md`.

**Bilinen sınır:** oturumu olmayan worktree'yi yalnız kart sayfası görür (`WorkInfo.open`), kanban rozeti görmez.

**Dikkat:** panel merge'de önce statüyü yazar, sonra worktree'yi siler; rozet o arada kısa süre görünebilir.

**Doğrulama:** saf fonksiyona test (farklı statü adları, `work.merge` yok, worktree yok); [[STORY-010]] ölçütleri tarayıcıda. [[JOB-072]] bugün canlı örnek: `done`, worktree'si açık.

## Sonuç

`leftOpen` (`web/src/work/card-work.ts`), kanban rozeti `CardLeftOpen`, kart sayfasında İncele linkli uyarı, TR / EN metin, spec §4.

- Test: typecheck temiz; 792/793 geçti. Kalan `cards-api.test.ts` "file events", sandbox'ın dosya izleyici sınırı (EMFILE).
- Tarayıcı (geçici proje): dosyaya yazma ve kanban'dan taşımada rozet çıktı; merge ve discard sonrası kayboldu; farklı statü adlarında çalıştı; `work.merge` yokken çıkmadı.
- Denenmedi: formdan kaydetme; sayfa yenilenmeden canlı güncelleme (sandbox'ta izleyici durdu).
- Yarım kalan merge'de uyarı, "Tamamla" kutusuyla birlikte görünür.

- panel: todo → doing · work.start · 2026-12-24 20:06

## QA

Hata bulunmadı; [[STORY-010]]'un beş ölçütü de geçti. Gerçek tarayıcı, geçici proje, sahte oturum kayıtları.

- Kanban'dan (Alt+→), formdan ve dosyaya yazarak `done`: rozet ve kart sayfası uyarısı çıktı. Form ve dosyada açık kanban sayfası yenilenmeden güncellendi.
- Uyarıdaki İncele, inceleme ekranını açtı. "Statü akışa uymuyor" satırı görünmedi.
- Arayüzden merge ve discard: işaret açık sayfalarda kendiliğinden kayboldu. Worktree klasörü elle silinince de kayboldu.
- `aşama: bitti` akışında çıktı; `work.merge` yokken ve `work` hiç yokken çıkmadı.
- Oturumsuz worktree: kart sayfası uyardı, kanban uyarmadı (bilinen sınır).
- typecheck temiz; 792/793 test, kalan "file events" sandbox'ın EMFILE sınırı.
- Sandbox'ta dosya izleyici çalışmadığı için canlı güncelleme, `fs.watch` yerine konan bir yoklama ile denendi. Fareyle sürükleme ve yarım kalan merge denenmedi.

- panel: review → done · work.merge · 2026-12-24 20:15
