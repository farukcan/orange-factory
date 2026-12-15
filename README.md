# Orange Factory

Orange Factory, bir proje klasörüne npx ile eklenen bir agentic paneldir.
- skills agents klasörlerini editleyebilir oluşturabilir. kendi skillerini dahil edebilir.
- claude code oturumlarınu görüntüleyebilir müdahil olabilir (o proje klasörü için)
- projenin initiliazyonunu, gerekli agentleri ve skillerin seçini, sistemlerin ve kartların kurulumu yapabilir. proje başı kararları aldırır,ürün bilgilerini toplar)
- monaca editörü kod editörü olarak bulundurur. markdownları kendi preview edebilir.
- kart sistemi vardı. kartlar bir şemaya sahip md dosyalarıdır. yazılımdaki class gibi frontmatterları vardır. {kartSınıfı}/schema.yaml | index.yaml | index.md gibi dosyalar içerir.
- kart sistemi panele otomatik dahil edilir. örneğin specs/schema.yml varsa Specs sekmesi panele eklenir. Hiyerarşi alt klasörlere göre belirlenir.
- kart sistemini notion ve directusun "yml frontmatter içeren md" dosyalarıyla yapılan karışımı gibi düşünebilirsin.
- kart sistemi kullanılarak iş takibi (agile,specs,features,jobs,plan,story,idea,human-decisions) gibi takipler sistemler eklenir. her kart sistemi panelden görünlebilir. (biraz directus gibi)
- kullanıcı kararlarını not eder. karphaty ikinci beyin gibi kart sistemi oluştup dökümantasyon yapabilir.
- agentlerin kendi aralarında toplantı yapıp kararlar almasını sağlayabilir.
- üç farklı karar biçimi vardır.
- > agent-decision (tek bir agentin aldığı karar, önemsiz ve agentin konusu olan durumlar geçerli),
- > meeting-decision (agentlerin toplantı yapıp aldığı karar, önemli ama insan gerektirecek kadar kritik olmayabilir),
- > human-decision (insanın verdiği nihai karar, ürünün geleceğini etkileyecek, çok önemli kararlar)

## Kullanım

Node ≥ 22 gerekir. Panel, projenin klasöründe çalıştırılır ve sadece `127.0.0.1`'i dinler:

```sh
cd <proje>
npx orange-factory
```

Port proje yolundan türetilir (4300–4999); aynı proje hep aynı porttan açılır. Panel verisi projede
`.orange-factory/` altına yazılır. Ayrıntılı tasarım: [docs/spec.md](docs/spec.md).

Kart sınıfı = `schema.yaml` içeren klasör (§3). Panelin yanında beş komut:

```sh
npx orange-factory validate [yol]                 # hata varsa exit 1
npx orange-factory card new docs/ideas "Başlık"   # yeni kartın yolunu yazar
npx orange-factory hooks install                  # terminal oturumlarına panelden mesaj için
npx orange-factory decisions install [klasör] [tr|en]  # karar + toplantı sınıfları, of-decide / of-meeting skill'leri
npx orange-factory --version                      # agent'ların kart komutu bu sürüme sabitlenir
```

Claude Code oturumları (§4): panel projenin tüm hesaplardaki oturumlarını listeler, panelden yeni oturum
başlatır, izin isteklerini onaylatır; terminaldeki oturuma mesaj `hooks install` ile kurulan hook'larla gider. Arama
kutusu adın yanında mesajlarda da arar (subagent'lar dahil); bir sonuç o mesaja atlar.

Kararlar ve toplantılar (§5): agent'lar `of-decide` ile karar kartı açar; insan kararları (HD) 02 Kararlar
sayfasında yerinde verilir ve kartı açan oturuma mesaj olarak gider. "Toplantı başlat" bir MTG kartı ve
`/of-meeting` çalıştıran moderatör oturumu açar; toplantı kart sayfasında canlı izlenir.

Init ve Agent & Skill (§6): Init yapılmamışsa (`config.yaml`'da `project` yok) Genel bakış "Projeyi kur" der. Init seçilen kart sınıflarını,
agent rollerini ve OF skill'lerini kopyalar, `CLAUDE.md`'ye işaretli blok ekler, `/of-init` röportaj oturumunu
başlatır. 04 Agent & Skill proje ve kullanıcı seviyesindeki agent / skill'leri listeler, düzenler, yenisini açar
(boş, katalogdan, Claude ile); paketteki şablonlar değişince diff gösterip uygulatır. Agent'ların kart komutu
paketin sürümüne sabitlenir (`npx -y orange-factory@<sürüm>`); yeni sürümle açılan panel, `CLAUDE.md` bloğu ve
allow rule dahil, değişen dosyaları "Tümünü uygula" ile tek seferde güncelletir.

Bu repo kendi işlerini `docs/` altındaki sınıflarla (plans, features, specs, stories, jobs, ideas, knowledge,
kararlar, toplantılar) takip eder.

## Geliştirme

```sh
npm install          # prepare script'i server + web'i dist/'e derler
npm run panel        # derle ve bu repo için paneli başlat
npm test             # vitest
npm run typecheck    # web + server tsconfig'leri
```

Yayın: main'e her push CI'da (`.github/workflows/ci.yml`) test edilir, patch sürümü artırılıp npm'e yayınlanır
(trusted publishing, token yok). Sürüm commit'ini CI attığı için push'tan önce `git pull` gerekir. İlk yayının
sırası ve ayrıntı: spec §8.

```mermaid
flowchart LR
  cli["bin/orange-factory.js<br/>serve · validate · card new · hooks install · decisions install"] --> server["server/ (Hono, dist/server)"]
  cli -->|"decisions install"| catalog
  server -->|"/api/files · /api/cards · /api/git"| files["proje dosyaları + kart sınıfları"]
  server -->|"/api/decisions · /api/meetings"| files
  server -->|"/api/init · /api/agent-skills · /api/catalog/updates"| catalog["templates/ katalog<br/>sınıflar · agent'lar · skill'ler"]
  catalog -->|"Init · decisions install (takipli kopya)"| files
  server -->|"/api/events (SSE, fs.watch)"| web
  server -->|"statik"| web["web/ (Vite + React, dist/web)"]
  server -->|"/api/sessions: transcript oku, claude -p başlat"| claude["Claude Code<br/>~/.claude*/projects"]
  claude -->|"permission bridge MCP"| server
  hooks[".orange-factory/hooks<br/>panel-inbox · panel-wait"] -->|"inbox kuyruğu"| claude
```
