---
title: Agent'ın work start çağrısını insan kararına göre aç
created: 2026-12-24
status: done
plan: PLAN-019
story: STORY-014
---

Karar ([[HD-017]]): agent iş başlatabilir, ama başlattığı oturum başka iş başlatamaz ve otomatik zincir açmaz. [[JOB-116]]'dan sonra yapılır.

## Yapılacaklar

1. Önce doğrula: panelin açtığı oturumun Bash'inde `CLAUDECODE` ve `CLAUDE_CODE_SESSION_ID` var mı; worktree sandbox'ından panele ulaşılıyor mu. İkincisi yalnız projede yerel port izni açıksa beklenir ([[HD-013]]).
2. CLI çağıranın session id'sini isteğe eklesin.
3. Agent'tan gelen başlatmada panel otomatik zincir kurmasın ve yeni oturumu "agent başlattı" diye işaretlesin; öyle bir oturumdan gelen başlatmayı reddetsin.
4. Karta kimin başlattığı not düşülsün.
5. Agent'ların komutu bilmesi için `of-card` skill'ine ve şablonuna kısa bir satır.

## Kabul ölçütleri

- [x] Bir agent kart işini yeni oturumda başlatır; kartta bunu bir agent'ın başlattığı yazar.
- [x] O oturumun kendisi iş başlatamaz ve nedenini söyleyen bir hata alır.
- [x] O oturum bitince sonraki aşama kendiliğinden başlamaz.
- [x] İnsanın başlattığı işlerde otomatik akış değişmemiştir.

- panel: todo → doing · work.start · 2026-12-25 14:31

## Yapıldı

- **Ön doğrulama:** panelin açtığı oturumun Bash'inde `CLAUDECODE` ve `CLAUDE_CODE_SESSION_ID` var, id panelin kaydıyla aynı. Bu projenin worktree sandbox'ından çalışan panele ulaşıldı (`GET /api/project` → 200).
- CLI çağıranın session id'sini `caller` alanında gönderir. Panel yeni oturumu işaretler, karta `started by an agent (session …)` yazar, zincir açmaz. İşaretli oturumun isteğini 403 ile reddeder. Ayrıntı: [[AD-022]].
- `of-card` şablonuna kısa bir bölüm eklendi; README ve `docs/spec.md` güncel.
- **Denendi:** derlenmiş CLI ve ayrı panel süreciyle, geçici projede. Sahte `claude` kendi oturumundan ikinci kartı başlatmak istedi ve nedenini söyleyen hatayı aldı; ikinci kart `todo` kaldı.
- **Testler:** tip kontrolü temiz, 910 testin 909'u geçti. Düşen, sandbox'ta `EMFILE` alan `cards-api.test.ts` dosya izleme testi.
- **Denenmedi:** gerçek `claude` ile oturum açmak; subagent'ın aynı session id'yi taşıdığı.

**Kalan, insanın yapacağı:**

- Bu projedeki `.claude/skills/of-card/SKILL.md` değişmedi: sandbox o klasöre yazdırmıyor. Yeni sürüm yayınlanınca panelin şablon güncelleme listesinden alınır.
- Merge'den sonra paneli derleyip yeniden başlat. Eski panel `caller` alanını yok sayar: yeni CLI'yla gelen agent isteğini insanınki sanıp zincir açar.

## QA

QA: geçti

Commit'lenmemiş diff dört kabul ölçütüne göre kontrol edildi.

| Ölçüt | Kanıt |
|---|---|
| Agent başlatır, kartta yazar | `work-start-command.test.ts` "starts for an agent…": kartta `work.start` satırı ve `started by an agent (session …)` notu |
| O oturum başka iş başlatamaz | Aynı test: hata nedeni yazıyor, kart değişmiyor, ikinci oturum açılmıyor |
| Sonraki aşama kendiliğinden başlamaz | "goes on to the next stage…" testi. `caller === null` koşulu geçici olarak silinince test düştü, yani korumayı gerçekten ölçüyor |
| İnsanın akışı aynı | Aynı testin ikinci yarısı; `/start` route'u `caller` olarak `null` geçiyor |

- Tip kontrolü temiz. 910 testin 909'u geçti; düşen, sandbox'ta `EMFILE` alan `cards-api.test.ts` dosya izleme testi. `card-work.test.ts`'in CLI testi `dist/` derlenmeden düşer, derleyince geçti.
- Yeni test eklenmedi: mevcutlar ölçütleri kapsıyor.
- Denenmedi: gerçek `claude` oturumu; subagent'ın aynı session id'yi taşıdığı.
- Bilinen sınır (HD-017, fren): agent `claude -p`'yi kendisi açarsa ya da isteği `curl` ile atarsa engellenmez.
- Release notu: npm'deki son sürüm 0.1.5'te `work start` yok (paket indirilip bakıldı), repo'daki `package.json` ise 0.1.4. Skill'deki yeni satır `work start`'ı içeren bir sürüm yayınlanana kadar pin'li komutla çalışmaz; sonraki sürüm en az 0.1.6 olmalı.

- panel: review → done · work.merge · 2026-12-25 19:42
