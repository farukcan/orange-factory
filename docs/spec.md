# Orange Factory — Spec

Bir proje klasöründe `npx` ile çalışan, loopback-only agentic panel. Tema ve panel yapısı
RemotionLab admin panelinden (industrial-mono) gelir; generic modülleri oradan port edilir.

> Durum: onaylandı (2026-12-14). Kararlar soru turlarıyla alındı.
> "Varsayım" ile işaretli maddeler soru turunda sorulmadı, itiraz edilebilir.

## 1. Kararlar özeti

| Konu | Karar |
|---|---|
| Dağıtım | Panel kodu pakette yaşar; projeye sadece veri yazılır. npm'de public `orange-factory` (MIT): panel `npx orange-factory` (sürümsüz), agent'ların kart komutu `node .orange-factory/cli.mjs`, o da `npx -y orange-factory@<sürüm>` çağırır (exact pin, HD-002). Yayın CI'dan (§8) |
| Kod kaynağı | RemotionLab `admin/` generic kısımları port edilir; jobs/gates/videos/channels çıkar. RemotionLab'a dokunulmaz |
| Stack (varsayım) | Node ≥ 22, Hono, Vite + React 19 + TS. Server derlenmiş JS olarak paketlenir |
| Editör | Monaco: her dilde renklendirme. Language service yalnız JSON'da (renk + sözdizimi hatası; worker ilk JSON dosyasında yüklenir); TS / CSS / HTML / YAML'da yok. Markdown'da ayrıca görsel editör: Milkdown Crepe (§3.4), kendi chunk'ında, ilk açılışta yüklenir |
| UI dili | TR + EN (i18n, tipli sözlük, kütüphane yok) |
| Tema | RemotionLab industrial-mono; Sistem (varsayılan) / Açık / Koyu, seçim tarayıcıda (panel başına) |
| Port | Proje başı panel; port `4300 + sha256(yol) % 700`, doluysa sıradaki boş port (en çok 50 deneme). Çalışan paneller `~/.orange-factory/panels/`'ta kayıtlı; sidebar'dan birbirine geçilir (§7) |
| MVP | Kart sistemi + dosya, Claude oturumları, Init + skill/agent, Toplantı + kararlar |

## 2. Mimari

```mermaid
flowchart LR
  subgraph pkg["orange-factory paketi"]
    cli["bin: orange-factory<br/>serve · validate · card new · work start · hooks install"]
    server["server (Hono)<br/>cards · sessions · files · git · usage"]
    web["web (Vite + React)<br/>Monaco · Milkdown · MD preview · views"]
    tpl["templates/<br/>skills · agents · cards"]
    hk["dist/server/hooks/<br/>derlenmiş hook script'leri"]
  end
  subgraph proj["hedef proje"]
    of[".orange-factory/<br/>config.yaml · hooks/ · cache/"]
    claude[".claude/<br/>skills/of-* · agents/ · settings.local.json"]
    cards["**/schema.yaml olan klasörler<br/>(kart sınıfları)"]
  end
  cc["Claude Code<br/>claude -p · terminal oturumları"]
  cli --> server --> web
  tpl -- "init: kopyala" --> claude & cards
  hk -- "hooks install: kopyala" --> of
  server <--> cards
  server <--> cc
  cc -- "hook: inbox" --> of
```

**Hedef projede oluşan yapı**

```
<proje>/
├── .orange-factory/
│   ├── config.yaml     # proje adı, dil, kart klasörü, kurulu şablon dosyalarının sha256'sı
│   ├── cli.mjs         # agent'ların çağırdığı komut; sürüm pin'i yalnız burada (commit edilir)
│   ├── hooks/          # panelin "Kur"duğu plain-node hook script'leri (gitignore; her tool call'da çalışır, hızlı olmalı)
│   └── cache/          # gitignore: inbox, attachments (mesaj ekleri), history (dosya yedekleri), panel-sessions, agent-started, panel-language, waiters, probe kopyaları
├── .claude/skills/of-*/, .claude/agents/*.md, .claude/settings.json (`card new` allow kuralı),
│   .claude/settings.local.json (hook kayıtları, commit edilmez)
├── CLAUDE.md                                  # Init'in işaretli Orange Factory bloğu (`<!-- orange-factory:start -->`)
└── <herhangi bir yer>/<sınıf>/schema.yaml …   # kart sınıfları
```

Hook'lar paketten değil projeye kopyalanan script'ten çalışır: `npx` cache yolu kalıcı değil
ve her tool call'da npx çalıştırmak yavaş.

## 3. Kart sistemi

### 3.1 Keşif ve hiyerarşi

- `schema.yaml` içeren **her klasör** bir kart sınıfıdır (`node_modules`, `.git`, gitignore hariç).
- Sınıfın `schema.yaml`'sız alt klasörleri **grup**tur (aynı şema; panelde ağaç düğümü).
- `schema.yaml`'lı alt klasör ayrı bir sınıftır, grup sayılmaz.
- Her keşfedilen sınıf sidebar'ın "Kartlar" bölümüne otomatik eklenir.

### 3.2 Sınıf klasörü

