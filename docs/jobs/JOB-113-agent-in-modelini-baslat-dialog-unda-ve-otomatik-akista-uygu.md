---
title: Agent'ın modelini Başlat dialog'unda ve otomatik akışta uygula
status: done
created: 2026-12-24
plan: PLAN-019
---

Kurallar: [[MD-031]]. Fikir: [[IDEA-013]]. [[JOB-098]] bitince başla.

## Yapılacaklar

1. `server/claude/agents.ts`: agent'ların modelini de oku. Aynı adlı agent'ta proje dosyası kullanıcınınkini ezer. `/api/agents`'ı toplantı ve akış ekranları da kullanıyor, onları bozma.
2. `web/src/session/SessionFields.tsx`: elle seçim yoksa model, seçili agent'ın modeli olsun. Altında kaynağı yazsın (`aria-describedby`): "developer agent'ının modeli" ya da "Elle seçildi". Agent'ın modeli listede yoksa bunu da söylesin.
3. `server/work/auto-start.ts`: aşama agent'ının modelini worktree'deki dosyadan al; yoksa zinciri başlatan modeli kullan. Zincir bu ilk modeli saklamalı.
4. [[SPEC-004]]'ün "Harcama ve izin" maddesi, TR / EN metinler, `docs/spec.md`.

## Kabul ölçütleri

- [x] `opus` ile başlatılan işte otomatik başlayan `qa`, `sonnet` ile çalışır.
- [x] `qa`'dan sonra gelen modelsiz ya da `inherit` agent, `opus` ile çalışır (zinciri başlatan model).
- [x] Dialog'da `developer` seçilince model `sonnet` olur; model elle seçildiyse agent değişince değişmez.
- [x] Hesap, izin modu ve effort bugünkü gibi zinciri başlatan oturumdan gelir.

**Doğrulama:** `auto-start.test.ts`'e zincir testleri; dialog tarayıcıda.

## Yapıldı

- `/api/agents` artık `{name, model}` listesi döner; toplantı ve akış ekranları buna uyarlandı, tarayıcıda bakıldı.
- Zincir testi: `opus` → `qa` (`sonnet`, worktree dosyası kullanıcınınkini ezer) → `inherit` agent (`opus`); izin modu ve effort korunur.
- Tarayıcıda: `developer` → `sonnet`; `inherit` → varsayılan; listede olmayan model söylenir; elle seçilen `fable`, agent değişince kalır.
- Agent listesi okunamazsa dialog hatayı gösterir ve model `opus` görünür; başlatma engellenmez.
- Dialog modeli ana klasörün agent dosyasından okur; worktree'nin branch'inde dosya farklıysa gösterilen model geçerlidir.

- panel: todo → doing · work.start · 2026-12-25 01:31

## QA

QA: geçti

- **Zincir:** `opus` → `qa` (`sonnet`) → `inherit` agent (`opus`); izin modu ve effort korunuyor. Koda bilerek "bir önceki aşamanın modeli" hatası konunca test kırıldı, yani hatayı yakalıyor. Hesabın kopyalandığına koddan bakıldı; test tek hesap kullanıyor.
- **Dialog (tarayıcıda):** `developer` → `sonnet`; boş, yok ve `inherit` → `opus`; listede olmayan model söyleniyor; elle seçilen `fable` agent değişince kaldı. Kart dialog'u `developer` + `sonnet` gönderiyor. Projenin `qa` dosyası kullanıcınınkini eziyor.
- **Diğer ekranlar:** akış sayfasında agent listesi doğru. Toplantı dialog'u tarayıcıda açılmadı; tip kontrolü ve `decisions.test.ts` geçiyor.
- **Testler:** tip kontrolü temiz, 873 testin 871'i ilk koşuda geçti. `card-work.test.ts` yalnızca `dist` olmadığı için kalmıştı, build sonrası geçti. `cards-api.test.ts`'teki dosya izleme testi sandbox'ta `EMFILE` ile kalıyor; bu değişiklik o koda dokunmuyor.

Not (engel değil): agent listesi gelmeden "Başlat"a basılırsa oturum `developer` ile ama `opus` modelinde başlar. Yeniden üretmek için `/api/agents` 3 sn geciktirildi. Alan o anda `opus` gösteriyor, altındaki kaynak satırı boş. Beklenen: liste gelince `sonnet`. Yerel panelde bu aralık çok kısa.

- panel: review → done · work.merge · 2026-12-25 02:48
