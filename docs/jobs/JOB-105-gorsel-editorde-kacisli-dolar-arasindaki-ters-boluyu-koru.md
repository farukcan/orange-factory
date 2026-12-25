---
title: Görsel editörde kaçışlı dolar arasındaki ters bölüyü koru
status: done
created: 2026-12-24
plan: PLAN-016
story: STORY-008
---

[[JOB-082]] testinde bulundu; onun getirdiği bir gerileme, önceki kodda yok. [[SPEC-005]] anlam kaybını kabul etmiyor.

**Tekrar:** gövdesi `yolu \$HOME\\.config:\$PATH yap` olan dosyayı görsel editörde aç, paragrafın sonuna bir harf ekle, markdown'ı al.

- **Olan:** `yolu $HOME\.config:$PATH yap…`. Markdown `\.`'yı kaçış sayar, okuyan `$HOME.config:$PATH` görür: ters bölü kayboldu.
- **Olması gereken:** `$HOME\\.config:$PATH`; ters bölü görünür kalır.

Aynı kayıp: `\$\\{x\\}\$`, `awk '\$1 ~ /\\.md\$/'`, `grep "\$x\\|\$y"`. Dolarlar kaynakta `\$` diye kaçışlıysa olur; düz `$` ile ya da satır içi kodda olmaz.

**Neden:** editördeki metinde kaçışlı `\$` ile gerçek `$` aynı görünür. `writeFormulas` (`web/src/files/visual/math-escapes.ts`) arasını formül sanıp ters bölüyü ham yazıyor.

Nadir; öncelik düşük. Düzeltmek pahalıysa [[SPEC-005]]'e bilinen sınır olarak yazılır.

**Doğrulama:** `test/visual-editor.test.ts`'e yukarıdaki dört örnek: çıktı markdown olarak okununca metin aynı, sonunda yalnız eklenen harf var.

- panel: todo → doing · work.start · 2026-12-25 01:06

## Sonuç

- Kaynakta `\$` olan dolar artık `\$` olarak geri yazılır, formül sınırı sayılmaz ([[AD-018]]). Dört örnek ve kenar durumlar (kalın, link, görev, tablo, çok satır, gerçek formülle aynı paragraf) metni korur.
- Test: `test/visual-editor.test.ts`, çıktıyı editörden bağımsız bir markdown parser'ıyla okur. Düzeltmesiz kodda kırmızı, düzeltmeyle 490/490 yeşil. Typecheck ve web build temiz.
- Bütün testlerde iki kırmızı var, bu değişiklik olmadan da aynı: `cards-api.test.ts` (`EMFILE`, dosya izleme) ve `card-work.test.ts` (worktree'de CLI).
- **Denenmedi:** gerçek tarayıcı.
- **Kapsam dışı:** editörde elle yazılan `$HOME\.config:$PATH` hâlâ formül sanılır ve `\.`'nın ters bölüsü kaybolur; [[SPEC-005]]'e bilinen sınır olarak yazıldı.

QA: kaldı

Karttaki dört örnek ve doğrulama maddesi geçiyor; ama düzeltme yeni bir gerileme getiriyor.

**Sorun: `\$` içeren metin elle yazılan backtick'lerle koda çevrilince kod bozuluyor**

- **Tekrar:** gövdesi ``run \`echo \$HOME now`` olan dosyayı görsel editörde aç, paragrafın sonuna `` ` `` yaz (ya da `\$`'lı bir metnin önüne ve sonuna backtick yaz), markdown'ı al.
- **Olan:** ``run `echo ``$``HOME now` ``. Okuyunca kodun içinde fazladan backtick'ler görünür: metin değişti.
- **Olması gereken:** ``run `echo $HOME now` ``; bu değişiklikten önceki kod böyle yazıyor.
- **Neden:** backtick input rule'u (`markRule`) kod mark'ını eklerken öbür mark'ları silmiyor. `escapedDollar` kodun içinde kalıyor ve kodu parçalara bölüyor. Araç çubuğu ve Mod-e etkilenmez, onlar mark'ları önce siliyor.
- **Öneri (geçici kopyada denendi, 492/492 yeşil):** `inlineCodeSchema.extendSchema` ile `excludes: "inlineCode escapedDollar"`.
- **Test:** `test/visual-editor.test.ts`, "stay whole in code typed around them" (2 örnek). Şu an kırmızı, eski kodda yeşil; düzeltilince yeşil olmalı.

**Denenenler:** eski ve yeni kodda aynı rastgele girdiler: sona harf ekleme (3970 belge) ve ortaya yazma, silme, kalın, link, bölme, çoğaltma, kod (4607 düzenleme). Kod dışındaki düzenlemelerde metin hiç bozulmadı. Typecheck temiz. Bütün testlerde bu ikisi dışında yalnız "Sonuç"ta yazan iki kırmızı var.

**Engel değil:** `{www.a.com|\$5` gibi, önünde noktalama olan `www.` adresinde kaçışlı dolar varsa blok düzenlenince link `\$`'dan önce biter; görünen metin aynı.

**Denenmedi:** gerçek tarayıcı; input rule editörün kendi eklentisiyle, sahte view üzerinden çalıştırıldı.

- panel: review → doing · work.send_back · 2026-12-25 01:15

## QA sonrası düzeltme

- Kod mark'ı artık `escapedDollar`'ı dışlıyor (`codeWithoutEscapes`, `escaped-dollar.ts`): elle yazılan backtick'lerle koda çevrilen metin tek parça kalır.
- QA'nın iki örneği yeşil, `test/visual-editor.test.ts` 492/492. Typecheck ve web build temiz. Bütün testlerde yalnız "Sonuç"taki iki kırmızı kaldı.
- `www.` adresi notu ("Engel değil") olduğu gibi bırakıldı. Gerçek tarayıcıda denenmedi.

QA: geçti

İkinci tur: geri gönderilen sorun ve düzeltmesi denetlendi.

- Dört örnek ve elle yazılan backtick'in iki örneği doğru yazılıyor; `test/visual-editor.test.ts` 492/492. Düzeltme (`codeWithoutEscapes`) çıkarılınca backtick testleri kırmızı oluyor, yani test sorunu yakalıyor.
- Eski ve yeni kod, aynı 6000 rastgele belgede karşılaştırıldı: `\$`'lı metnin sonuna ya da ortasına `` ` ``, `*`, `_`, `~` yazıldı (kalın, italik, link ve kodun yanında ya da içinde). Yeni kodda gerileme 0, eski koddan iyi 6.
- Şemada öbür mark'ların sırası değişmedi. Typecheck temiz. Bütün testlerde yalnız "Sonuç"taki iki kırmızı var.
- **Denenmedi:** gerçek tarayıcı (yapıştırma dahil); input rule'lar sahte view üzerinden çalıştırıldı.

- panel: review → done · work.merge · 2026-12-25 01:30
