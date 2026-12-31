# Orange Factory

English: [README.md](README.md)

<img width="1752" height="2336" alt="Concept" src="https://github.com/user-attachments/assets/4fd86b25-6cf2-46c7-b003-dc34b4735d41" />


Bir proje klasörüne `npx` ile eklenen, Claude Code ile çalışan **agentic proje paneli**. İşleri, kararları ve
ürün bilgisini projenin içinde, şemalı markdown kartlar olarak tutar. Claude Code oturumlarını izler ve yönetir;
agent'ların ve insanın birlikte çalışacağı yapıyı (agent rolleri, skill'ler, karar akışı) projeye kurar.

- Panel kodu npm paketinde yaşar; projeye sadece veri yazılır (`.orange-factory/`, `.claude/`, kart klasörleri).
- Yereldir: sadece `127.0.0.1`'i dinler, hesap ya da sunucu gerektirmez, dışarıya istek atmaz.
- Arayüz Türkçe ve İngilizce.

Ayrıntılı tasarım ve kararlar: [docs/spec.md](docs/spec.md).

## Ne yapar

| Bölüm | İş |
|---|---|
| **Kartlar** | `schema.yaml` içeren her klasör bir kart sınıfıdır ve panele kendiliğinden sekme olarak eklenir. Tablo, kanban (sürükle-bırak, Alt+←/→; sütunda ilk 20 kart, "Tümünü göster"), ağaç ve timeline görünümleri. Kart detayında şemadan form ya da ham markdown, ilişkiler ve backlink'ler, `[[ID]]` wiki-link'leri, doğrulama hataları, yedekler. |
| **Genel bakış** | Son değişen ve geçersiz kartlar, aktif oturumlar, bekleyen izinler ve insan kararları, harcama ve limit özeti. Init yapılmamışsa "Projeyi kur". |
| **Kararlar** | Bekleyen insan kararları formla yerinde verilir; karar, kartı açan oturuma mesaj olarak gider. Toplantı ve agent kararları. |
| **Oturumlar** | Projenin tüm Claude hesaplarındaki oturumları: timeline (mesajlar, tool kartları, diff'ler, görseller), subagent'lar, context analizi. Panelden oturum başlatma (hesap, model, agent, izin modu), izin ve soru onayları, terminaldeki oturuma mesaj. Ad ve mesajlarda arama; bir sonuç o mesaja atlar. |
| **Karttan çalışma** | Kartta "Başlat": agent kendi git worktree'sinde (branch `of/<KART>`) çalışır, birden çok iş aynı anda yürür. Kartlar ortak kalır, ana klasördeki koda yazma engellenir, tur bitince kart `review`'a geçer. "İncele": kriterler ve diff yan yana, notla geri gönderilir. "Merge" işi tek commit yapar, conflict ana klasöre girmez; "Discard" siler ama kopyasını gizli bir git ref'inde saklar ([spec §4](docs/spec.md#karttan-çalışma-worktree)). |
| **Agent & Skill** | Proje ve kullanıcı seviyesindeki agent ve skill'leri listeler, düzenler; boş, katalogdan ya da Claude ile yenisini açar. Paket güncellenince değişen şablonları diff'le gösterir, "Tümünü uygula" ile günceller. |
| **Dosyalar** | Proje ağacı, ad ve içerik araması (Aa / tam kelime / regex; sonuç satırı seçili açılır), Monaco editör, markdown için görsel editör ve önizleme (frontmatter kartı, mermaid, kod renklendirme, görsel/video/ses, lightbox), kayıt öncesi yedek ve geri yükleme. |
| **Git** | Değişiklikler ve diff, stage, commit, push, branch, geçmiş. |
| **Harcama · Hesaplar** | Oturum ve model bazında token/maliyet; hesapların 5 saatlik ve 7 günlük limitleri. |
| **Akış** | Her kart sınıfının aşamaları, aşama başına agent ve geçişler tek tabloda; kaydedince `schema.yaml` ve `index.yaml` yazılır. İşaretli aşamada agent, önceki tur bitince kendiliğinden başlar ([spec §3.2](docs/spec.md#32-sınıf-klasörü)). |
| **Komutlar** | Proje kökündeki `justfile`'ın tarifleri: ad, parametreler, açıklama, grup. [`just`](https://just.systems) kurulu olmalı. Çalıştır, Durdur, canlı çıktı; parametre ya da onay isteyen tarif modal açar ([spec §7](docs/spec.md#7-panel-yapısı)). |
| **Kartı anan oturumlar** | Kart sayfası, mesajlarında kart id'si geçen oturumları kendiliğinden listeler; bir sonuç o mesaja atlar ([spec §4](docs/spec.md#4-claude-oturumları)). |
| **Tema** | Sistem / Açık / Koyu, sidebar'ın altında; Sistem işletim sisteminin temasını izler. |
| **Proje değiştirici** | Başka projelerin panelleri de açıksa sidebar'daki proje adı listeye dönüşür, seçilen panele geçilir ([spec §7](docs/spec.md#7-panel-yapısı)). |

Sır dosyaları (`.env*`, `.npmrc`, `.netrc`, `*.pem`, `*.key`, SSH anahtarları…), `.git` ve `node_modules` panelde
hiç görünmez, açılmaz ve yazılmaz ([spec §7](docs/spec.md#7-panel-yapısı)).

## Kurulum

Gereken: Node ≥ 22; oturumlar için [Claude Code](https://docs.claude.com/en/docs/claude-code) (`claude` PATH'te).

```sh
cd <proje>
npx orange-factory
```

Panel terminalden açıldıysa tarayıcıyı da açar. Port proje yolundan türetilir (4300–4999), yani aynı proje hep
aynı adreste açılır.

Karttan çalışma (worktree) git reposu ve en az bir commit ister: klasör repo değilse `git init` çalıştır, Init'ten
sonra da yazdığı dosyaları (kart klasörü, `.claude/agents/`, `.claude/skills/`, `.claude/settings.json`, `CLAUDE.md`, `.orange-factory/`) commit'le; commit'lenmeyen
agent'lar worktree'ye gelmez.

İlk açılışta Genel bakış **Projeyi kur** der. Init formu seçtiğin kart sınıflarını, agent rollerini ve
`of-*` skill'lerini projeye kopyalar, `CLAUDE.md`'ye işaretli bir blok ekler ve `/of-init` röportaj oturumunu
başlatır. Bu oturumda Claude eksik ürün bilgisini sorar, kartlara yazar ve projenin ilk insan kararlarını açar.

Pakette gelen katalog:

- **Kart sınıfları** (TR / EN): `specs`, `features`, `stories`, `jobs`, `plans`, `ideas`, `knowledge`, karar ve
  toplantı sınıfları.
- **Agent rolleri**: architect, designer, developer, product-manager, qa, researcher.
- **Skill'ler**: `of-card` (kart yazma), `of-decide` (karar), `of-meeting` (toplantı), `of-init` (ilk röportaj).

## Kart sistemi

Bir kart sınıfı, şu üç dosyayı taşıyan herhangi bir klasördür; kartlar aynı klasördeki markdown dosyalarıdır:

```
docs/ideas/
├── schema.yaml     # frontmatter'ın JSON Schema'sı (YAML)
├── index.yaml      # başlık, id öneki, ikon, görünümler, kanban alanı, ilişki hedefleri, sidebar sayacı (badge)
├── index.md        # sınıfın yazım kuralları (agent'lar kart yazmadan önce okur)
└── IDEA-001-gorsel-lightbox.md
```

```markdown
---
title: Önizlemede görsel lightbox
status: accepted
created: 2026-12-14
---

Markdown önizlemesindeki görsel tıklanınca büyük açılsın.
```

Id'yi ve dosya adını CLI verir (`card new`); agent'lar da kartı bu komutla açar. Alt klasörler hiyerarşiyi
belirler. Kartlar diskte değişince panel canlı güncellenir. Ayrıntı: [spec §3](docs/spec.md#3-kart-sistemi).

## Kararlar ve toplantılar

| Tür | Önek | Kim verir | Ne zaman |
|---|---|---|---|
| Agent kararı | `AD` | Tek agent | Agent'ın kendi alanı, önemsiz, geri alınabilir |
| Toplantı kararı | `MD` | Agent toplantısı | Önemli, birden çok agent'ı ilgilendirir, insan gerektirmez |
| İnsan kararı | `HD` | İnsan | Ürünün geleceğini etkiler, geri alınması pahalı |
| Toplantı | `MTG` | — | Gündem, katılımcılar, tutanak |

Agent'lar `of-decide` ile hangi türe gireceğine karar verip kartı açar. "Toplantı başlat" bir MTG kartı ve
`/of-meeting` çalıştıran moderatör oturumu açar; agent'lar turlarla görüş bildirir, toplantı kart sayfasında
canlı izlenir. Ayrıntı: [spec §5](docs/spec.md#5-kararlar-ve-toplantılar).

## CLI

```sh
npx orange-factory                                # paneli başlat (serve)
npx orange-factory validate [yol]                 # kartları şemaya ve ilişkilere göre doğrula; hata varsa exit 1
npx orange-factory card new docs/ideas "Başlık"   # sıradaki id ile kart aç, yolunu yaz
npx orange-factory work start JOB-012             # açık panelde kart işini worktree'de başlat, session id'yi yaz
npx orange-factory hooks install                  # terminal oturumlarına panelden mesaj için hook'lar
npx orange-factory decisions install [klasör] [tr|en]  # karar + toplantı sınıfları, of-decide / of-meeting
npx orange-factory --version
npx orange-factory --help                         # kullanım satırı (-h de olur)
```

`work start` projenin paneli açıkken çalışır ve "Başlat" dialog'unun varsayılanlarını kullanır. Birden çok Claude hesabı
varsa `--account ~/.claude-<ad>` zorunludur. Agent'lar da kullanabilir; onların başlattığı
oturum ve onun zincirinde kendiliğinden başlayan oturumlar başka iş başlatamaz. Sonraki aşama insanınki gibi kendiliğinden başlar.

Agent'ların kart komutu `node .orange-factory/cli.mjs`'tir; paketin sürümü yalnız bu dosyada sabitlenir. Yeni sürümle
açılan panel dosyayı güncelleme listesinde gösterir. Dosyayı commit'le: worktree'ler onu git'ten alır.
Ayrıntı: [spec §8](docs/spec.md#8-cli).

## Güvenlik

Panelde şifre yoktur; dosya okur, yazar ve Claude oturumu başlatır. Bu yüzden:

- Sadece `127.0.0.1`'i dinler. Başka bir `Host` (DNS rebinding), başka siteden gelen istekler ve başka origin'den
  yazmalar reddedilir. Tek istisna: başka bir yerel panelden bu panelin sayfasını açmak (proje değiştirici).
- Proje dosyaları `Content-Security-Policy: sandbox` ile servis edilir: projedeki HTML ya da SVG panelde script
  çalıştıramaz.
- Karttan başlatılan worktree oturumunda Bash, Claude Code sandbox'ında çalışır. Kazayı önler, güvenlik sınırı değildir.
- Proje dışına çıkan yollar ve symlink'ler reddedilir. Kayıt sürüm kontrolüyle yapılır ve öncesinde yedek alınır.

## Geliştirme

```sh
npm install          # prepare script'i server + web'i dist/'e derler
npm run panel        # derle ve bu repo için paneli başlat
npm test             # vitest
npm run typecheck    # web + server tsconfig'leri
```

| Klasör | İçerik |
|---|---|
| `bin/` | CLI giriş noktası |
| `server/` | Hono server: dosyalar, kartlar, oturumlar, git, katalog, hook'lar |
| `web/` | Vite + React 19 panel |
| `shared/` | Server ile web'in ortak tipleri ve saf fonksiyonları |
| `templates/` | Init'in kopyaladığı katalog: kart sınıfları, agent'lar, skill'ler, `CLAUDE.md` bloğu |
| `test/` | vitest |
| `docs/` | Bu repo'nun kendi kartları: plans, features, specs, stories, jobs, ideas, kararlar, toplantılar |

Repo kendi işini kendi paneliyle takip eder: her milestone bir `PLAN`, işleri `JOB` kartlarıdır.

**Yayın:** main'e her push CI'da (`.github/workflows/ci.yml`) typecheck, test ve build'den geçer; sonra patch
sürümü artırılıp npm'e yayınlanır (trusted publishing, token yok, provenance ile). Sürüm commit'ini CI attığı için
push'tan önce `git pull` gerekir. Ayrıntı: [spec §8](docs/spec.md#8-cli).

## Mimari

```mermaid
flowchart LR
  cli["bin/orange-factory.js<br/>serve · validate · card new · work start · hooks install · decisions install"] --> server["server/ (Hono, dist/server)"]
  cli -->|"decisions install"| catalog
  server -->|"/api/files · /api/cards · /api/git"| files["proje dosyaları + kart sınıfları"]
  server -->|"/api/decisions · /api/meetings"| files
  server -->|"/api/init · /api/agent-skills · /api/catalog/updates"| catalog["templates/ katalog<br/>sınıflar · agent'lar · skill'ler"]
  catalog -->|"Init · decisions install (takipli kopya)"| files
  server -->|"/api/events (SSE, fs.watch)"| web
  server -->|"statik"| web["web/ (Vite + React, dist/web)"]
  server -->|"/api/sessions: transcript oku, ara, claude -p başlat"| claude["Claude Code<br/>~/.claude*/projects"]
  claude -->|"permission bridge MCP"| server
  hooks[".orange-factory/hooks<br/>panel-inbox · panel-wait"] -->|"inbox kuyruğu"| claude
```

## Lisans

MIT
