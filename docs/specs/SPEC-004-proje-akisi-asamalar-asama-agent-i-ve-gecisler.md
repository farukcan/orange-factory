---
title: "Proje akışı: aşamalar, aşama agent'ı ve geçişler"
status: done
created: 2026-12-20
feature: FEAT-010
---

> **Onaylandı (insan, 2026-12-21)**, A1 ve A2 birlikte: [[PLAN-014]]. [[FEAT-010]]'un tasarımı. Dayandığı kararlar: [[MD-015]] (panel kodunda statü adı yok, `work:`
> haritası), [[MD-016]] (tur sonu). [[MD-008]]'in M9 dışında bıraktığı otomatik başlatma burada akış ayarı olarak gelir (insan, 2026-12-20).

## Amaç

Proje sahibi her kart sınıfının akışını (aşamalar, aşamanın agent'ı, geçişler) panelde **tek sayfadan** görür ve düzenler.

## Temel fikir: yeni format yok, tek editör var

Akışın üç parçasından ikisi zaten projede duruyor. Eksik olan aşama agent'ı, agent'ın yaptığı geçiş ve bunları birlikte
düzenleyen sayfa (otomatik başlatma ayarıyla). Bu yüzden ayrı bir "akış dosyası" açılmaz (iki kaynak birbirinden kayardı); sayfa var olan iki dosyayı yazar:

| Akışın parçası | Nerede durur | Durum |
|---|---|---|
| Aşamalar ve sırası | `schema.yaml` → alanın `enum`'u | var |
| Yeni kartın aşaması | `schema.yaml` → alanın `default`'u | var |
| Panel olayının yaptığı geçiş | `index.yaml` → `work.start` / `review` / `send_back` / `merge` / `discard` | var ([[MD-015]]) |
| Agent'ın yaptığı geçiş | `index.yaml` → `work.by_agent` | **yeni** |
| Aşamanın agent'ı | `index.yaml` → `work.agents` | **yeni** |
| Agent'ı kendiliğinden başlayan aşamalar | `index.yaml` → `work.auto` | **yeni** |
| İnsanın yaptığı geçiş | tanımlanmaz: kanban ve kart formu her aşamaya taşır | var |

```yaml
# docs/jobs/index.yaml
work:
  field: status
  start: {todo: doing}
  review: {doing: review}
  send_back: {review: doing}
  merge: {review: done}
  discard: {doing: todo, review: todo}
  by_agent: {doing: review}                # agent işini bitirince kendisi yazar
  agents: {doing: developer, review: qa}   # aşama → dialogda seçili gelen agent
  auto: [review]                           # kart buraya gelince agent'ı kendiliğinden başlar; yoksa hep insan başlatır
```

```mermaid
flowchart LR
  page["Akış sayfası<br/>#/flow"] -- "Kaydet" --> schema["schema.yaml<br/>enum · default"]
  page -- "Kaydet" --> index["index.yaml<br/>work:"]
  schema --> kanban["Kanban sütunları · kart formu · validate"]
  index --> events["Panelin statü yazımı (work.*)"]
  index --> dialog["Başlat dialoğu<br/>agent + prompt cümlesi"]
```

## Davranış

- **Aşamanın agent'ı:** "Başlat" ve yeni oturuma "Geri gönder", oturum çalışırken kartın **duracağı** aşamanın agent'ını seçili
  getirir: geçiş varsa hedef aşama (`todo → doing` ise `doing`'inki), yoksa kartın şu anki aşaması (`review`'da "Başlat" → `qa`).
  "Başlat"ta "Kartı taşı" kapatılırsa kart yerinde kalır; agent ve `by_agent` cümlesi de şu anki aşamadan gelir (elle
  değiştirilmedikçe kutuyu izler). Aşamada agent yoksa bugünkü gibi kartın son oturumundaki agent. İnsan dialogda değiştirebilir.
- **"Geri gönder"in hedefi:** kartın geri gönderildiği aşamanın agent'ı varsa o agent'ın son oturumu; o agent'ın oturumu yoksa
  "yeni oturum" (aşamanın agent'ı seçili gelir). Aşamada agent yoksa worktree'nin son oturumu. Böylece otomatik zincirden sonra
  düzeltme notu reviewer'a (`qa`) değil, işi yapan agent'a gider. İnsan başka oturum seçebilir.
- **`by_agent`:** panel bu geçişi yazmaz. O aşamada başlatılan oturumun prompt'una bir cümle ekler: "İşin bitince kartın `status`
  alanını `review` yap." Cümle dialogda görünür, silinebilir. `by_agent` yoksa prompt bugünkü gibi kalır.
- **Geçişler zorlanmaz:** tanım dışı bir taşıma (insan ya da agent) engellenmez; panel yalnız kendi yazımında haritaya bakar.
- **Harita yoksa** panel karta dokunmaz, agent varsayılanı son oturumunkidir (bugünkü davranış).

## Otomatik başlatma (ayar, varsayılan kapalı)

İnsan kararı (2026-12-20): kart bir aşamaya gelince agent'ının kendiliğinden başlaması **akıştaki ayara bağlı**. Ayar aşama
başınadır (`work.auto`); işaretlenmeyen aşamada bugünkü gibi insan başlatır. Kurallar ([[HD-007]]):

- **Ne zaman:** panelin kart için başlattığı bir worktree oturumunun turu hatasız bitince panel karta bakar. Kart `auto` bir aşamaya
  geçmişse (`work.review` ya da `by_agent` ile) o aşamanın agent'ı aynı worktree'de yeni oturumla başlar; boştaki eski oturum kapanır.
- **Ne zaman değil:** kartı kanban'da sürüklemek, dosyayı elle ya da `git checkout` ile değiştirmek, panelin yeniden açılması. Bunlar
  yanlışlıkla ya da toplu oturum açardı; insan zaten "Başlat"a basabilir. Ana klasörde başlatılan işte de çalışmaz.
- **Döngü koruması:** insan araya girmeden her aşama bir zincirde en çok bir kez kendiliğinden başlar. `doing → review → doing`
  akışında ikinci `doing` insanı bekler; zincir en çok aşama sayısı kadar uzar.
- **Harcama ve izin:** hesap, izin modu ve effort zinciri başlatan oturumdan gelir. Model aşama agent'ının dosyasından gelir; orada yoksa
  (boş, `inherit` ya da panelin listesinde olmayan ad) zinciri başlatan oturumun modeli kullanılır, bir önceki aşamanınki değil ([[MD-031]]). Hata ile biten ya da durdurulan tur zinciri
  keser. İzin sorusu bugünkü gibi panelde insanı bekler.
- **Merge hiçbir zaman otomatik değildir.**

## QA sonucu

Karar: [[MD-042]]. Sınıfın şemasında `qa: passed | failed` alanı varsa QA agent'ı sonucu oraya yazar. Panel `qa` adlı agent'ı
kart için başlattığında ("Başlat", "Geri gönder", kendiliğinden) alanı siler ve kartta iz bırakır; QA aşaması statü adıyla
tanınmaz. İnceleme ekranı sonucu gösterir; `failed` ise "Geri gönder" notu hazır gelir, Merge dialogu uyarır ama engellemez.
Alanı olmayan sınıfta davranış değişmez.

## Akış sayfası

Sidebar'da "Akış" (`#/flow`). Her sınıf bir tablo: satır = aşama; sütunlar = sıra, ad, kart sayısı, yeni kart burada başlar, agent,
kendiliğinden başlasın (kutu), altı geçiş (her biri hedef aşama ya da "—"). Aşama eklenir, sıralanır, silinir; sınıf başına "Kaydet".

- Listelenen sınıflar: `role`'ü olmayan ve `work.field`'ı (yoksa `kanban.field`'ı) `enum` olanlar. Rollü sınıfların (kararlar,
  toplantılar) statülerini panel kodu bildiği için akışları düzenlenmez.
- Kartı olan aşama silinmez; sayfa kaç kart olduğunu söyler, sunucu da reddeder (409).
- Yeni kartın başladığı aşama silinmez (`default` giderse zorunlu alanda `card new` geçersiz kart açardı): önce başka aşama
  başlangıç seçilir.
- Agent ve geçiş select'leri en uzun seçeneği kadar geniştir; tablo dar ekranda yatay kayar.
- Yeniden adlandırma yok: yeni aşama ekle, kartları taşı, eskisini sil.
- Kaydetme, sınıfın sayfadaki sürümünden başlar; dosya bu arada değiştiyse 409. Yeni metin yazılmadan önce `loadClass` ile
  denetlenir (bozuk sınıf hiç yazılmaz), iki dosya da önce yedeklenir. YAML yorumları ve diğer alanlar korunur.
- Aşama silinince ona giden ve ondan çıkan geçişler, agent'ı ve `auto` işareti de silinir.

**Doğrulama:** `by_agent`, `agents` ve `auto`'daki aşamalar enum'da, `auto` aşamanın agent'ı `agents`'ta olmalı; yoksa sınıf hatalı
(`validate` exit 1). Agent'ın var olduğu
`validate`'te denetlenmez: agent kullanıcı seviyesinde (`~/.claude/agents/`) olabilir, CI'da bulunmaz. Sayfa bulunmayan agent'ı işaretler.

## Kabul

1. Sayfadan aşama eklenince `schema.yaml` enum'u, kanban sütunları ve kart formu değişir; yorumlar ve diğer alanlar aynı kalır.
2. Kartı olan aşama silinemez; kartsız aşama silinince haritada izi kalmaz ve `validate` temizdir.
3. Aşamaya atanan agent "Başlat"ta seçili gelir; atanmamışsa son oturumunki.
4. `by_agent` olan aşamada başlatılan oturumun prompt'unda geçiş cümlesi vardır, olmayanda yoktur.
5. Açık sayfadayken diskte değişen sınıf 409 verir, dosyalar değişmez.
6. `by_agent`, `agents` ve `auto` kullanmayan projede hiçbir davranış değişmez; kaydedilmeyen sınıfın dosyaları bayt düzeyinde aynıdır.
7. Hiçbir statü adı panel koduna girmez; testler projenin kendi statü adlarını kullanan bir akış içerir.
8. `auto` aşamada: tur hatasız bitince agent bir kez başlar; hata, durdurma, sürükleme ve panelin yeniden açılmasında başlamaz;
   `doing ↔ review` döngüsünde aynı aşama ikinci kez kendiliğinden başlamaz.

## Yapım (2026-12-21, branch `of/FEAT-010`)

Kabul → test: 1, 2, 5, 6 `test/flow.test.ts` (şablon sınıfları bayt düzeyinde, elle biçimlenmiş YAML, 409/400/404);
3, 4 `test/stage-agent.test.ts`; 8 `test/auto-start.test.ts` (bir kez başlar, zincirdeki aşamada durur, hatalı turda
başlamaz); doğrulama `test/card-work.test.ts`. Durdurulan tur hatalı turla aynı yoldan geçer (yalnız hatasız tur
devam eder); sürükleme ve yeniden açılış hiçbir zincir başlatmaz (zincirler bellekte).

Sapmalar ve kalanlar:
- "Geri gönder"de yeni oturuma eklenen `by_agent` cümlesi ipucunda görünür ama silinemez (not ayrı bir kutu); "Başlat"ta silinebilir.
- Değişen dosya `yaml` kütüphanesinin biçimiyle yazılır (LF, `{a: b}`); değer değişmeyen dosyaya hiç yazılmaz.
- Agent'ı bulunamayan `auto` aşama başlamaz (Claude Code onu sessizce varsayılan agent'la çalıştırırdı); uyarı log'a düşer ve kartın sonuna panelin iz satırı olarak yazılır (`- panel: auto-start: the agent X of stage Y is not in the worktree's .claude/agents nor in ~/.claude/agents`), böylece kartı açan insan nedenini görür. Aynı satır başka başlatma hatalarında da yazılır.
- Elle denendi (2026-12-21, projenin geçici kopyası, gerçek Claude Code, haiku): sayfadan aşama/agent/`auto`/`by_agent`
  kaydı (yalnız değişen satırlar yazıldı, yorumlar kaldı), kanban'da yeni sütun, diskte değişen sınıfta 409 (dosyalar aynı),
  kartsız aşamanın izsiz silinmesi; "Başlat"ta aşamanın agent'ı ve geçiş cümlesi; `doing` → `review` zincirinde `qa`'nın bir kez
  kendiliğinden başlaması, eski oturumun kapanması.
- Düzeltmeler ([[JOB-060]]): "Kartı taşı" kapalıyken agent ve cümle kartın şu anki aşamasından; başlangıç aşaması silinmez;
  dar select'ler; "Geri gönder"in varsayılan hedefi aşamanın agent'ı. Testler `test/stage-agent.test.ts`, `test/flow.test.ts`.

## Yapım sırası

1. **A1:** akış sayfası, `agents`, `by_agent`. Tek başına işe yarar.
2. **A2:** `auto`. A1'deki alanlara dayanır.

## İnsan kararları

- 2026-12-20: otomatik başlatma akıştaki aşama ayarına bağlı (`work.auto`, varsayılan kapalı).
- 2026-12-20: akış bugünkü iki dosyada saklanır; ayrı `flow:` bloğu yok ([[HD-006]]).
- 2026-12-20: otomatik başlatma yalnız panelin gördüğü tur sonunda; sürükleme başlatmaz; her aşama zincirde en çok bir kez ([[HD-007]]).
- 2026-12-24: kanban'da `auto` aşamaya taşırken panel sorar: Taşı ve çalıştır, Sadece taşı, İptal ([[HD-014]]). Sürükleme yine sormadan başlatmaz. Yapımı: [[JOB-098]].

## Kapsam dışı

Geçiş zorlama (izin/kapı), statü kategorisi (todo/active/done: ihtiyaç çıkmadı), aşamayı kartlarıyla yeniden
adlandırma, aşama başına model / izin modu, akış diyagramı, şablonlara varsayılan agent eşlemesi (agent'lar Init'te seçmelidir).
