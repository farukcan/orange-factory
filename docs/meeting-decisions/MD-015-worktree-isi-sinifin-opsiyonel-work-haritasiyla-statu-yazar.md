---
title: "Worktree işi sınıfın opsiyonel work: haritasıyla statü yazar; harita yoksa kartı değiştirmez"
status: active
created: 2026-12-16
meeting: MTG-004
---

**Karar:** Panel kodunda hiçbir statü adı geçmez. Statü yazımı, sınıfın `index.yaml`'ındaki opsiyonel `work:` haritasından gelir:

```yaml
# docs/jobs/index.yaml
work:
  field: status
  start:     {todo: doing}
  review:    {doing: review}
  send_back: {review: doing}
  merge:     {review: done}
  discard:   {doing: todo, review: todo}
```

- **Yazım kuralı:** `next = work[eylem][kartın şu anki statüsü]`; `undefined` ise yazılmaz. Agent kartı başka bir statüye taşıdıysa ezilmez. Yazma okuma-karşılaştır-yaz yapar (statü hâlâ anahtarsa), `rewriteCard` ile.
- **Harita yoksa** panel kart frontmatter'ına hiç dokunmaz; başlat, merge ve discard yine çalışır, yalnız işaret gösterilir. Bu kısıt her sınıf için geçerlidir: **worktree her sınıfta açılabilir** (STORY, SPEC, FEAT, JOB, …), "Başlat" her kartta vardır.
- **Doğrulama:** `classes.ts` zod şemasına tek alan (`work`, `.strict()`, `nullable().default(null)`); `loadClass` içinde her anahtar ve değer `schema.properties[field].enum`'unda değilse sınıf `error` alır ve `validate` exit 1 verir. Bilinmeyen anahtar da hata.
- **İz:** panelin her yazımı kartta görünür kalır (ör. "panel: doing → review · tur bitti").
- **Aşamalı gelir:** A1'de `start`, A2'de `review` ve `send_back`, A3'te `merge` ve `discard`.
- **Başlatma:** `work.start` varsa [[MD-006]]'nın kutusu geçişi gösterir ("todo → doing"), varsayılan işaretli, insan kaldırabilir. Başlatma prompt'una statü kuralı yazılmaz; gerekirse akıştan gelen şablon parametresidir.
- **Farklı agent'lar:** başlatma agent seçer (`--agent`; varsayılan kartın son oturumundaki agent). "Geri gönder"in hedefi seçilir: iş alanının oturumlarından biri ya da aynı worktree'de agent seçilerek yeni oturum; varsayılan son oturum. Kartın oturumları ([[MD-005]]) başlama sırasıyla listelenir, her satırda agent adı görünür; adı transcript'teki son `{"type":"agent-setting","agentSetting":…}` kaydından okunur (belgesiz format, `shortcut:` yorumu; kayıt yoksa `null`; subagent için `.meta.json` `agentType`). Merge iş alanı başına bir kez, tek squash commit ve yalnız insan tarafından yapılır.
- **Kategori yok:** statü kategorisi (todo/active/done) yazmada hedefi belirsiz bırakır ve ikinci bir eşleme ister; gerekirse [[FEAT-010]] ekler.

**Gerekçe:** Panelin statü adını bilmesi akışı katılaştırır; insanın kısıtı akışın projeye göre değişmesi ve aşamalarında farklı agent'ların çalışmasıydı. Kanban sütunları zaten şema enum'undan geliyor (`web/src/cards/views/kanbanColumns.ts`); `review` eklemek iki şema satırıdır. Linear ve GitHub Projects de otomasyonu "şu olay → şu statü" haritasıyla yapıyor. Developer: S–M; en riskli nokta yazımda yarış.

**İtirazlar:** product-manager Tur 1'de "panel statü yazmamalı" dedi; Tur 2'de kastının panel koduna gömülü statü olmadığını belirtip haritayı kabul etti (iki şart: yazımın kartta görünür izi, `work.start` kutusu). researcher kategori önerdi, geri çekti.

**Etkilediği işler:** [[SPEC-003]] (kartlar, inceleme, merge, aşamalar); [[MD-006]] bunun içinde `work.start` olarak devam eder; `server/cards/classes.ts`, `rewrite.ts`, `StartDialog`; şablon `index.yaml`'ları; [[FEAT-010]].
