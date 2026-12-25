---
title: "Görsel editör: kayıp politikası ve desteklenen sözdizimi"
created: 2026-12-23
status: approved
feature: FEAT-012
---

Görsel editörün ([[STORY-008]]) markdown'a ne yapabileceği. Dayanak: [[HD-012]], [[MD-026]], ölçümler [[JOB-072]].

## Kayıp politikası

1. Açmak, bakmak, mod değiştirmek dosyayı değiştirmez. Editörün çıktısı kaynakla aynıysa "kaydedilmemiş" görünmez; geri alınca da.
2. Düzenlemede yalnız dokunulan üst düzey blok (paragraf, liste, tablo) yeniden yazılır; diğerleri bayt bayt kalır.
3. Yeniden yazılan blokta yalnız biçim değişebilir: tablo hizası, `~` önüne `\`, listede boş satır, `~~~` ve girintili kod yerine ` ``` `, `===` başlık yerine `#`.
4. Frontmatter ile gövdenin baş ve sondaki boş satırları editöre verilmez, olduğu gibi geri eklenir.
5. Anlam kaybı kabul edilmez. `[[ID]]` hiçbir yerde `\[\[ID]]` olmaz.

## Sözdizimi

| Durum | Sözdizimi |
|---|---|
| Görsel düzenlenir | başlık, paragraf, kalın, italik, üstü çizili, satır içi kod, link, görsel, liste, görev listesi, tablo, alıntı, ayraç, kod bloğu |
| Özel görünür, metin olarak düzenlenir | `[[ID]]` link gibi, mermaid diyagram olarak |
| Korunur, düz metin ya da kaynak olarak görünür | HTML ve yorumlar, dipnot, `$…$`, `> [!NOTE]`, `:::`, kod bloğunun dil sonrası bilgisi |
| Blok düzenlenince biçimi değişir | `[metin][ref]` → `[metin](url)`; eksik tablo hücresi boş hücre olur |

Bilinen sınırlar:
- Kaynakta bilerek kaçışlanmış `\[\[ID]]`, o blok düzenlenirse gerçek `[[ID]]` linki olur.
- Kaynak bloklarla eşleştirilemezse Crepe bütün gövdeyi yeniden yazar; o zaman hiç kullanılmayan `[ad]: url` tanımları düşer.
- Formül (`$…$`, `$$…$$`) içindeki LaTeX kaçışları (`\{`, `\\`, `\,`…) korunur ([[JOB-082]]). Şu durumlarda blok düzenlenince yine düşer: formülü vurgu bölüyorsa (`$\{*a*\}$`), formül görselin alt metnindeyse ya da link başlığındaysa, aynı paragrafta `\\$HOME … \\$PATH` gibi ters bölülü `$`'lar varsa.
- Editörde elle yazılan iki `$` arası formül sayılır: `$HOME\.config:$PATH` yazılınca `\.`'nın ters bölüsü düşer. Kaynakta `\$` olan dolarlar formül sayılmaz ([[JOB-105]]).
- Düzenlenen blokta formüldeki `_`, `*`, `[` önüne `\` gelebilir (`$x_{1}$` → `$x\_{1}$`): markdown için aynı metin, LaTeX için değil.

## Referans ve mermaid

- **`[[ID]]`:** link gibi görünür. Tek tık düzenler; çift tık, ⌘/Ctrl+tık ya da imleç içindeyken ⌘/Ctrl+Enter kartı açar ([[JOB-080]]).
- **Mermaid:** varsayılan diyagram. "Düzenle" deyince kod bloğu olarak düzenlenir ([[JOB-081]]).
- İkisi de yalnız görünümdür; dosyadaki metin değişmez.

## Kurulum

```mermaid
flowchart LR
  f[Dosya] --> s[splitMarkdown]
  s -- frontmatter ve boş satırlar --> k[Kayıt]
  s -- gövde --> e[Editör: CrepeBuilder + preserveSource]
  e -- "getMarkdown: kayıt, mod değişimi" --> k
```

- `CrepeBuilder`, `preserveSource: true`, `tabIndent: false`; LaTeX, AI ve MDX eklenmez ([[AD-004]]).
- Parser'a bir ek: formüldeki kaçışlar metinde ham kalır; serializer onları aynen yazar (`math-escapes.ts`).
- Kaynaktaki `\$` görünmez bir mark taşır ve yine `\$` yazılır (`escaped-dollar.ts`, [[AD-018]]).
- Koda çevrilen seçimdeki satır sonu ve görsel kendisi olarak yazılır; kod onların iki yanında ayrı ayrı durur (`escaped-dollar.ts`, [[JOB-123]]).
- Serializer'a iki ek daha: `[[ID]]` ve `[!NOTE]` kaçışını geri alan text handler, kod bloğu şemasında `meta`.
- Markdown her tuşta üretilmez: 46 KB'lık `docs/spec.md`'de bir üretim 0,7 sn'ye kadar sürdü. İlk değişiklikte "kaydedilmemiş" işaretlenir, metin kayıtta ve mod değişiminde alınır.