| Dosya | İçerik |
|---|---|
| `schema.yaml` | Frontmatter şeması. [yaml-schema.net](https://yaml-schema.net/) uyumlu = YAML ile yazılmış JSON Schema (2020-12). Sadece doğrulama, UI ipucu yok |
| `index.yaml` | Sınıf ayarları: başlık, önek, ikon, sıra, view'lar, kanban/timeline alanları, sidebar sayacı (badge), relation hedefleri, rol |
| `index.md` | Sınıfın amacı + agent'lar için yazım kuralları (skill gibi okunur) |
| `PREFIX-NNN-slug.md` | Kartlar: frontmatter + markdown gövde |

```yaml
# specs/schema.yaml
type: object
required: [title, status]
properties:
  title: {type: string}
  status: {enum: [draft, review, approved, done]}
  feature: {type: string, pattern: "^FEAT-\\d{3,}$"}
  due: {type: string}
```

```yaml
# specs/index.yaml
title: Specs
prefix: SPEC
icon: file-text
order: 20
views: [table, kanban, tree, timeline]
defaultView: kanban
kanban: {field: status}
timeline: {start: created, end: due}
badge: {field: status, values: [review]}   # opsiyonel: sidebar'daki turuncu sayaç
relations: {feature: features}   # alan → hedef sınıf klasörü (sınıf yolu)
role: null                        # null | agent-decision | meeting-decision | human-decision | meeting (özel UI, bkz. §5)
work:                             # opsiyonel: karttan çalışırken panelin yaptığı statü geçişleri (eski: yeni)
  field: status
  start: {draft: review}          # anahtarlar: start, review, send_back, merge, discard
  by_agent: {review: approved}    # agent'ın kendisinin yaptığı geçiş; panel yazmaz, prompt'a cümle ekler
  agents: {review: architect}     # aşama → o aşamada oturumun başladığı agent
  auto: [review]                  # agent'ı kendiliğinden başlayan aşamalar (agents'ta olmalı)
```

`index.yaml` alanları: `title` ve `prefix` zorunlu. Diğerlerinin varsayılanı: `views: [table]`,
`defaultView` = ilk view, `order` yoksa başlığa göre sona. `icon`: [Lucide](https://lucide.dev) ikon adı
(`file-text`) **veya** emoji; yoksa sidebar'da önek gösterilir. Bozuk `index.yaml` / `schema.yaml` sınıfı
gizlemez: sınıf hatalı işaretlenir, CLI exit 1 verir. `index.yaml`'daki **bilinmeyen anahtar** hata değil uyarıdır
(`CardClass.warnings`; `validate` `warning:` satırı yazar, exit 0): yeni sürümün yazdığı anahtarı eski, pin'li CLI reddetmesin ([[HD-008]]).

`badge:` sidebar'da sınıfın turuncu sayacı: `field` alanı `values`'tan birini taşıyan kart sayısı (0 ise görünmez).
`field` şemada enum olmalı, `values` o enum'da; değilse sınıf hatalı. Akış sayfasında silinen aşama `values`'tan da
çıkar, değer kalmazsa `badge` silinir. Şablonlar: stories/jobs/specs `review`, ideas
`new`, meetings `running`.

`work:` (SPEC-003): panel yalnız kartın şu anki değeri haritada anahtarsa yazar; agent kartı başka yere taşıdıysa
ezmez. Her yazım gövdenin sonuna iz satırı bırakır (`- panel: todo → doing · work.start · 2026-12-17 22:06`). Harita
yoksa panel karta dokunmaz. Bilinmeyen anahtar ya da şema enum'unda olmayan değer sınıfı hatalı yapar. `start`
(Başlat), `review` (tur bitince kendiliğinden ya da "İncelemeye al"), `send_back` (Geri gönder), `merge` ve `discard`
(§4) yazılır.

**Proje akışı** (SPEC-004): aşamalar alanın enum'u (sırasıyla; `default` yeni kartın aşaması), geçişler, aşamanın agent'ı
ve `auto` `work:`'te; ayrı dosya yok. `by_agent`, `agents` ve `auto`'daki aşamalar da enum'da olmalı, `auto` aşamanın
agent'ı `agents`'ta; yoksa sınıf hatalı. Agent'ın var olduğu denetlenmez (kullanıcı seviyesinde olabilir); akış sayfası
bulunmayanı işaretler. **Akış sayfası** (`#/flow`, `web/src/flow/`): rolü olmayan ve `work.field`'ı (yoksa
`kanban.field`'ı) string enum olan her sınıf bir sekme; satır = aşama (sıra, kart sayısı, başlangıç, agent, otomatik,
altı geçiş, sil; başlangıç aşaması silinmez, önce başka aşama başlangıç seçilir). Kaydet (`POST /api/cards/flow`, `server/cards/flow.ts`) sayfanın başladığı akışı gönderir: diskte
değiştiyse ya da kartı olan aşama siliniyorsa 409, yeni çift `loadClass`'tan geçmezse 400. Yalnız değişen anahtarlar
yazılır (yorumlar, diğer alanlar ve değişmeyen dosya aynı kalır), iki dosya da yedeklenir. Aşama yeniden adlandırılmaz:
yenisini ekle, kartları taşı, eskisini sil.

### 3.3 Id, ilişki, doğrulama

- **Id** = dosya adının öneki: `SPEC-012-login-flow.md` → `SPEC-012`. Tek kaynak dosya adı; frontmatter'da tekrar yok.
  Sıradaki numara = sınıftaki (tüm gruplar dahil) en büyük + 1. Önek proje genelinde benzersiz olmalı.
- **İlişkiler**: frontmatter relation alanı (`feature: FEAT-003`, hedef sınıf `index.yaml`'da) **ve** gövdede
  `[[SPEC-012]]` wiki-link. Kart detayında ikisinden de backlink listelenir.
- **Doğrulama**: panel geçersiz kartı işaretler; `orange-factory validate` CLI'ı hata verir (exit 1).
  Agent yazımı hook ile engellenmez. Kontroller: (1) frontmatter şemaya uyar (ajv 2020-12 + `format`'lar),
  (2) relation alanlarındaki ve `[[ID]]` wiki-link'lerindeki id'ler var, relation hedefi doğru sınıfta.
  (3) her id tek dosyada (aynı id'li dosyaların hepsi hatalı işaretlenir). Dosya adı formatı ve önek benzersizliği
  kontrol edilmez; `PREFIX-NNN[-slug].md`'ye uymayan md kart sayılmaz.

### 3.4 View'lar ve kart detayı

- **Tablo**: kolon = şema alanları, filtre, sıralama. Tabloda ve formda alan adı okunur yazılır (`decided_at` →
  "decided at", `web/src/files/preview/keyLabel.ts`), ham anahtar ipucunda kalır ([[MD-046]]). Saat dilimli zaman
  değeri tabloda panelin tarih biçimiyle görünür (ham metin ipucunda), formda alan adının yanında yazılır; kutudaki ve
  dosyadaki metin değişmez.
- **Kanban**: `kanban.field` enum'u sütun; sütun içinde son değişen üstte. Sürükle-bırak sadece alanı yazar
  (YAML yorumları, alan sırası ve diğer alanların yazımı korunur); kendi sütununa bırakmak bir şey yazmaz. Klavyeyle:
  kart linki odaktayken Alt+←/→ komşu sütuna taşır, odak kartta kalır ve taşıma ekran okuyucuya duyurulur.
  Kanban'ın alanı `work.field` ise ve hedef sütun `work.auto`'daysa kart hemen taşınmaz, panel sorar (HD-014, §4
  "Karttan çalışma"): "Taşı ve çalıştır", "Sadece taşı", "İptal".
- **Ağaç/liste**: grup klasörleriyle.
- **Timeline**: `timeline.start/end` tarih alanları.
- **Kart detayı**: "Form" sekmesi (şemadan: enum → select, boolean → checkbox, `format: date` → tarih,
  relation → id seçici; sayı ya da sayı listesi kutusuna yazılan metin atılmaz, değer olur ve altında hata çıkar; sayı ve liste
  kutusunun değeri kutudan çıkınca uygulanır ama yazılır yazılmaz "kaydedilmemiş" sayılır, Dosyalar'da da; nesne ve
  nesne listesi salt okunur (JSON değil, numaralı liste: başlık, altında her alan), Ham'da düzenlenir; gövde Editör / Önizleme / Kaynak) ve "Ham" sekmesi (tüm md Monaco'da). Kart
  Form sekmesiyle açılır (şeması bozuk sınıfta Ham). ⌘S / Ctrl+S odak neredeyse orada kaydeder, kutuda yazılanla birlikte. Yanda ilişkiler +
  backlink'ler. Kaydetme Dosyalar'daki version-checked save'i kullanır, yedek `cache/`'e; "Yedekler" düğmesi
  Dosyalar'daki yedek listesini (göster, geri yükle) editörün altında açar.
- **Markdown modları** (Dosyalar'daki `.md`, kart gövdesi, yeni kart formu; [[STORY-008]], [[SPEC-005]]): Editör (görsel),
  Önizleme, Kaynak (Monaco). Son seçim tarayıcıda hatırlanır; ilk açılış Önizleme, yeni kartta Kaynak (yeni kartta Önizleme
  hatırlanmaz). Agent ve skill dosyalarında Editör yok.
  - Editördeki değişiklik hemen "kaydedilmemiş" sayılır; markdown'ı yalnız Kaydet, ⌘S ve mod ya da sekme değişiminde alınır
    (`web/src/files/useHeldEdits.ts`). Frontmatter ile gövdenin baş ve sondaki boş satırları editöre verilmez.
  - ⌘S / Ctrl+S Dosyalar'da ve Ham sekmesinde de odak neredeyse orada kaydeder (`web/src/files/useSaveKey.ts`).
  - Dosyalar'da Editör'ün üstünde frontmatter özellik satırları olur (`web/src/files/PropertyRows.tsx`): kartta alanlar ve ilişkiler
    şemadan, boş olanlar da; başka dosyada tür değerden çıkar (metin, sayı, evet / hayır, liste). Özellik eklenir ve silinir.
    Nesneler, nesne listeleri ve virgül kutusunun bozacağı listeler (öğesinde virgül olan, karışık türlü) salt okunur, Kaynak'ta düzenlenir (nesneli liste numaralı liste olarak görünür, tüm satır genişliğinde).
    Dokunulmayan frontmatter bayt bayt kalır, değişende yorumlar ve alan sırası korunur; son özellik silinince blok kalkar.
    Geçersiz YAML'da ya da alan listesi olmayan frontmatter'da satır yerine hata çıkar, gövde düzenlenir.
  - Editör metin kadar uzar (en az `36vh`), sayfa kayar; yeni kartta form kayar ([[MD-034]]). Dosya adı ve Kaydet çubuğu,
    reddedilen kaydın uyarısı ve kart gövdesinin mod düğmeleri üstte kalır (`web/src/files/FileHead.tsx`).
  - Kaynak da öyle: kutu metin kadar uzar, sayfa kayar. Monaco yalnız ekran kadardır, orada yapışır ve sayfanın kaydığı yeri
    gösterir; belge boyunda 300 satırda bile yavaşlar (`web/src/files/grow-editor.ts`). Kod dosyaları ve yedekler sabit kutudadır.
  - Editör yüklenemezse yerinde hata kutusu çıkar, metin Kaynak'ta durur.
- **Wiki-link**: önizlemede `[[SPEC-012]]` kart detayına link olur (kod bloklarında değil).
  Fare 400 ms üstünde durunca ya da klavye odağı gelince kartın id'si, statüsü, başlığı ve gövdesi küçük bir kutuda görünür
  (`web/src/files/preview/PeekLink.tsx`, [[MD-044]]). Esc, uzaklaşmak, sayfayı kaydırmak ve tıklamak kapatır; dokunmatikte açılmaz.
  Gövde gelene kadar "Yükleniyor…", olmayan kartta "Kart bulunamadı" yazar.
  Dosya linkleri açıkken (Dosyalar) proje içi `.md` linki de aynı kutuda yolu, başlığı (frontmatter `title`, yoksa baştaki
  `#` başlığı, yoksa dosya adı) ve gövdenin ilk 30 satırını (en çok 4000 karakter) gösterir; olmayan dosyada "Dosya bulunamadı" yazar. Sır ve boyut kuralları aynıdır.
- **Medya**: önizlemede `![](…)` uzantıya göre görsel, video (mp4 / mov / webm / m4v) ya da ses (mp3 / wav / m4a /
  ogg / flac / aac) oynatıcısı olur. Yol dosyaya göre, baştaki `/` proje köküne göre; http(s) URL olduğu gibi,
  başka şema (javascript:, data:) gösterilmez; yalnız görsel olarak `data:image/{png,jpeg,webp,gif};base64` gösterilir. HTML `<img>` etiketi de böyle gösterilir
  (yalnız `src` ve `alt`); başka ham HTML metin kalır. Görsele tıklamak onu görüntüleyicide açar.
- **Editöre görsel ekleme** ([[MD-036]], `web/src/files/visual/images.ts`): Editör modunda yapıştırılan, sürüklenen ya da seçilen
  PNG, JPEG, WebP, GIF (en çok 10 MB; tür ilk baytlardan) imlece ya da bırakılan yere girer, alt metni dosya adı, panodan
  gelen adsız görselde "Ekran görüntüsü"; tablo hücresinde satır içi. Kaydet'e dek belgede base64 kalır. Panoda dosyanın
  yanında metin varsa (Word, Excel) metin yapışır; yalnız dosya adıysa ya da metin yoksa görsel. Editör içi sürükleme
  taşımadır. `/` → Görsel kutusundaki "Dosya seç" tek dosyayı aynı yoldan kutunun yerine koyar (alt metni dosya adı);
  vazgeçince kutu ve yazılmış adres kalır. Reddedilen dosya editörün altında nedeniyle yazılır. Editör açıkken dışına bırakılan dosya sekmede açılmaz.
  Kayıttan sonra editöre dokunulmaz (imleç, undo kalır); metin server'ın döndürdüğü olur.
- **Base64 görseller** ([[MD-035]], `server/files/images.ts`): panelden `.md` / `.markdown` kaydı (`PUT /api/files/file`) ve yeni kart,
  gövdedeki `data:image/{png,jpeg,webp,gif};base64` görsellerini (GFM dipnot metnindekiler dahil) ve `[x]: data:…` tanımlarını markdown'ın yanındaki
  `assets/<sha256'nın ilk 16 hanesi>.<uzantı>` dosyasına yazar, adresi bu göreli yolla değiştirir. Uzantı ilk baytlardan
  gelir. Frontmatter, kod, HTML `<img>`, SVG, bozuk, türü yanlış ya da 10 MB'tan büyük veri bayt bayt kalır. Sıra: sürüm
  kontrolü → görseller (var olan dosyanın üstüne yazılmaz) → yedek → markdown; görsel yazılamazsa kayıt hata verir,
  markdown değişmez. Kayıt yanıtı yazılan `text`'i döner, `version` onun sürümüdür. Yedekten dönme ve kanban taşıması
  (yalnız alan yazan server yazımları) metni dönüştürmez. Görsel dosyası silinmez.
- **Görsel görüntüleyici** (`web/src/lightbox/`, [[MD-029]]): önizlemedeki, oturum timeline'ındaki, Dosyalar'daki ve kart
  galerisindeki (karar formu dahil) görsel aynı modalda açılır. Tekerlek, trackpad, `+` `−` yakınlaştırır; `0` sığdırır, `1`
  gerçek boyut; düğmeleri de var. Sığdırılmış hâlden küçülmez. Yakınlaşmışken sürükleme ve oklar kaydırır; sığdırılmışken
  ← → aynı şeritteki ya da galerideki görsellerde gezer ("2 / 5"). Esc ya da arka plan kapatır, odak tıklanan görsele döner.
  "Yeni sekmede aç" modaldadır. Mermaid ve video burada açılmaz.

### 3.5 Kart işlemleri ve canlı güncelleme

- **Yeni kart** (panel ve `card new`): id = sınıftaki en büyük + 1 (3 hane), slug başlıktan. Frontmatter:
  şemadaki `default`'lar, `title` alanı varsa başlık, `created` alanı varsa bugün (`YYYY-MM-DD`);
  default'u olmayan zorunlu alanlar boş kalır (kart doldurulana kadar geçersiz görünür).
  `POST /api/cards/new` alanları (`fields`) ve gövdeyi (`body`) de alır: alanlar default'ların üstüne yazılır,
  kart tek seferde oluşur. Id, dosya adı ve `created` server'dan gelir; `fields` içinde şemada olmayan alan,
  `title` ya da `created` 400 alır ve dosya yazılmaz. İsteğe bağlı alan `null` gelirse karta yazılmaz (default'u da).
  `card new` alansız ve gövdesiz oluşturur.
- **Yeni kart formu** (panel, [[MD-025]]) şemadan çıkar: başlık, zorunlu alanlar, isteğe bağlı alanlar, gövde (Editör / Önizleme / Kaynak).
  Rollü sınıflarda yalnız zorunlu alanlar sorulur (`status` hariç); `created` hiç sorulmaz. Zorunlu alan boşsa ya da
  sayı alanında ya da sayı listesinde metin varsa kart oluşmaz, hata alanın altında çıkar; nesne listesi (HD `options`) salt okunurdur ve
  engellemez. Bir şey yazıldıysa Esc, Vazgeç, arka plan tıklaması ve sayfadan ayrılma önce sorar.
  ⌘S / Ctrl+S odak neredeyse orada kartı oluşturur, kutuda yazılanla birlikte.
- **Agent'a yazdır** (panel, [[MD-030]]): sınıf sayfasında "Yeni kart"ın yanında, rolsüz sınıflarda. Başlat dialog'unu sınıfın yolu,
  `index.md`'si ve `/of-card` yazılı, düzenlenebilir bir prompt'la açar; insan isteğini sonuna ekler. Oturum ana klasörde başlar ve
  sayfası açılır; kart agent'ın `card new` komutuyla, commit'siz oluşur. Rollü sınıflarda düğme yoktur.
- **Silme**: önce `cache/history`'ye yedek, panel "geri al" sunar.
- **Slug yenileme**: başlık değişince dosya adındaki slug başlıkla eşitlenir; id ve wiki-link'ler değişmez.
- Gruba taşıma ve grup oluşturma panelde yok (Dosyalar / agent yapar).
- **Canlı**: server proje kökünü `fs.watch` (recursive) ile izler, gizli yolları eler, `/api/events`
  SSE ile push eder. M2'deki oturum akışı da aynı kanalı kullanır.

```mermaid
erDiagram
  CLASS ||--|{ CARD : contains
  CLASS ||--o{ GROUP : "alt klasör"
  GROUP ||--o{ CARD : contains
  CARD }o--o{ CARD : "relation alanı / [[wiki-link]]"
  CLASS {
    yaml schema
    yaml index
    md index
  }
  CARD {
    string id "PREFIX-NNN (dosya adından)"
    yaml frontmatter
    md body
  }
```

## 4. Claude oturumları

RemotionLab'dan tamamı port edilir, job bağlamı (job ↔ session, `link-session` hook'u) çıkar:

- Liste: proje kökünde ve projenin git worktree'lerinde (`git worktree list`) başlayan oturumlar
  (`<config>/projects/<kodlanmış yol>/*.jsonl`, tüm hesaplar), agent adı ve worktree'nin kartı ya da branch'iyle.
  Panelin açmadığı ya da silinmiş worktree'nin oturumu salt okunurdur. Alt klasör oturumları listelenmez.
- Oturum adı: son `custom-title` (`/rename`), yoksa Claude Code'un kendi başlığı (`ai-title`), yoksa ilk
  kullanıcı mesajının başı. Panelden yeniden adlandırma transcript'e `custom-title` satırı ekler (dosyanın
  mtime'ı korunur: rename etkinlik sayılmaz).
  Ad bu ilk mesajsa, oturum bir kartın worktree'sindeyse ve mesaj
  kartın id'sini içeriyorsa arayüz "JOB-137 · kart başlığı" gösterir (MD-039; transcript'e yazılmaz, ana klasördeki oturumun
  kartı bilinmez). Listelerde uzun ad iki satıra kısalır, tamamı `title`'dadır.
- Timeline (chat + tool kartları, diff, görseller), panelden başlat / mesaj / durdur / resume.
- Panel oturumları `claude -p` stream-json, panelin child process'i: panel kapanınca durur, sonra
  panelden ya da `claude --resume <id>` ile devam edilir.
- Başlatma dialoğu: prompt, hesap, model (opus / fable / sonnet / haiku), opsiyonel `--agent`
  (`.claude/agents/` + `~/.claude/agents/`, `/api/agents`), permission mode (auto varsayılan / manual /
  acceptEdits / plan; CLI'nın eski "default"u artık "manual"), effort. Model: elle seçilen, yoksa seçili agent'ın
  dosyasındaki, o da yoksa (boş, `inherit` ya da listede olmayan ad) `opus`; alanın altında kaynağı yazar (MD-031). auto'nun sorduğu ve diğer modların
  izinleri permission bridge MCP ile panelde onay kartı olur. `AskUserQuestion` aynı yoldan soru formu olur
  (seçenekler ya da kendi cevap; bridge cevapları `updatedInput.answers` ile döner). Seçeneğin `preview`'u (markdown:
  mockup, kod, proje görselleri) seçeneğin altında gösterilir. Status line modu transcript'ten okur:
  `-p` oturumları `permission-mode` satırı yazmaz, mod kullanıcı satırlarındaki `permissionMode` alanındadır.
- Terminal oturumuna mesaj: inbox kuyruğu + `panel-inbox` / `panel-wait` hook'ları. Hook yoksa panel uyarır;
  "Kur" butonu ya da `orange-factory hooks install` script'leri `.orange-factory/hooks/`'a kopyalar,
  `.claude/settings.local.json`'a kaydeder (var olan ayarlar korunur).
  Oturum, onu açık tutan bir process (`<hesap>/sessions/<pid>.json`) varsa ve son 2 dakikada yazdıysa "terminalde
  aktif"tir; kapanan oturuma mesaj kuyruklanmaz, panelden devam ettirilir.
- Mesaj eki (MD-033): görsel yapıştırılır, dosya sürüklenir ya da "Dosya ekle" ile seçilir. Dosya hemen `POST /api/attachments` ile
  (JSON içinde base64: tarayıcı guard'ı yalnız JSON yazma kabul eder) `cache/attachments/<8 hex>-<temizlenmiş ad>`'a yazılır; gönderilen
  mesajın sonuna `Attached files:` altında mutlak yolu eklenir. Panel oturumu, terminal kuyruğu ve kapalı oturumu sürdürme aynı metni alır.
  - Dosya başı 10 MB (sunucu da denetler), mesaj başı 5 dosya; klasör eklenmez. Yüklenemeyen ek listede kalır (tekrar dene / kaldır),
    o sürede Gönder kapalıdır.
  - Başlat dialog'ları (yeni oturum, sürdürme, "Agent'a yazdır", karttan ve kanban'dan başlatma) aynı alanı kullanır (`MessageField`);
    composer'daki ekler sürdürme dialog'una taşınır. İmleç hazır metnin sonunda açılır. Başlatma başarısızsa metin ve ekler dialog'da kalır.
  - 30 günden eski ek panel açılınca ve günde bir silinir; inbox'ta bekleyen mesajın eki kalır. Listeden kaldırılan ek de o zaman silinir.
  - Agent'ın `Read`'i HEIC ve BMP açmaz; ek yine gönderilir, agent açamadığını söyler.
- Çoklu hesap (`~/.claude`, `~/.claude-*`), başka hesapta devam, 5 saat / 7 gün limitleri (Hesaplar sayfası).
- Maliyet: transcript'teki `cost-state` (API eşdeğeri). Oturum başına (liste + status line) ve Harcama sayfası
  (toplam, bu ay, model bazlı token/maliyet, oturum tablosu).
- Subagent listesi + kendi timeline'ları; context analizi modalı.
- Arka plan işleri: durum satırında sayı ("2 shell · 1 monitor") ve her biri için satır (tür, açıklama ya da komut, süre).
  Üç saniyede bir yenilenir. İki kaynak da Claude Code'un belgelenmemiş çıktısıdır.
  - Panel oturumu: `background_tasks_changed` listesi. Monitor bu listede shell gibi görünür (`local_bash`); çağrısının
    sonucundaki `taskId` ile ayrılır. Subagent'lar listede de vardır, yalnız kendi satırlarında gösterilir.
  - Terminal oturumu: transcript'ten; bitişi yazılmamış iş "bitişi görülmedi" diye gösterilir. Süresi dolan Monitor, oturumu
    şu an açık tutan process'ten önce başlamış iş ve kapalı oturumun işleri gösterilmez. Subagent'ın başlattıkları okunmaz.
- **Tur sonu** rozeti (oturum satırı, kart, kanban): "Tur bitti · 4 dosya", "Durduruldu · 3 dosya", "Hata ile bitti",
  "Bilinmiyor" (panel yeniden açılınca ya da oturum terminalde sürünce: panel turun bittiğini görmedi). Agent insanı bekliyor demektir,
  iş bitti değil. Hiçbir yere yazılmaz; çalışan ya da sessiz subagent, bekleyen izin / soru ya da boş diff varsa çıkmaz.
- Bildirim: izin bekleyen / turu biten panel oturumu sidebar canlı listesinde rozetle, sekme başlığında
  işaretle ve tarayıcı bildirimiyle (Notification API, izin istenir) haber verilir.
- Sekme: favicon sidebar'daki "OF" işareti; başlık "sayfa · proje adı" (kart sayfasında id, oturum sayfasında oturum
  adı), bekleyen izin ve karar varsa önünde "(3)" (`web/src/page-title.ts`).
- Arama (M6): Oturumlar sayfasının arama kutusu oturum adının yanında mesajlarda da arar. Aranan: kullanıcının
  yazdıkları (panel mesajları dahil) ve Claude'un metin cevapları; ana oturumlar ve subagent transcript'leri.
  Thinking, tool çağrıları ve tool sonuçları aranmaz.
  - Eşleşme: sorgu boşluklarla kelimelere bölünür, her kelime aynı mesajda (ya da adda) geçmeli, sıra önemsiz.
    Büyük/küçük harf duyarsız; i, ı, İ, I aynı harf sayılır. Mesaj araması en az 2 karakterle başlar.
  - Liste sırası aynı kalır (son etkinlik). Eşleşen oturumun satırında en fazla 3 parça (kim · zaman · eşleşmenin
    çevresi, kelimeler vurgulu) ve toplam eşleşme sayısı. Parçaya tıklamak o mesaja atlar:
    `#/sessions/<id>?event=<olay id>` (subagent'ta `&agent=<agent id>`).
  - Atlama: mesaj canlı görünümde yüklüyse (en yeni 400 olay) oraya kayar ve vurgular. Değilse pencere görünümü:
    mesajın 200 öncesi ve 200 sonrası, canlı değil; üstte "En yeniye dön". Olay bulunamazsa hata satırı.
  - Index yok: mesaj metinleri bellekte tutulur, transcript'ler başlıktaki gibi kaldığı yerden okunur. Panel
    açıldıktan sonraki ilk arama tüm transcript'leri okur (büyük projede birkaç saniye).
- Kartı anan oturumlar (M11): kart sayfasının yanındaki "Bu kartı anan oturumlar" bölümü kart id'sini yukarıdaki
  aramayla sorar (sayfa açılınca kendiliğinden, sayfanın kalanını bekletmez; hiçbir şey saklanmaz) ve oturumları son
  etkinliğe göre, arama parçalarıyla listeler. Kartın worktree'sindeki oturumlar çalışma bölümündedir, tekrarlanmaz.
  Arama tool çağrılarına bakmadığı için kartı adını anmadan düzenleyen oturum görünmez.

```mermaid
sequenceDiagram
  participant U as Oturumlar sayfası
  participant S as Server
  participant V as Oturum sayfası
  U->>S: GET /api/sessions/search?q=
  S-->>U: oturum başına toplam + ilk 3 parça (olay id'li)
  U->>V: #/sessions/<id>?event=<olay id>
  alt olay canlı görünümde
    V->>V: kaydır + vurgula
  else daha eski
    V->>S: GET …/window?around=<olay id>
    S-->>V: ±200 olay
  end
```

### Karttan çalışma (worktree)

Her kartta "Başlat" (SPEC-003 A1). Kart sayfasında tek birincil düğme olur ([[KNW-004]]): kaydedilmemiş değişiklik varsa
"Kaydet", yoksa yarım kalan merge ya da discard'ı bitiren düğme, o da yoksa "Başlat" (bitmiş kartta, akışın `merge`
hedefinde, ikincil). Sınıfın rolü varsa üçü de ikincildir: önde insanın kendi işi (karar ver, itiraz, oturum) durur. Yer seçilir: **worktree** (varsayılan) ya da ana klasör (o zaman branch ve klasör
açılmaz).

- Worktree: branch `of/<KART>`, klasör `~/.orange-factory/worktrees/<proje>-<hash>/<KART>` (proje dışında). Ana
  klasörün son commit'inden açılır; commit'lenmemiş değişiklikler ve agent dosyaları gelmez (eksik agent 409). Base
  branch git config'te: `branch.of/<KART>.ofbase`. Panel ayrı kayıt tutmaz.
- Yeni worktree açılacaksa dialog, ana klasörde commit'lenmemiş dosyaları listeler ve Git sayfasına link verir (MD-030).
  Kart sınıflarının klasörleri listede yoktur (oturum onları ana klasörden okur), silinmiş dosyalar da (worktree'de
  dururlar). Liste boşsa bir şey görünmez; Başlat hiçbir durumda engellenmez.
- Kurulum: `.orange-factory/config.yaml`'da `worktree: {setup: npm ci}`; yeni worktree'de bir kez, 10 dakika sınırıyla
  çalışır, ana klasörün yolu `$ORANGE_FACTORY_ROOT`'ta. Hata verirse oturum başlamaz, yarım worktree kalmaz.
- Worktree kartına klasörüyle bağlıdır: oturum branch değiştirse ya da rebase'de kalsa da kartın sayılır.
- Bir worktree'de aynı anda tek panel oturumu (ikincisi 409); sırayla farklı agent'lar çalışabilir.
- Kartlar ortaktır: agent ana klasördeki kart sınıflarını okur ve yazar, branch'te yalnız kod değişir.
- Koruma (`server/hooks/worktree-settings.ts`, `--settings` ile): Edit guard ana klasörde yalnız kart sınıflarına,
  worktree'de kart kopyaları dışına izin verir; Bash Claude Code sandbox'ında çalışır (kurulamazsa oturum açılmaz).
  Sandbox'ta `gh`, docker, watchman ve commit imzalama çalışmaz. Claude Code bu oturumda projenin
  `.claude/settings.json`'ındaki sandbox izinlerini saymaz; panel yalnız ikisini ana klasördeki dosyadan iletir (HD-013):
  `sandbox.network.allowLocalBinding` (yerel port, localhost'taki her port) ve `allowMachLookup`'ta `com.apple.FSEvents`
  (macOS dosya izleme). Ana klasördeki mesaj eklerini sormadan okur (`permissions.allow`: `Read`), yazamaz (AD-023).
  Kazayı önler, güvenlik sınırı değildir: oturum ortak `.git`'te yeni branch açabilir.
- Ana klasörde `git clean -ffdx` worktree'lere dokunmaz ama commit'lenmemiş yeni kartları siler.

```mermaid
flowchart LR
  card["Kart: Başlat"] --> place{"Yer"}
  place -- "ana klasör" --> main["oturum, proje kökünde"]
  place -- worktree --> open["of/KART + klasör<br/>(varsa aynısı)"]
  open --> setup["worktree.setup<br/>(bir kez)"]
  setup -- hata --> undo["worktree silinir,<br/>oturum yok"]
  setup --> run["oturum: Edit guard + sandbox"]
  run -- "kartları yaz" --> cards["ana klasördeki kartlar"]
  run --> over["Tur bitti"] -- "kendiliğinden ya da<br/>İncelemeye al" --> review["work.review"]
  over -- "kart work.auto aşamada" --> next["aşamanın agent'ı<br/>yeni oturum"] --> run
  review --> screen["İnceleme: kriterler + diff + not"]
  screen -- "Geri gönder (work.send_back)" --> run
  screen -- "Merge (work.merge)" --> landed["main'de tek commit"]
  screen -- "Discard (work.discard)" --> kept["gizli ref'te kopya"]
```

**İnceleme ekranı** (`#/review/<KART>`; kartta ve oturumda "İncele"). Solda kartın metni ve tek not kutusu, sağda diff:

- Diff, branch'in base'den ayrıldığı commit ile worktree'nin snapshot tree'si arasındadır (`server/work/snapshot.ts`:
  geçici index, gerçek index'e dokunmaz; commit'lenmemiş ve untracked dahil, ignore'lu hariç). Liste ve patch'ler aynı
  iki tree'den okunur: `GET /api/work/<KART>/changes`, sonra dosya başına `GET …/patch?from&tree&path`.
- Kapalı gelir: >1000 satır ya da >500 KB (dosyanın boyutu, patch'in değil). Toplam >300 dosya ya da >20 000 satırda
  yalnız liste açılır; liste 1000'er dosya büyür. Binary, silinen ve gizli dosya yalnız satırdır. Eşikler:
  `shared/review.ts`. Branch'te kart dosyası değiştiyse en üstte uyarı çıkar.
- **Geri gönder** (`POST …/send-back`): not tek mesaj olarak worktree'nin bir oturumuna (varsayılan: kartın geri
  gönderildiği aşamanın agent'ı varsa onun son oturumu, o da yoksa yeni oturum; aşamada agent yoksa son oturum; kapalıysa
  devam ettirilir) ya da aynı worktree'de yeni bir oturuma gider. Boşta bekleyen diğer oturum kapatılır; biri çalışıyorsa
  ya da kapatılacak oturumun arka planda işi sürüyorsa 409.
- **Otomatik `work.review`:** panel, kendi oturumunun turunun hatasız bittiğini gördüğü anda kartı taşır. Yazmaz: değişen
  dosya yoksa; subagent, izin sorusu ya da arka planda Bash sürüyorsa (açık kalan bir dev server dahil); tur kesildiyse;
  panel sonradan açıldıysa. O zaman "İncelemeye al" aynı işi yapar. Arka plan bilgisi Claude Code'un belgelenmemiş
  `background_tasks_changed` satırından gelir.
- **QA sonucu** (MD-042): sınıfın şemasında `qa: passed | failed` alanı varsa QA agent'ı sonucu oraya da yazar. Panel
  `qa` adlı agent'ı kart için başlattığında ("Başlat", "Geri gönder", kendiliğinden) alanı siler ve kartta iz bırakır.
  İnceleme ekranı sonucu yazıyla gösterir; `failed` ise "Geri gönder" notu hazır gelir ve Merge dialogu uyarıp "Yine de
  merge et" ister (engellemez). Alanı olmayan sınıfta hiçbir şey değişmez.
- Ana klasörde karttan başlatılan oturum devam ettirilince kartını unutur (hiçbir yerde yazılı değil); "İncelemeye al" kalır.
- **Aşamanın agent'ı** (SPEC-004): "Başlat" ve yeni oturuma "Geri gönder", kartın oturum çalışırken duracağı aşamanın
  (geçişin hedefi, yoksa şu anki; "Kartı taşı" kapalıysa şu anki) `work.agents` agent'ını seçili getirir; yoksa son oturumunkini. O aşamanın `by_agent`
  geçişi varsa prompt'a "İşin bitince kartın `status` alanını `review` yap." cümlesi eklenir.
- **Kendiliğinden başlatma** (`work.auto`, HD-007; `server/work/auto-start.ts`): panelin kart için worktree'de başlattığı
  oturumun turu hatasız bitince (otomatik `work.review`'dan sonra) kart `auto` bir aşamadaysa o aşamanın agent'ı aynı
  worktree'de yeni oturumla başlar, boştaki eski oturum kapanır; hesap, izin modu ve effort bitenden gelir.
  Model agent'ın worktree'deki dosyasından, orada yoksa zinciri başlatan oturumdan gelir, bir önceki aşamadan değil (MD-031).
  Agent'ı worktree'de de `~/.claude/agents`'ta da bulunamayan aşama başlamaz (Claude Code onu sessizce varsayılan agent'la çalıştırırdı).
  Zincir insanın son "Başlat" / "Geri gönder"inden başlar ve her aşama zincirde en çok bir kez başlar
  (`doing → review → doing`'de ikinci `doing` insanı bekler). Agent'ın `work start`'ı da zincir açar; o zincirdeki
  oturumların hiçbiri başka iş başlatamaz (HD-021). Elle düzenleme, ana klasör, hatalı ya da
  durdurulan tur ve panelin yeniden açılması hiçbir şey başlatmaz (zincirler bellektedir). Merge hiç otomatik değildir.
- **Kanban'da `auto` aşamaya taşıma** (HD-014; sürükleme ve Alt+←/→; `MoveStartDialog`): modal Başlat'ın alanlarını hedef
  aşamanın agent'ı ve `by_agent` cümlesiyle gösterir. "Taşı ve çalıştır" oturum açıldıktan sonra kartı o aşamaya yazar
  (`- panel: doing → review · kanban · …`); oturum açılamazsa kart yerinde kalır, hata modalda görünür. Açık worktree
  kullanılır: boştaki oturumu kapanır, çalışan varsa düğme kapalıdır. Zincir hedef aşamadan başlar; sayfa kanban'da kalır.
  "Sadece taşı" yalnız alanı yazar; İptal ve Esc hiçbir şey yazmaz, odak karta döner.

**Merge ve discard** (SPEC-003 A3; inceleme ekranında "Bitir"; `server/work/merge.ts`, `discard.ts`). İkisi de önce
dialog açar (`GET …/close`): commit'lenecek ve ignore'lu dosyalar, kartın yeni statüsü. İkisi de boştaki worktree
oturumunu kapatır; biri çalışıyorsa ya da worktree `of/<KART>` branch'inde değilse kapalıdır. Push yapılmaz.

- **Merge** (`POST …/merge {message}`): işi tek squash commit yapar, ana klasör `--ff-only` ile ilerler. Mesaj kart
  başlığı, id ve branch'in commit başlıklarıyla dolu gelir. Ana klasör base branch'te değilse kapalıdır.
  - Commit'lenmemiş iş önce worktree'de commit'lenir; projenin hook'ları orada çalışır ve hata merge'i durdurur. Hook
    commit'ten sonra dosya değiştirdiyse (formatter) de durur; yeniden Merge onları da alır. Squash commit'te hook
    çalışmaz, `commit.gpgsign` açıksa imzalanır.
  - Conflict yalnız worktree'de çıkar: ekran dosyaları listeler, "Geri gönder" notu onlarla dolu gelir. Çözülünce yine Merge.
  - Ana klasörde aynı yolda commit'lenmemiş, untracked ya da ignore'lu dosya varsa git reddeder, hiçbir şey değişmez.
- **Discard** (`POST …/discard`): commit'lenmemiş iş hook'suz ve imzasız commit'lenir, ana klasör değişmez. Geri getirme
  komutunu dialog verir: `git branch restored/<KART> refs/orange-factory/discarded/<KART>`.
- Branch'in ucu `refs/orange-factory/{merged,discarded}/<KART>` altında kalır; ikinci kopya numara alır (`<KART>-2`), panel
  bu ref'leri silmez ve listelemez.
- **Yarım kalırsa** (panel kapandı, worktree silinemedi) kartta ve inceleme ekranında "Tamamla" çıkar, aynı işlem
  kaldığı yerden sürer. Durum her adımda git'ten okunur; niyet `branch.of/<KART>.ofclosing`'te, branch ile silinir.
- Kart `work` haritasında o statüden geçiş yoksa yerinde kalır; merge yine olur, dialog önceden söyler.
- **Worktree hâlâ açık** (MD-027): kart `work.merge` hedeflerinden birindeyken (elle, agent'la ya da panelle) worktree'si
  diskteyse kanban kartında rozet, kart sayfasında İncele linkli uyarı çıkar; merge ya da discard bitince kaybolur. Taşımak
  engellenmez. Kanban worktree'yi oturumlarından bilir: hiç oturumu yoksa yalnız kart sayfası uyarır. Merge statüyü
  worktree'den önce yazdığı için rozet o arada kısa süre görünebilir.
- Base branch silindiyse ya da adı değiştiyse yalnız discard açıktır.
- Worktree'nin içinde başka bir git repo'su varsa (`git clone`, `git init`) ikisi de reddedilir: commit onun dosyalarını
  değil yalnız bir işaretçi tutar. Önce onu dışarı taşı.
- Bilinen sınır: submodule'ü kurulu worktree'yi git `--force` olmadan silmez; iş yerine varır, silme adımı hata verir.
  Submodule içindeki push'lanmamış işi sakla (gizli ref'e girmez), klasörü elle sil, sonra "Tamamla".

```mermaid
flowchart TD
  ask["Dialog: onay"] --> left["commit'lenmemiş iş commit'lenir"] --> ref["uç gizli ref'e yazılır"]
  ref -- discard --> clean
  ref -- merge --> base["base worktree'ye alınır"]
  base -- conflict --> back["Geri gönder / elle çöz"] --> ask
  base -- temiz --> squash["tek commit: commit-tree"] --> ff["ana klasör --ff-only"]
  ff -- "git reddetti" --> same["hiçbir şey değişmedi"]
  ff --> clean["kart statüsü → worktree → branch silinir"]
  clean -- "yarım kaldı" --> finish["Tamamla"] --> clean
```

## 5. Kararlar ve toplantılar

Üç karar sınıfı + toplantı sınıfı; şablonları `templates/cards/`'ta (paketin kendi `templates/`'i sınıf sayılmaz).
Hepsi aynı klasöre kurulur (varsayılan `docs/`, kurarken değiştirilebilir): ilişki hedefleri kardeş klasörlerdir.

| Sınıf | Önek | `role` | Kim karar verir | Kapsam |
|---|---|---|---|---|
| `agent-decisions/` | `AD` | `agent-decision` | Tek agent | Önemsiz, agent'ın kendi alanı, geri alınabilir |
| `meeting-decisions/` | `MD` | `meeting-decision` | Toplantı | Önemli, birden çok agent'ı ilgilendirir, insan gerektirmez |
| `human-decisions/` | `HD` | `human-decision` | İnsan | Ürünün geleceğini etkileyen, geri alınması pahalı |
| `meetings/` | `MTG` | `meeting` | — | Toplantı: gündem, katılımcılar, tutanak |

Her karar bir karttır (AD dahil). Hangi kararın hangi tipe gireceğinin kuralları sınıfların `index.md`'sinde ve
`of-decide` skill'inde durur; init (M4) projeye özel eşikleri doldurur.

**Alanlar** (şablon `schema.yaml`'ları tek kaynak):

- HD: `status` pending / decided / cancelled, `priority` low / normal / high, `session` (soran oturum),
  `meeting` (toplantıdan çıktıysa), `options` (her biri `title`, `pros[]`, `cons[]`, `media[]`), `recommended` (1'den başlayan
  seçenek no), `decision` (seçilen seçeneğin başlığı ya da insanın kendi cevabı), `note`, `decided_at`.
- MD: `status` active / contested / superseded, `meeting`, `contest_note` (insanın itirazı).
- AD: `status` active / superseded / reverted, `session`, `agent`.
- MTG: `status` planned / running / done / cancelled, `participants` (agent adları), `max_rounds`, `session` (moderatör).

**Kurulum** (Init aynı kodu kullanır): `orange-factory decisions install [klasör] [tr|en]` ya da Kararlar
sayfasındaki "Kur" butonu, eksik sınıfları `<klasör>/`'e, `of-decide` / `of-meeting` skill'lerini
`.claude/skills/`'e kopyalar. Var olan dosyanın üstüne yazmaz; şablonla birebir aynıysa takibe alır (§6). Skill'lerdeki
sınıf yolu kurarken yazılır. Skill'ler kartı `node .orange-factory/cli.mjs card new <sınıf> "<başlık>"` ile açar
(sıradaki id), oturum id'si skill'de `${CLAUDE_SESSION_ID}` ile gelir. Kurulum `.orange-factory/cli.mjs`'i yazar ve
`.claude/settings.json` `permissions.allow`'a `Bash(node .orange-factory/cli.mjs card new:*)` ekler (eski pin'li kuralın
yerine; npm öncesi `github:` kuralına dokunmaz): agent'lar hangi permission
mode'da olursa olsun kartı sorusuz açar (yalnız bu komut; başka Bash çağrısı moda göre sorulur).

**Human-decision akışı** (agent beklemez, başka işe geçer):

```mermaid
sequenceDiagram
  participant A as Agent oturumu
  participant F as human-decisions/
  participant P as Panel
  participant U as Kullanıcı
  A->>F: HD-007 (status: pending, options, session: <id>)
  A->>A: karara bağlı olmayan işlere devam
  P->>U: sidebar rozeti + Genel bakış kuyruğu
  U->>P: seçenek ya da kendi cevabı + not
  P->>F: decision, note, status: decided, decided_at
  P->>A: mesaj (panel oturumu: stdin · terminal: inbox · kapalı: inbox'ta bekler + "Panelde devam ettir")
```

- Bekleyen HD'ler: Kararlar sayfası ve Genel bakış kuyruğu (yerinde karar), HD kart sayfasında karar formu,
  Kararlar rozeti, sekme başlığında sayı ve tarayıcı bildirimi. Kuyruk önceliğe, sonra yaşa göre sıralı.
- Medya (oyun projelerinde stil, karakter, animasyon, ses kararları): seçeneğin `media`'sı (proje köküne göre yol ya
  da URL; görsel, video, ses; birden çok) seçeneğin altında adlarıyla galeri olur; görsel görüntüleyicide (§3.4), video ve ses adındaki linkten yeni sekmede açılır. Kararlar ve
  Genel bakış'taki formda kartın gövdesi "Bağlam" altında açılır; gövdedeki medya da görünür. Ayrı medya klasörü
  kuralı yok: agent projenin kendi asset'ine bağlanır.
- Kapalı oturum: mesaj inbox'ta bekler (terminalde resume edilirse hook'lar teslim eder); karar ekranında
  "Panelde devam ettir" mesajı ilk prompt yapıp oturumu panelde sürdürür (inbox'taki kopya iptal edilir).
- MD itirazı: Kararlar sayfasında "İtiraz et" + not → `status: contested`, `contest_note`; toplantının
  moderatör oturumuna aynı yolla mesaj gider. AD'ler sadece listelenir.

**Toplantı** (`role: meeting` sınıfı, `meetings/`, önek `MTG`):

- "Toplantı başlat" (meetings sınıf sayfası + Genel bakış): başlık + gündem, katılımcı agent'lar (`.claude/agents`),
  en fazla tur (varsayılan 3), oturum ayarları (hesap, model, permission mode, effort) → `MTG-NNN` kartı
  (`running`, `session`) + `/of-meeting MTG-NNN` ile moderatör panel oturumu. Agent'lar da skill'i kendileri çağırabilir.
- Moderatör her turda katılımcıları subagent olarak (Agent/Task tool, paralel, her agent kendi modeliyle) çağırır;
  uzlaşınca `max_rounds`'tan önce bitirir. Tutanak kart gövdesine, kararlar `meeting-decisions/` kartlarına
  (`meeting: MTG-NNN`) yazılır; insan gerekiyorsa HD kartı açar. Bitince `status: done`.
- İnsan toplantıyı MTG kart sayfasında canlı izler (`running` iken moderatör oturumunun timeline'ı ve composer'ı
  kartın üstünde, tutanak kart gövdesinde; bitince oturum linki) ve araya mesaj yazar; moderatör bunu sonraki
  turda katılımcılara insan görüşü olarak verir.

## 6. Init, skill'ler, agent'lar

Kopyalama işini kod yapar (deterministik), içerik işini Claude yapar. Şablonlar projeye **kopyalanır**.

**Katalog** (`templates/`):

| Katalog | İçerik |
|---|---|
| Kart sınıfları (`cards/tr/`, `cards/en/`) | specs, features, stories, jobs, plans, ideas, knowledge, meetings, agent-/meeting-/human-decisions; başlık ve `index.md` kuralları Init'te seçilen dilde |
| Agent rolleri (`agents/`, EN) | product-manager, architect (opus); developer, qa, designer, researcher (sonnet). Çıktıyı projenin dilinde yazarlar |
| OF skill'leri (`skills/`, EN) | `of-init` (röportaj), `of-card` (kart yazım kuralları, `card new`), `of-decide`, `of-meeting` |

**Init** (`.orange-factory/config.yaml`'da `project` yoksa, yani Init yapılmamışsa, Genel bakış'ta "Projeyi kur" banner'ı; panel engellenmez):

- Form: proje adı, kısa ürün tanımı, hedef kitle, stack, dil (tr / en), kart klasörü (varsayılan `docs/`),
  kart sınıfları (hepsi seçili), agent rolleri, `/of-init` oturumunun ayarları (hesap, model, mode, effort).
- Kurulum: seçilen sınıflar `<klasör>/`'e, agent'lar `.claude/agents/`'a, OF skill'leri `.claude/skills/`'e;
  `.orange-factory/cli.mjs`; `.claude/settings.json`'a `card new` allow kuralı; `CLAUDE.md`'ye işaretli Orange Factory bloğu (yoksa dosya
  oluşur; blok varsa güncellenir): sınıflar nerede, kart `card new` ile açılır, kararlar `of-decide` ile.
- Aynı adda var olan sınıf / agent / skill'e dokunulmaz: içeriği şablonla birebir aynıysa takibe alınır, değilse
  yerel sayılır (takip edilmez).
- Sonra panel `/of-init` oturumunu form cevaplarıyla başlatır: Claude eksikleri sorar, ürün bilgisini `knowledge`
  kartlarına (konu başına bir kart) yazar, proje başı kararları HD kartı olarak açar, projeye özel ek agent önerir.
- `config.yaml`: proje adı, dil, kart klasörü ve kurulan her şablon dosyasının (`{{dir}}` yazılmış hali) sha256'sı.
- Init yalnız panelde; CLI'da `decisions install` kalır (aynı kurulum kodu, takip dahil).

**Agent & Skill sayfası**:

- Agent'lar ve skill'ler: proje (`.claude/agents`, `.claude/skills`) ve kullanıcı (`<hesap>/agents`, `<hesap>/skills`,
  her hesap için; symlink'le aynı klasörü gösterenler bir kez). İkisi de düzenlenir. Kullanıcı dosyaları panelde
  `~/.claude/agents/x.md` gibi yollarla açılır; yol koruyucusu `~/` yollarını yalnız bu klasörlerde kabul eder,
  kayıt aynı version-checked + yedekli save.
- Düzenleme kart gibi: Form (frontmatter: agent `name`, `description`, `model`, `tools`, `color`; skill `name`,
  `description`, `allowed-tools`…) + gövde önizleme ↔ Monaco, Ham sekmesi. Skill klasörünün diğer dosyaları
  ağaçtan seçilip Monaco'da düzenlenir, yeni dosya eklenir.
- Yeni: boş formdan (yer: proje `.claude` ya da bir hesap; ad, açıklama), katalogdan kopyala (projeye, takipli),
  "Claude ile yaz" (yer, ad, kısa tarif → dosyayı yazan panel oturumu).
- Güncellemeler: takipli bir dosyanın şablonu, kurulduğu `dir` ile yazılınca `config.yaml`'daki hash'ten farklıysa
  "güncelleme var" (sayfada yalnız o zaman görünür). Her biri yerel ↔ yeni şablon diff'i (Monaco diff) ve
  "yerelde değişti" işaretiyle; uygula = yedek + üzerine yaz, atla = yerel kalır. İkisi de yeni hash'i kaydeder;
  liste okunduktan sonra yerel dosya değiştiyse 409. Kapsam: OF skill'leri, agent rolleri, kart sınıfı şablonları
  (`schema.yaml` değişince kartlar geçersiz olabilir: uygulamadan sonra geçersiz kart sayısı gösterilir).
- Şablonlar `{{dir}}` (kart klasörü) ve `{{cli}}` (`node .orange-factory/cli.mjs`) ile yazılır: komut her sürümde
  aynıdır, sürüm yalnız `cli.mjs`'tedir (`templates/cli.mjs`; argümanları ve exit code'u aynen geçirir). Yeni sürümle
  yalnız içeriği değişen şablonlar ve `cli.mjs` güncelleme olur. Panel de sürümsüz başladığı için yükseltme yolu budur.
  `cli.mjs` git'e girer (worktree'de de bulunsun); allow kuralı agent'ın da değiştirebildiği bu dosyaya izin verir.
  Pin'i komutta taşıyan eski kurulumda dosyaların hepsi bir kez güncelleme olur.
- Listede üç yönetilen satır daha: `.orange-factory/cli.mjs` ve `.claude/settings.json`'daki kart komutu allow kuralı
  (takipli dosya varsa), `CLAUDE.md`'nin işaretli bloğu (dosyada blok varsa). Hash ile takip edilmez, uygulanır ama
  atlanmaz: script ve blok panelin, kural olmadan komut izin sorar. Komutu anan bir satır tek başına uygulanınca eksik
  `cli.mjs` de yazılır.
- Liste kapalı gelir: tek satırda sayı, yerelde değişenlerin sayısı ve "Tümünü uygula" ([[MD-041]]).
- "Tümünü uygula": yerelde değişmemiş güncellemelerin hepsi (yönetilenler dahil) sırayla; yerelde değişenler diff
  için listede kalır. `work:` haritası yerelde değişmiş `schema.yaml`'da olmayan bir statü kullanan `index.yaml` da kalır.

```mermaid
flowchart LR
  tpl["templates/ (paket)"] -- "{{dir}} yaz" --> r["şablon metni"]
  r -- "hedef yok" --> c["yaz (wx) · takibe al"]
  r -- "hedef birebir aynı" --> t["takibe al"]
  r -- "hedef farklı" --> l["yerel: dokunma"]
  t & c --> cfg[".orange-factory/config.yaml<br/>installed: hedef → template, dir, sha256"]
  cfg -- "şablon hash'i değişti" --> u["güncelleme: diff → uygula (yedek) / atla"]
```

## 7. Panel yapısı

760px altında sidebar sayfanın üstünde durur ve yalnız marka, proje ve **Menü** düğmesi görünür (MD-040). Düğme kapalıyken
bekleyen karar ve oturum / izin sayaçlarını taşır. Menüdeki bir bağlantı ya da `+` menüyü kapatıp odağı düğmeye verir; Esc de
kapatır. Dokunmatikte ve dar ekranda menü satırları en az 40px yüksekliğindedir.

Sidebar iki bölüm:

1. **Sabit**: Genel bakış · Kararlar · Oturumlar · Agent & Skill · Dosyalar · Git · Harcama ·
   Hesaplar · Akış (§3.2) · Komutlar. Init sayfası banner'dan ve Agent & Skill'den açılır. Kararlar: bekleyen HD'ler, verilmiş HD'ler, MD'ler (itiraz), AD'ler; filtreli.
2. **Kartlar**: keşfedilen sınıflar (`index.yaml` `order`'a göre). Sağda: kırmızı `!` (sınıf hatalı), kırmızı geçersiz
   kart sayısı, turuncu `badge` sayacı (§3.2), toplam kart sayısı.

**`+` düğmesi** (hover'da ve klavye odağında, dokunmatikte hep görünür; MD-024): sekmenin sayfasına `?new=1` ile gider, dialog'u
sayfa açar. Oturumlar: yeni oturum; Agent & Skill: yeni agent / skill; `role: meeting` sınıfı: toplantı başlat; diğer
sınıflar: yeni kart. Diğer sabit sekmelerde ve şeması bozuk sınıfta yoktur. Dialog kapanınca ya da kayıt oluşunca parametre
geçmişe kayıt eklemeden silinir (`router.ts` `dropNew`); dialog açıkken yenilenen sayfa onu boş olarak yeniden açar.

**Proje değiştirici** (sidebar'da proje adı; `server/panels.ts`): her `serve` dinlemeye başlayınca
`~/.orange-factory/panels/<proje>-<hash>-<port>.json` yazar (ad, kök, port). `GET /api/panels` her kaydın portuna
`GET /api/project` sorar (paralel, 1 sn) ve yalnız aynı `root`'u dönen diğer panelleri verir; link hep
`127.0.0.1`'e gider; `localhost` ile açılan sayfa da oraya yönlendirilir (`::1`'de aynı portu başka uygulama tutabilir). Başka panel varsa ad açılır
listeye dönüşür, yoksa düz yazıdır (10 sn'de bir ve açılınca tazelenir). Aynı sekmede gidilir; kapalı proje
başlatılmaz. Aynı projenin iki paneli açıksa küçük portlu olan listelenir; eski sürümle açılmış paneller görünmez.

```mermaid
flowchart LR
  serve["serve (her proje)"] -- "ad, kök, port" --> reg["~/.orange-factory/panels/"]
  reg --> api["GET /api/panels"]
  api -- "GET /api/project: root aynı mı" --> other["diğer paneller"]
  api --> list["sidebar listesi"] -- "GET / (same-site)" --> other
```

Alt kısım: aktif oturumlar (izin bekleyen işaretli), "Bildirimleri aç" (tarayıcı izni henüz sorulmadıysa), dil seçici, tema seçici
(Sistem / Açık / Koyu; `web/src/theme.ts`, renkler `web/src/styles/theme.css`: çizgi `--line`, dolgu `--fill`, yazı `--ink` ayrı token'lardır, açıkta aynı renk; Sistem OS temasını canlı izler, Monaco ve
Mermaid de uyar, proje dosyalarının görselleri boyanmaz).
**Kısayollar** (MD-037; `web/src/shortcuts/`): `/` sayfadaki görünen arama kutusuna odaklanır (kutu yoksa bir şey yapmaz), `?`
kısayol listesini açar (`/`, `?`, ⌘/Ctrl+S, ⌘/Ctrl+Enter, kanban'da Alt+←/→; görsel büyütücünün ve görsel
editörün kendi tuşları listede yoktur). Liste sidebar'ın altındaki
düğmeden fareyle de açılır. Listedeki anahtar iki tek tuşlu kısayolu kapatır (tarayıcıda saklanır). Yazı alanında,
Monaco'da, görsel editörde, açık dialog'da, IME yazımında, tuş tekrarında ve ⌘/Ctrl/Alt ile çalışmazlar.

"Yeni oturum" Oturumlar sayfasının başlığında; Oturumlar rozetlerinde çalışan (yeşil), seni bekleyen aktif
(mavi) oturum ve bekleyen izin (turuncu) sayısı, Kararlar rozetinde bekleyen HD sayısı, Git rozetinde (turuncu)
commitlenmemiş dosya sayısı (Git sayfasındaki sayı; liste kesildiyse "3000+"; 0 ise ya da git hatasında rozet yok).
**Erişilebilirlik** (MD-038): menüdeki geçerli bağlantıda `aria-current` (alt sayfada `true`, sayfanın kendisinde `page`);
düğme, link ve odaklanabilir bölgelerde 2px turuncu `:focus-visible` halkası (input'lar iç çizgi, editörler kendi halkası);
ilk Tab'da "İçeriğe geç" düğmesi (hash route yüzünden link değil). Canlı noktalar şekille de ayrılır: içi boş kare bekliyor,
daire çalışıyor, üçgen izin bekliyor; `prefers-reduced-motion`'da yanıp sönmez. Menü sayaçları ekran okuyucuya cümle olarak
okunur. Turuncu üstündeki yazı iki temada koyu (`--on-accent`), kırmızı üstü `--on-red`.
Genel bakış (açılış sayfası): son değişen kartlar, geçersiz kartlar ve hatalı sınıflar (M1); aktif oturumlar,
izin bekleyenler (yerinde onay / ret), hesap limitleri (M2); bekleyen insan kararları (M3).

**Git sayfası** (M2, RemotionLab'dan tam port): değişiklikler + diff (Monaco'nun editördeki renkleriyle; her hunk
tarafı tek metin olarak renklenir), stage / commit, push, branch değiştir /
oluştur, geçmiş (log + commit diff'i). Tek birincil düğme ([[KNW-004]]): stage'de dosya varsa "Commit", yoksa "Push". Gizli yollar (aşağıda) değişiklik listesinde ve commit'in dosya listesinde
adıyla görünür, içerikleri (diff) hiç gösterilmez; gizli bir yoldan yeniden adlandırılan dosyanın diff'i de.

**Komutlar sayfası** (SPEC-006; `server/just.ts`, `GET /api/recipes`): proje kökündeki justfile'ın tarifleri (ad, parametreler,
açıklama, grup), `just --dump --dump-format json` ile okunur; dump justfile'daki hiçbir komutu çalıştırmaz. `private` ve modül
tarifleri listelenmez. justfile kökte aranır (`justfile` / `.justfile`, büyük/küçük harf duyarsız) ve yolu `just`'a açıkça
verilir; yoksa `just` üst klasörlere de bakardı. justfile yok (örnek + kopyala), `just` kurulu değil (kurulum linki) ve
justfile hatalı (`just`'ın kendi metni) ayrı gösterilir. Bir justfile ya da `*.just` dosyası değişince liste yenilenir
(`files` olayı).

Çalıştırma (`server/recipe-runs.ts`, `POST /api/recipes/run`, `/stop` ve `/clear`): sayfa tarif adını, parametre değerlerini ve
onayları yollar, server tarifi o anki dump'ta arar (yoksa 404). `just` ana klasörde, shell'siz, girdisi kapalı ve ayrı süreç
grubunda başlar; insanın kullanıcısıyla, sandbox olmadan (HD-018). Aynı tarif aynı anda bir kez çalışır (409), süre sınırı
yoktur. Durdur gruba SIGTERM, 5 saniye sonra hâlâ yaşıyorsa SIGKILL yollar. Tarif, grubunda süreç kalmayınca biter: arkada
bıraktığı süreç de "çalışıyor" görünür ve durdurulabilir; gruptan ayrılan daemon'u panel beklemez ve durduramaz. Panel
kapanınca hepsi SIGKILL alır (`server/process-group.ts`, `worktree.setup` ile ortak). Her tarifin son çalışması ve
çıktısının son 200.000 karakteri panel kapanana kadar bellektedir; bütün çalışmalar tek SSE akışından gelir (`GET
/api/recipes/runs`), sayfa yenilenince geri gelir. Biten çalışmanın çıkış kodunun yanındaki **Temizle** onay sormadan onu
ve çıktısını bellekten siler; akış bunu bütün sekmelere bildirir. Bitmemiş çalışmada 409. justfile bu arada bozulursa ya da tarif silinirse çalışma listenin
altında durdurulabilir kalır.

Parametre ve onay (`web/src/commands/RunDialog.tsx`): parametre ya da `[confirm]` isteyen tarif modal açar. Alanları argüman
listesine çeviren kural tektir, formda ve server'da aynı fonksiyon çalışır (`shared/recipe-arguments.ts`): zorunlu alan boş
olamaz; metin varsayılanı alanda dolu gelir; ifade varsayılanlı boş alanı `just` hesaplar, ondan sonraki alan değiştirilmişse
hata olur (argümanlar sırayla gider); `*` ve `+` parametrede dolu her satır bir argümandır; tarifte olmayan parametre
reddedilir. Hepsi 422. Değerler ayrı argüman olarak gider ama tarif metnine olduğu gibi yazılır, modal bunu söyler.
Onayda `just --yes` ile başlar. `--yes` bağımlı tariflerin `[confirm]`'ini de onayladığı için modal hepsinin sorusunu gösterir,
istek gösterilen soruları taşır, server eksik ya da bu arada değişmiş olanı reddeder (AD-020). Sorusu ifade olan `[confirm]`'in metni
gösterilemez, modal bunu söyler. Bayrakla verilen parametresi (`[arg(long)]`, `[arg(short)]`) olan tarif listelenir, çalıştırılamaz.

**İçerik araması** (`server/files/search.ts`, `GET /api/files/search`): Dosyalar'daki arama kutusunda Ad / İçerik
anahtarı. İçerik modu yalnız ağacın listelediği dosyaları okur, her birini açarken uygulanan erişim kontrolüyle (gizli ve
gitignore'lu dosyalar aranmaz); binary ve 2 MB üstü dosyalar atlanır. Dış araç (rg, git grep) ve ağ isteği yok.
Seçenekler: büyük/küçük harf (Aa), tam kelime (ab; her alfabenin harf ve rakamları), regex (JS `u` sözdizimi,
hatalısı 400). Her satırın ilk eşleşmesi gösterilir, en çok 500 satır; sınıra ulaşılınca daraltma uyarısı çıkar.
Sonuca tıklamak dosyayı açar, satırı ortalar ve eşleşmeyi seçer (markdown kaynak görünümüne geçer). Kaydedilmemiş
düzenleme varsa başka dosyaya geçmeden önce sorulur; aynı dosyada yalnız imleç taşınır. Değiştirme (replace) yok.

```mermaid
flowchart LR
  box["Arama kutusu<br/>Ad / İçerik"] -- "300 ms sonra" --> api["GET /api/files/search"]
  api --> tree["listTree()<br/>ağacın dosyaları"]
  tree --> read["resolveAllowed + oku<br/>binary / 2 MB üstü atla"]
  read --> hits["satır başına ilk eşleşme<br/>en çok 500"]
  hits --> list["sonuç listesi"] -- tıkla --> open["openAt(dosya, yer)<br/>kirliyse sor"]
  open --> editor["Monaco: satıra git,<br/>eşleşmeyi seç"]
```

**Dosyalar ve erişim kuralları** (`server/files/paths.ts`, `server/http.ts`):

- Ağaç: git repo ise `git ls-files -co --exclude-standard` (gitignore uygulanır), değilse klasör taranır.
  Gitignore'lu bir dosya ağaçta görünmez ama yoluyla doğrudan açılabilir.
- Gizli (listelenmez, açılmaz, yazılmaz): `.git`, `node_modules`, `.venv`, `__pycache__`, `.ds_store`,
  `.orange-factory/cache` ve sır dosyaları: `.env*`, `.npmrc`, `.netrc`, `*.pem`, `*.key`, `*.p12`, `*.pfx`,
  `id_rsa` / `id_dsa` / `id_ecdsa` / `id_ed25519` (`.pub` dahil). Büyük/küçük harf duyarsız; symlink'in hedefi de
  kontrol edilir. Gitignore'lu ama sır olmayan dosyalar ağaçta görünmez ama yolu bilinirse açılır (önizlemedeki
  render çıktıları gibi).
- Kullanıcı seviyesi: `~/` ile başlayan yol yalnız bilinen hesapların (`claudeConfigDirs`) `agents/` ve `skills/`
  klasörlerinde kabul edilir; realpath de bu köklerden birinin içinde kalmalı (dışarı giden symlink 403).
- Açık dosya diskte değişirse: kaydedilmemiş düzenleme yoksa yeni hali yüklenir (`/api/events`), varsa düzenleme kalır ve
  kayıt çakışma uyarısı verir.
- Kayıt: diskteki versiyondan başlamalı (yoksa 409 `changed_on_disk`); eski içerik önce `cache/history`'ye yedeklenir.
- Silme: aynı versiyon kontrolü, önce yedek; geri alma yedeği yazar, o yolda dosya varsa 409. Aynı dosyanın silinmesi
  sürerken gelen ikinci silme 409 (bittikten sonra 404). Oluşturma
  (yeni kart, geri alma, slug) var olan dosyanın üstüne asla yazmaz (`wx` / hard link) ve klasör zaten olmalı.
  Symlink silinmez / taşınmaz.
- Kartlar dosya ağacının 5000 sınırına takılmaz: sadece `.md` ve `schema.yaml` dosyaları sayılır.
- `/files/*` (önizleme, "Aç"): `Content-Security-Policy: sandbox` ile servis edilir; proje HTML/SVG'si panel origin'inde script çalıştıramaz.
- Tarayıcı guard'ı: başka `Host` (DNS rebinding), `Sec-Fetch-Site: cross-site|same-site` (başka site veya başka yerel panel)
  ve başka origin'den / JSON olmayan yazma reddedilir. Tek istisna: `same-site` üst düzey sayfa açılışı (`GET /`,
  `Sec-Fetch-Mode: navigate`, `Sec-Fetch-Dest: document`), yani bir panelden diğerine link; iframe reddedilir.

## 8. CLI

| Komut | İş |
|---|---|
| `orange-factory [serve]` | Paneli başlat (port: yol hash'i); terminalden (TTY) çalıştıysa tarayıcıyı aç |
| `orange-factory validate [yol]` | Kartları şemaya ve ilişkilere göre doğrula (yol verilirse sadece altındakiler); her hata bir satır, hata ya da bozuk sınıf varsa exit 1 |
| `orange-factory card new <sınıf-yolu> "<başlık>"` | Sıradaki id ile kart dosyası oluştur, yolu yaz (`of-card` bunu kullanır). Örn. `card new docs/ideas "Fikir"` |
| `orange-factory decisions install [klasör] [tr\|en]` | Karar + toplantı sınıflarını `<klasör>/`'e (varsayılan `docs`, dil `tr`), `of-decide` / `of-meeting` skill'lerini `.claude/skills/`'e kopyala, `.orange-factory/cli.mjs`'i yaz, `.claude/settings.json`'a `card new` allow kuralını ekle; var olan sınıf ve skill'i ezmez, şablonla aynıysa takibe alır |
| `orange-factory work start <KART> [--account <klasör>]` | Açık panele kart işini worktree'de başlattır (MD-032); stdout'a yalnız session id yazar |
| `orange-factory --version` | Paketin sürümü (`cli.mjs`'teki pin) |
| `orange-factory --help` \| `-h` | Kullanım satırı, stdout'a, exit 0. Herhangi bir argüman `--help` / `-h` ise komut çalışmaz (başlığı tam olarak bu olan kart CLI'dan açılamaz). Yanlış kullanım stderr'e yazar, exit 2 |
| `orange-factory hooks install` | Terminal inbox hook'larını `.orange-factory/hooks/`'a kopyala, `.claude/settings.local.json`'a kaydet (panelin "Kur" butonuyla aynı iş) |

**Yayın** (`.github/workflows/ci.yml`): her push ve PR'da typecheck + test + build. main'e her push yeni patch
sürümdür: CI `npm version patch` ile sürüm commit'i ve `v<sürüm>` tag'ini main'e iter, sonra `npm publish` (npm
trusted publishing / OIDC: token yok, provenance otomatik). main o arada ilerlediyse push reddedilir ve hiçbir şey
yayınlanmaz (`--atomic`: commit de tag de gitmez). Minor / major sürüm elle: `npm version minor` commit'i push
edilince CI onun üstüne patch alır. İlk yayının sırası: commit → elle `npm publish` (0.1.0) → npmjs.com'da trusted
publisher (repo `farukcan/orange-factory`, workflow `ci.yml`, doğrudan `npm publish` izni; 2 gün içinde ilk yayını
yapmalı) → push. Sıra bozulursa CI sürüm commit'ini ve tag'i iter ama yayınlayamaz.
Bu repo'nun kendi içinde `npx -y orange-factory@<package.json'daki sürüm>` `command not found` verir: npm kök
paketi o sürümün kurulu hâli sayar, bin'i `node_modules/.bin`'de arar. Repo içinde `node bin/orange-factory.js`
kullanılır; bu yüzden buradaki `cli.mjs` de ancak pin'lediği sürüm `package.json`'dakinden farklıyken çalışır.

**`work start`** (`server/commands/work-start.ts` → `POST /api/work/<KART>/start-default`, `server/work/start-default.ts`):

- Varsayılanları panel doldurur, "Başlat" dialog'una hiç dokunmamakla aynıdır: aşamanın agent'ı (yoksa kartın son oturumununki),
  agent'ın modeli (MD-031; yoksa `opus`), izin modu `auto`, kartın `work.start` geçişi. İlk mesaj da dialog'unkidir
  (`shared/work-prompt.ts`), panelin dilinde: tarayıcı dili açılışta ve değişince `POST /api/language` ile bildirir, `cache/panel-language`'da
  durur; panel tarayıcıda hiç açılmadıysa İngilizce (AD-025). Otomatik akışın mesajı hep İngilizcedir.
- Birden çok Claude hesabı varsa `--account` zorunludur; yoksa hesaplar sayılır, oturum açılmaz.
- Exit 1, nedeni stderr'de: panel kapalı; aynı projede birden çok panel açık (portlarıyla); panele ulaşılamıyor (sandbox izin
  vermiyor ya da port yanıtsız); panelin kendi reddi.
- Agent çağırınca (`CLAUDECODE`) istek onun session id'sini taşır (`CLAUDE_CODE_SESSION_ID`). Panel yeni oturumu
  `cache/agent-started/`'a yazar ve karta `started by an agent (session …)` notu düşer; o oturumdan gelen `work start`'ı 403
  ile reddeder (HD-017). Otomatik zincir insanınki gibi açılır ve işaret zincirin açtığı her oturuma geçer (HD-021).
  Kazaya karşı frendir, güvenlik sınırı değildir.
- Oturum açıldı ama kart yazılamadıysa (taşıma ya da not) session id stdout'a, hata stderr'e yazılır ve exit 0'dır: script yeniden denemesin.
- Yanıtı süre sınırı olmadan bekler (yeni worktree'nin `worktree.setup`'ı 10 dakika sürebilir). İkinci istek 409 alır.

Bir kartın worktree'sinde çalıştırılan komut ana klasörü kullanır (git common dir'den bulur) ve `card new` o zaman tam
yol basar. Aynı anda iki `card new` aynı id'yi alamaz (sınıf başına `.card-new.lock`).

```mermaid
flowchart LR
  push["main'e push"] --> check["check: typecheck · test · build"]
  check --> bump["npm version patch<br/>commit + tag → main"]
  bump -- "main ilerlemiş" --> stop["dur: yayın yok"]
  bump -- "push OK" --> pub["npm publish (OIDC)"]
  pub --> proj["projeler: npx orange-factory<br/>→ cli.mjs güncelleme listesinde"]
```

## 9. Milestone'lar

Her milestone'dan önce soru turu yapılır.

| # | Kapsam |
|---|---|
| M0 | Paket iskeleti, CLI `serve`, port, tema, sidebar, i18n, Dosyalar (ağaç + Monaco + MD preview) |
| M1 | Kart sistemi: keşif, doğrulama, 4 view, kart detayı, ilişkiler/backlink, sil / slug, SSE, Genel bakış, CLI `validate` / `card new`. Dogfood: bu repoda `docs/` altında specs, features, stories, jobs, ideas, plans |
| M2 | Oturumlar (tamamı) + hesaplar/limitler + terminal inbox hook'ları + Git sayfası |
| M3 | Karar sınıfları, human-decision UI + oturuma bildirim, `of-decide`, `of-meeting`, toplantı başlatma |
| M4 | Init (form + `of-init`), katalog kopyalama, Agent & Skill sayfası + güncelleme diff'i |
| M5 | npm yayını: `{{cli}}` (exact pin), `--version`, LICENSE, CLAUDE.md bloğu + allow rule güncelleme listesinde, "Tümünü uygula", CI + otomatik release |
| M6 | Oturumlar arası arama (§4): ad + kullanıcı + Claude metni, subagent'lar dahil; tüm kelimeler; ilk 3 parça; mesaja atlama ve pencere görünümü |
| M7 | Sır dosyaları gizli yollara (§7); IBM Plex Mono pakete (`@fontsource`), Google Fonts isteği yok |
| M8 | Kanban'da Alt+←/→ ile taşıma, kart sayfasında yedekler, görsel lightbox (§3) |
| M9 | Worktree ile paralel işler (SPEC-003). A1: karttan başlat ve gör; A2: incele ve geri gönder (§4). A3: merge, discard ve yarım kalanı tamamlama (§4) |
| M10 | Proje akışı (SPEC-004). Akış sayfası: aşamalar, aşamanın agent'ı, agent'ın yaptığı geçiş (`by_agent`), otomatik başlatma (`auto`). Karar: HD-006, HD-007 |
| M11 | Kartı anan oturumlar kart sayfasında; dark mode (Sistem / Açık / Koyu); çalışan panellerin ortak kaydı ve sidebar'dan geçiş. Karar: HD-009, plan: PLAN-015 |

## 10. Kapsam dışı

Hosted/çok kullanıcılı kullanım, şifre/auth (loopback-only), tek panel sürecinde birden çok proje.

Dark mode, projeler arası geçiş ve oturum-kart bağı burada sayılıyordu; çekirdek (M0–M10) bittiği için M11'e alındı (HD-009).



![Ekran görüntüsü](assets/78ab687a8613a1a5.png)
