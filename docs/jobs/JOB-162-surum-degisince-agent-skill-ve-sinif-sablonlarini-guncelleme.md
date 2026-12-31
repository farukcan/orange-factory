---
title: Sürüm değişince agent, skill ve sınıf şablonlarını güncelleme listesine düşürme
status: doing
created: 2026-12-27
---

**Sorun:** Her yeni panel sürümünde kart komutunu içeren takipli dosyaların hepsi "Şablon güncellemeleri"ne düşüyor. 0.1.4 → 0.1.7 geçişinde listede 25 satır var: 18'inde şablonun tek farkı sürüm numarası, 5'inde içerik de değişmiş (4 `index.yaml` ve `of-card`), 2'si yönetilen satır (`CLAUDE.md`, allow kuralı). Gerçek şablon değişikliği bu gürültüde kayboluyor. main'e her push yeni patch sürüm olduğu için sık tekrarlanıyor.

![Yalnız sürüm numarası farklı olan şablon güncellemesi](../assets/sablon-guncellemeleri-surum-farki.png)

**Neden:** `{{cli}}`, `npx -y orange-factory@<sürüm>` olarak dosyalara yazılıyor (`server/config.ts` `CLI`, `server/catalog/install.ts` `renderTemplate`). `server/catalog/updates.ts` `updateOf` bu metnin sha256'sına bakıyor: sürüm değişince hash de değişiyor. `CLAUDE.md` bloğu ve allow kuralı da aynı nedenle güncelleme oluyor (`server/catalog/managed.ts`).

**Kısıt:** [[HD-002]] exact pin seçti: izin sorulmadan çalışan kod bilinen sürüm olsun, CLI ile panel aynı sürümde kalsın.

**Karar (insan, 2026-12-27, sohbette):** pin tek dosyaya taşınır. Şablonlar sürümsüz, sabit bir komut yazar (ör. `node .orange-factory/cli.mjs card new …`); sürüm yalnız o dosyada durur ve `npx -y orange-factory@<sürüm>`'ü o çağırır. Sürüm değişince tek dosya güncellenir, allow kuralı sabit kalır, [[HD-002]]'nin exact pin'i korunur.

Bilinen bedel: allow kuralı projedeki, agent'ın da değiştirebileceği bir dosyaya izin verir.

Seçilmeyenler: pin farklarını listede tek satırda toplamak (her sürümde yine 20 civarı dosya git'te değişir); pin'i gevşetmek ([[HD-002]]'yi bozar).

**Yapılacak**
1. Sürümü taşıyan script'i ekle: argümanları ve exit code'u aynen geçirir. Kurulum yazar, sürüm değişince güncelleme listesinde tek satır olur. Git'e girer ki worktree'de de bulunsun.
2. `{{cli}}`'yi sabit komuta çevir: şablonlar, `CLAUDE.md` bloğu ve allow kuralı birlikte.
3. Eski pin'li kurulumlar için geçiş: bir kerelik güncelleme kabul; yerelde değişmiş dosyalar ezilmez, eski allow kuralı yenisiyle değişir.
4. `docs/spec.md` (Kurulum, Güncellemeler, Yayın) ve [[KNW-003]]'teki pin anlatımını güncelle.

**Kabul**
- [ ] Şablon içeriği aynıyken sürüm değişince agent, skill ve `index.md` dosyaları tek tek güncelleme olarak çıkmaz.
- [ ] İçeriği gerçekten değişen şablon eskisi gibi fark, uygula ve atla ile listelenir.
- [ ] Sürüm yükseltildikten sonra `card new` izin sormadan çalışır; worktree oturumunda da.
- [ ] Eski pin'li proje geçişten sonra bir sonraki sürümde temiz liste görür.

**Doğrulama:** `test/catalog.test.ts`'e iki test: yalnız sürüm farkı ve gerçek içerik farkı. Typecheck ve testler; deneme klonunda eski pin'li kurulumdan yükseltme; `node bin/orange-factory.js validate docs`.

**Öncelik:** MVP şartı ([[HD-025]]); [[JOB-181]]'den önce yayınlanmalı.

- panel: todo → doing · kanban · 2026-12-31 13:29
