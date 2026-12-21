---
title: Kartı anan oturum araması alt dizgi eşleşmesiyle kalacak
status: active
created: 2026-12-22
agent: developer
---

**Karar:** Kart sayfasındaki "Bu kartı anan oturumlar" bölümü ([[JOB-063]]) mevcut aramayı olduğu gibi kullanır; kart id'si
için tam kelime eşleşmesi eklenmedi.

**Gerekçe:** Yanlış eşleşme ancak bir sınıf 999 kartı geçince olur (`JOB-100`, `JOB-1000`'i de bulur). İstemcide
ayıklanamaz (yalnız 3 parça gelir); sunucuda yapmak aramaya ayrı bir mod eklemek demek.

**Geri alma / yükseltme:** `server/sessions/search.ts` içinde id biçimindeki sorguya kelime sınırı. Not,
`web/src/work/card-work.ts` içindeki `shortcut:` yorumunda da duruyor.
