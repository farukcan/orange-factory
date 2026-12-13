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
npx github:farukcan/orange-factory
```

Port proje yolundan türetilir (4300–4999); aynı proje hep aynı porttan açılır. Panel verisi projede
`.orange-factory/` altına yazılır. Ayrıntılı tasarım: [docs/spec.md](docs/spec.md).

## Geliştirme

```sh
npm install          # prepare script'i server + web'i dist/'e derler
npm run panel        # derle ve bu repo için paneli başlat
npm test             # vitest
npm run typecheck    # web + server tsconfig'leri
```

```mermaid
flowchart LR
  cli["bin/orange-factory.js"] --> server["server/ (Hono, dist/server)"]
  server -->|"/api/*"| files["proje dosyaları"]
  server -->|"statik"| web["web/ (Vite + React, dist/web)"]
```
