---
title: Dipnotta liste ile alıntı arasındaki boş paragraf silinince listeyi sıkı tut
status: done
created: 2026-12-31
qa: passed
---

[[JOB-193]] QA'sında bulundu (o işin kapsamı dışında; `main`'de de böyle).

## Sorun

**Adımlar:**
1. İçeriği `T[^1]`, boş satır, `[^1]: n`, boş satır, 4 boşluk girintili `- a`, boş satır, 4 boşluk girintili `> q` olan bir `.md` dosyasını Editör modunda aç.
2. Listeden sonra, dipnotun içinde boş bir paragraf bırak ve Kaydet.

**Olan:** dosyada liste ile alıntı arasında üç boş satır kalır; geri okununca listenin maddesi `spread: true` (gevşek liste) olur.

**Olmalı:** liste sıkı kalır; dosya geri okununca aynı belge çıkar.

Kök neden [[JOB-193]] QA'sındaki alıntı hatasıyla aynı görünüyor; birlikte çözülebilir.

## Doğrulama

`test/visual-editor.test.ts`'teki `without` yardımcısıyla `T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE\n\n    > q` girdisinin çıktısı geri okununca `meaning`, boş paragrafsız halinkiyle aynı.

- panel: todo → doing · kanban · 2026-12-31 22:52

## Sonuç

`of/JOB-196` branch'inde düzeltildi: `web/src/files/visual/blank-line.ts` içindeki `joinBlankLine` (`markdown-syntax.ts`'te kayıtlı), alıntı ve dipnotta silinen boş paragrafın önüne satır sonu koymuyor. Üst düzey değişmedi.

- [[JOB-193]] QA'sındaki alıntı sorunu (gevşek liste) da çözüldü; `it.fails` testi `it.each` oldu (alıntı, iç içe alıntı, numaralı liste, dipnot).
- Eski bir testin beklenen değeri yanlıştı: `> - a` + alıntı sonunda boş paragraf için gevşek liste bekliyordu. Artık sıkı liste bekliyor.
- `test/visual-editor.test.ts` 977/977, `typecheck` temiz. Tam koşu (son test düzeltmesinden önce): 1594 geçti, 3 kaldı — biri bu test düzeltmesiyle geçti; diğer ikisi (`card-work` CLI, `cards-api` dosya izleme, sandbox) bu değişiklikle ilgisiz.
- Gerçek panelde (tarayıcı) ve `vite build` ile denenmedi.

## JOB-199'dan not

`of/JOB-199` dipnotta liste ile alıntı arasındaki üç boş satırı bire indiriyor (testi var). `spread: true` ise kalıyor ama boş paragraftan gelmiyor: hiç boş paragraf olmayan `[^1]: n`, `    - a`, boş satır, `    > q` kaynağında da parser maddeyi `spread: true` okuyor. Yani bu kartın Doğrulama maddesi sağlanıyor; kalan davranış parser'dan, kapsam büyütülmedi.

## QA

QA: geçti

- Kartın adımları ve Doğrulama maddesi sağlanıyor: dipnotta liste ile alıntı arasındaki boş paragraf silinince fazladan boş satır kalmıyor, geri okununca boş paragrafsız haliyle aynı belge. Alıntı, iç içe alıntı ve numaralı liste de testte.
- Geçici tarama (sonra silindi): 6528 girdi (blok çiftleri × üst düzey, alıntı, iç içe alıntı, dipnot, liste maddesi ve karışımları × 1–3 boş paragraf), yeni kuralla ve kuralsız karşılaştırıldı. 624 durum düzeliyor, yeni bozulan yok.
- Kalan farklar iki durumda da aynı: çoğu bilerek `<br />` kalan yerler (iki liste arası, liste maddesinin içi, girintili comment); 6'sı taramanın girdi üretiminden (boş paragraf aslında listenin dışında kalıyor), hata değil.
- `test/visual-editor.test.ts` 977/977, `typecheck` temiz. Tam koşu: 1595 geçti, 2 kaldı (`card-work` CLI, `cards-api` dosya izleme; sandbox, bu değişiklikle ilgisiz).
- Gerçek panel (tarayıcı) ve `vite build` denenmedi. Değişiklik hâlâ commit edilmemiş.
- Düzeltme: dipnot girdisinde madde yine `spread: true` okunuyor; boş paragraf hiç olmasa da öyle (parser'da doğrulandı, JOB-199 notu doğru). "Liste sıkı kalır" beklentisi dipnotta bu yüzden harfiyen sağlanmıyor; bu değişiklikten kaynaklanmıyor. Alıntıda liste gerçekten sıkı.
- Bu parser davranışı için [[JOB-201]] açıldı.
- Merge uyarısı: [[JOB-199]] aynı sorunu aynı dosyada (`blank-line.ts`) ayrıca düzeltiyor. İkisinden biri merge edilince diğeri çakışır; iki düzeltme birlikte tutulmamalı.

- panel: review → doing · work.send_back · 2026-12-31 23:06

### `main` ile merge

[[JOB-199]] aynı sorunu `main`'de çözmüş (dipnot dahil). Çakışmada onun `joinBlankLine`'ı alındı: daha kapsamlı (art arda boş paragraf, alıntı sonu). Yukarıda anlatılan uygulama artık yok; bu branch'in `main`'den tek farkı, dipnot girdisinin geri okuma testi. Merge sonrası `typecheck` temiz, tam koşu: 1602 geçti, aynı 2 test (`card-work`, `cards-api`) kaldı.

- panel: qa: passed → — · QA started · 2026-12-31 23:07

## QA (merge sonrası)

QA: geçti

- `main`'den tek fark: `test/visual-editor.test.ts`'e eklenen dipnot geri okuma girdisi (kartın Doğrulama maddesi). Commit'li, worktree temiz.
- `test/visual-editor.test.ts` 984/984, `typecheck` temiz. Tam koşu: 1602 geçti, 2 kaldı (`card-work`, `cards-api` dosya izleme; ikincisinde `EMFILE` hatası). Bu fark ile ilgisiz.
- Mutation kontrolü: `joinBlankLine` dipnot ve alıntıda devre dışı bırakılınca 11 test kalıyor. Dipnotu koruyan, birebir çıktıyı bekleyen `leave one blank line after a list of a footnote`. Yeni eklenen girdi düzeltme olmadan da geçiyor (parser maddeyi iki halde de aynı okuyor); yalnız geri okuma güvencesi. Yeni test gerekmedi.
- Dipnotta maddenin `spread: true` okunması [[JOB-201]]'de, gevşek listenin sıkıya dönmesi [[JOB-202]]'de; ikisi de bu işin dışında.
- Gerçek panel (tarayıcı) ve `vite build` denenmedi.

- panel: review → done · work.merge · 2026-12-31 23:09
