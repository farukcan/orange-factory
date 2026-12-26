---
title: Dar ekranda yedek listesi ve context tablosunun yatay taşmasını gider
status: done
created: 2026-12-26
---

[[JOB-131]] QA'sında görüldü; o işin kapsamı yalnız Oturumlar tablosuydu.

**Adımlar**

1. Pencereyi 320×844 (ve 390×844) yap.
2. Bir dosyayı ya da kartı yedeği olacak şekilde kaydet, geçmişini aç (`files/HistoryList.tsx`).
3. Bir oturumda context analizi penceresini aç (`session/context/WindowSection.tsx`).

**Olan** (Chromium; gerçek bileşenle değil, aynı markup panelin CSS'iyle sayfaya enjekte edilerek ölçüldü):

| Tablo | 320px | 390px |
|---|---|---|
| Yedek listesi: sayfa taşması | 111px | 41px |
| Context tablosu: dialog `scrollWidth / clientWidth` | 379 / 292 | 379 / 357 |

Context tablosunda sayfa kaymıyor, dialog'un tamamı yatay kayıyor.

**Olması gereken:** sayfa ve dialog yatay kaymaz; tablo `.table-scroll` içinde kendi kutusunda kayar.

**Doğrulama:** headless tarayıcıda gerçek bileşenlerle 320 ve 390px: sayfa ve dialog için `scrollWidth - clientWidth` = 0.

**Yapılan** (dal `of/JOB-140`, commit edilmedi)

- Yedek listesi ve context tablosu `.table-scroll` içine alındı.
- Ek düzeltme: 320px'te oturum sayfası, durum satırındaki context analizi düğmesi yüzünden taşıyordu; `.sl-mode` artık satır kırıyor.

**Sonuç:** gerçek bileşenlerle 320 ve 390px'te sayfa ve dialog taşması 0; tablolar kendi kutusunda kayıyor. Context ve durum yanıtları tarayıcıda sahte veriyle beslendi (gerçek oturum açılmadı). `typecheck` geçti; `vitest` 1174/1175 (bilinen sandbox `EMFILE` hatası).

- panel: todo → doing · work.start · 2026-12-27 01:02
- panel: started by an agent (session 9b1b0773-cc23-4157-bef5-27565902c4c6) · 2026-12-27 01:02

**QA** (2026-12-27; worktree build'i gerçek panel sunucusunda, BrowserOS neo ile gerçek bileşenler)

- 320 ve 390px, tr ve en: sayfa ve dialog `scrollWidth - clientWidth` = 0 (oturum sayfası, context penceresi, kart detayı ve Dosyalar'da yedek listesi; önizleme açıkken de). Tablolar kendi kutusunda kayıyor.
- Uç durum: kırılmayan uzun kategori adı (tablo 854px) dialog'u kaydırmıyor. `.table-scroll` tabloyu dikeyde ezmiyor (320×844, 1280×500); 1280px'te yatay kayma yok.
- Context ve oturum durumu yanıtları sahte veri; gerçek Claude oturumu açılmadı.
- 320px'te context tablosunun Token ve Pencere sütunları ancak tablo kaydırılınca görünüyor (beklenen davranış).
- `test/table-scroll.test.ts` eklendi: `.table-scroll` dışında `.table` bırakılırsa kırılır (`git-files` hariç; 320px'te sığdığı ölçüldü). Commit edilmedi.
- `typecheck` geçti; `vitest` 1175/1176 (kalan: `cards-api` file events, sandbox `EMFILE`).

QA: geçti

- panel: review → done · work.merge · 2026-12-27 01:13
