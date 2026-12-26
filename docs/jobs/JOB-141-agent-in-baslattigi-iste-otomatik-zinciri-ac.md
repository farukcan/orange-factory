---
title: Agent'ın başlattığı işte otomatik zinciri aç
status: done
created: 2026-12-26
---

**Ön koşul:** [[HD-021]]'de 1. seçenek seçilmeden başlama. Başka bir şey seçilirse bu iş yapılmaz. Önceki iş: [[JOB-117]].

## Yapılacaklar

1. `server/work/start.ts`: `beginChain` çağrısındaki `caller === null` koşulunu kaldır; ana klasörde yine zincir açılmaz.
2. `server/work/auto-start.ts`, `startNext`: biten oturum `isAgentStarted` ise yeni oturumu `noteAgentStarted` ile işaretle. İki değişiklik birlikte gider: ikincisi olmadan otomatik başlayan QA yeni kart başlatabilir.
3. HD-017'yi anlatan kod yorumlarını düzelt: `start.ts`, `start-default.ts`, `source.ts`, `auto-start.ts`.
4. `test/work-start-command.test.ts`: zincirin açılmadığını bekleyen testi yeni kurala göre değiştir.
5. `docs/spec.md`: "Kendiliğinden başlatma" ve `work start` bölümleri. [[MD-032]] ve [[AD-022]]'ye HD-021'ye link veren kısa bir not.

**Kapsam dışı:** art arda başlatılan iş sayısına sınır; insanın "Geri gönder"inin davranışı ([[AD-022]]).

## Kabul ölçütleri

- [x] Agent'ın başlattığı iş `review`'a gelince QA kendiliğinden başlar.
- [x] O QA oturumu `work start` deyince 403 ve nedenini alır, ikinci kart değişmez.
- [x] Zincirde her aşama yine en çok bir kez başlar: QA kartı `doing`'e döndürürse developer kendiliğinden başlamaz.
- [x] İnsanın başlattığı işlerde akış ve işaretler değişmemiştir.

**Doğrulama:** typecheck ve testler; 2. maddedeki işaret satırı silinince ilgili test düşmeli.

- panel: todo → doing · work.start · 2026-12-26 23:24
- panel: started by an agent (session 54a8e028-07cb-40d0-9868-2c25a40ccd7c) · 2026-12-26 23:24

## Yapıldı

- Agent'ın `work start`'ı artık zincir açar; zincirin açtığı her oturum "agent başlattı" işaretini alır.
- `docs/spec.md`, README, kod yorumları ve `templates/skills/of-card` güncel; [[MD-032]], [[AD-022]], [[STORY-014]]'e not düşüldü.
- **Testler:** tip kontrolü temiz, 1169 testin 1168'i geçti; düşen, sandbox'ta `EMFILE` alan `cards-api.test.ts`. İşaret satırı silinince yeni test düşüyor.
- **Denenmedi:** gerçek `claude` oturumu.
- **İnsana kalan:** merge'den sonra paneli derleyip yeniden başlat. `.claude/skills/of-card` yeni sürümden sonra panelin şablon güncelleme listesinden alınır.

## QA

QA: geçti

Commit'lenmemiş diff dört kabul ölçütüne göre kontrol edildi (dalda commit yok).

| Ölçüt | Kanıt |
|---|---|
| Agent'ın işi `review`'a gelince QA başlar | `work-start-command.test.ts` "goes on to the next stage…". `caller === null` geri konunca test düşüyor |
| QA oturumu `work start` deyince reddedilir | Aynı test: neden yazıyor, kart değişmiyor. `noteAgentStarted(next)` silinince test düşüyor. 403 kontrolü `startDefault`'ta kart okunmadan önce, yani ikinci kart için de aynı |
| Her aşama zincirde bir kez | Aynı test: kart `doing`'e dönünce yeni oturum açılmıyor |
| İnsanın akışı aynı | Aynı testin ikinci yarısı: zincir açılıyor, işaret yok |

- Tip kontrolü temiz. 1169 testin 1168'i geçti; düşen, sandbox'ta `EMFILE` alan `cards-api.test.ts`. `work-start-command.test.ts` art arda 3 kez geçti.
- Yeni test eklenmedi: mevcut test ölçütleri kapsıyor.
- Denenmedi: gerçek `claude` oturumu.
- Not (hata değil): insan "Geri gönder"de yeni oturum seçerse o oturum işaretsizdir; insan hareketi olduğu için beklenen davranış.

- panel: review → done · work.merge · 2026-12-26 23:32
