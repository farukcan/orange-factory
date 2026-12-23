---
title: Kart formu şemadan çıkar, kart tek istekte alanları ve gövdesiyle yazılır
status: active
created: 2026-12-23
meeting: MTG-006
---

**Karar:**

1. **Alanlar.** Rolü olmayan sınıflarda `created` dışındaki tüm alanlar. Rollü sınıflarda (AD, MD, HD, MTG) yalnız zorunlu alanlar, `status` ve `created` hariç. `schema.yaml`'a form için ayar eklenmez.
2. **Zorunlu alan boşsa** ve formda doldurulabiliyorsa oluşturma engellenir. Doldurulamayan alan (HD `options`) engellemez; kart geçersiz görünür. Engel yalnız formda: server ve `card new` bugünkü gibi eksik karta izin verir.
3. **Nesne listesi** (HD `options`) formda salt okunur, "Oluşturduktan sonra Ham'da düzenle" notuyla. Satır düzenleyici kapsam dışı.
4. **İstek.** `/api/cards/new` alanları ve gövdeyi de alır, kart tek seferde yazılır. Id, dosya adı ve `created` server'da kalır; şemada olmayan alan 400 alır.
5. **Kod.** Form `FieldInput`'u doğrudan kullanır, `CardForm` modala taşınmaz. Yalnız gövde bölümü ortak bileşene ayrılır ([[MD-023]]).

**Neden:** rollü kartların kalan alanlarını (`session`, `decision`, `decided_at`, `contest_note`) panel ve agent'lar yazar. Oluşturup sonra ayrıca kaydetmek yarım kart bırakabilir. `CardForm` diskteki dosyanın buffer'ına bağlı, modalda dosya henüz yok.

**İtirazlar:** designer her zorunlu alanı engellemek, architect hiç engellememek istemişti; ikisi de 2. maddeye geldi. 5. maddede oy 3-1: developer `CardForm`'un prop'larını daraltıp modalda kullanmayı savundu, çünkü alan döngüsü ve gövde orada hazır.

**Etkilediği işler:** [[STORY-007]], [[JOB-068]], [[JOB-070]], [[JOB-071]].
