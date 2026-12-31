---
title: İngilizce sınıf başlıklarını TR panelde Türkçe kuralla büyütme
status: done
created: 2026-12-30
qa: passed
---

[[JOB-153]] QA'sında görüldü. Kapsam dışı olduğu için ayrı iş.

**Adımlar:** paneli TR yap, herhangi bir sayfayı aç (ör. `#/flow/docs/jobs`).

**Olan:** başlığı İngilizce olan sınıflar Türkçe kuralla büyüyor: sidebar ve Akış sekmelerinde "STORİES" gibi; "Meetings", "Human decisions", "Agent decisions" başlıkları da aynı kutularda (`lang="tr"`, `uppercase`).

**Olması gereken:** sınıf başlığı yazıldığı gibi gösterilir ya da Türkçe kuralla bozulmaz. Başlık projenin verisi, dili bilinmiyor: [[AD-043]] (yazıldığı gibi göster) uygulanabilir.

**Doğrulama:** TR panelde sidebar, Akış sekmeleri ve sınıf sayfası başlığında "STORİES", "MEETİNGS", "DECİSİONS" görünmez.

**Aynı neden, sınıf sayfasının üst satırında** ([[JOB-153]] QA, 2026-12-31): klasör yolu büyütülüyor: `#/cards/docs/stories` → "STORY / DOCS/STORİES"; `ideas`, `human-decisions`, `meeting-decisions`, `agent-decisions`, `meetings` de aynı. Yol yazıldığı gibi görünmeli.

- panel: todo → doing · work.start · 2026-12-31 19:43

## Sonuç (2026-12-31, dal `of/JOB-184`, commit yok)

Sınıf başlığı ve klasör yolu yazıldığı gibi ([[AD-050]]): sidebar, Akış sekmeleri, sınıf sayfası başlığı ve üst satırı (bozuk sınıf dahil),
"Yeni kart" ve "Agent'a yazdır" dialog başlıkları. Menüde sınıf adları artık büyük harfli değil, sayfa başlığı küçük harfli değil (EN panelde de).

- Gerçek panel (bu daldan build, repo klonu, headless, TR, 1440px, koyu): sidebar, Akış, sınıf sayfası ve iki dialog okundu; "STORİES" / "DOCS/STORİES" yok.
- `test/class-title-case.test.ts` eklendi (3 test). Typecheck geçti.
- `npm test`: her koşuda farklı 2–8 test düşüyor (dosya izleme EMFILE, sandbox; zaman aşımları), değiştirilen dosyaları kullananlardan değil.
- Bakılmayan: açık tema ve 390px (yalnız `text-transform` değişti).
- Kapsam dışı, aynı neden: oturum adı ve agent/skill dosya adı olan sayfa başlıkları TR panelde Türkçe kuralla küçültülüyor ("I" → "ı").
- Post-change review temiz.


## QA (2026-12-31)

QA: geçti

- **Gerçek panel** (bu daldan build, repo klonu, İngilizce yapılmış sınıf başlıkları, TR): 1440 ve 390px'te 8 sınıf sayfası, Genel Bakış, Kararlar, Akış ve bir kart sayfası tarandı; sınıf adı ya da klasör yolu büyütülmüş / küçültülmüş değil, "STORİES", "MEETİNGS", "DECİSİONS", "DOCS/…İ" yok. "Yeni kart" ve "Agent'a yazdır" dialog başlıkları ve bozuk sınıf sayfası da yazıldığı gibi. Akış sekmeleri ve 390px görüntüyle açık temada bakıldı.
- **Test:** `test/class-title-case.test.ts`'e 2 test eklendi (yeni kart dialog başlığı, bozuk sınıf); 5/5 geçti. Typecheck geçti.
- **Tüm testler** (değişiklik eklenmeden önceki koşu): 1558/1560; kalan 2'si ortamdan (`cards-api` dosya olayı EMFILE; `card-work` CLI testi `dist` yokken, build sonrası geçti).
- **Bakılmayan:** koyu tema ayrıca denenmedi (değişen yalnız `text-transform`).
- **Kapsam dışı:** [[JOB-195]] (skill / oturum adlı sayfa başlığı TR'de "uı-kıt").

- panel: review → done · work.merge · 2026-12-31 22:49
