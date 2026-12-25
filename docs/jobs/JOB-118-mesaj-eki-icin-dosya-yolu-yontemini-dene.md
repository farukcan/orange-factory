---
title: Mesaj eki için dosya yolu yöntemini dene
status: done
created: 2026-12-24
plan: PLAN-019
story: STORY-015
---

[[MD-033]]'ün dayandığı varsayım denenmemişti. Ürün kodu yazmadan, gerçek oturumlarla dene ve sonucu bu karta yaz.

## Sorular

1. Mesajda yolu geçen bir PNG'yi agent kendiliğinden açıp içeriğini görüyor mu?
2. `.orange-factory/cache/attachments/` okunurken izin soruluyor mu? Ana klasör oturumu, worktree oturumu ve terminal oturumu için; `auto` ve `manual` izin modlarında.
3. Worktree'de soruluyorsa yalnız bu klasöre okuma izni nasıl verilir? Yazma izni verilmesin.
4. Bozuk ya da çok büyük görsel oturumu kilitliyor mu? 10 MB sınırı yeterli mi?

## Sonuç (2026-12-25)

**Yöntem çalışıyor, [[MD-033]] değişmiyor.** Tek ek iş: worktree oturumuna okuma izni ([[AD-023]]), [[JOB-119]]'a yazıldı.
Açık kalan: gerçek terminal arayüzü denenemedi, aşağıda.

Ortam: Claude Code 2.1.358, `sonnet` (claude-sonnet-5-6), geçici bir git deposu ve onun worktree'si. Oturumlar panelin argümanları, `worktreeSettings` çıktısı ve gerçek izin köprüsüyle açıldı; köprünün arkasında istekleri yazıp reddeden sahte bir panel vardı.

**1. Agent görseli kendiliğinden açıyor mu? Evet.** Mesajın sonunda yalnız `Attached files:` ve `- <mutlak yol>` vardı. Agent `Read` ile açtı ve yalnız görselin içinde yazan "ZEBRA 7341"i söyledi. Boşluklu ve Türkçe karakterli ad da çalıştı.

**2. İzin soruluyor mu?** Yalnız worktree + `manual`'da.

| Oturum | `auto` | `manual` |
|---|---|---|
| Ana klasör | sormadı | sormadı |
| Worktree | sormadı | **sordu** |
| Terminal kuyruğu (ana klasör, headless, kurulu hook'larla) | sormadı | sormadı |

Son satır terminalin kendisi değil: mesaj kuyruğa yazıldı, `hooks install`'ın kurduğu hook'la `Stop` ve `PostToolUse`'ta teslim edildi, ama oturum `-p` ile açıldı.

**3. Yalnız okuma izni nasıl verilir?** `--settings` içinde `permissions.allow: ["Read(//<mutlak yol>/.orange-factory/cache/attachments/**)"]`. Yolda yalnız `[ ]` `\` ile kaçırılır; mantıksal yol ve `realpath` farklıysa ikisi de yazılır ([[AD-023]]). Ters eğik çizgili yol desteklenmiyor (ham ve kaçırılmış kural tutmadı).

- Worktree + `manual`'da ek sorulmadan açıldı. `notes.txt` (ana klasör) ve `attachments/../../../notes.txt` için yine soruldu.
- `Write`, edit-guard hook'unca reddedildi.
- Bash yazması doğrudan denenemedi: iç içe sandbox açılmıyor. Dolaylı kanıt: oturumun bildirdiği sandbox yazma listesinde klasör bu kuralla yok, `--add-dir` ile var. Bu yüzden `--add-dir` kullanılmamalı.

**4. Bozuk ya da büyük dosya oturumu kilitliyor mu? Hayır.** Her birinden sonra aynı oturuma ikinci mesaj gönderildi, hepsi cevap verdi.

| Dosya | `Read` sonucu |
|---|---|
| Rastgele bayt, düz metin, 0 bayt, yarım, ortası bozuk PNG | anlaşılır hata, agent kullanıcıya söyledi |
| 8,7 MB (1850×1850) ve 33 MB (3600×3600) PNG | küçültülüp açıldı |
| 3,5 MB ama 20000×20000 piksel PNG | hata: küçültülemedi |
| 1×1 ve 9000×3 PNG, WebP, `.jpg` adlı PNG | açıldı |
| HEIC, BMP | hata: `Read` bu biçimleri açmıyor |
| 9,4 MB metin | bütün okunmadı (256 KB sınırı), agent parça okudu |
| Tek mesajda 5 görsel | hepsi açıldı |

10 MB sınırı oturumun kilitlenmemesi için yeterli: 33 MB bile bozmadı. Sınır altındaki her görselin okunacağını garanti etmez (piksel sınırı, HEIC, BMP); sonuç yalnız bir hata mesajı.

### Komutlar

`A` = `<ana klasör>/.orange-factory/cache/attachments`. Kod yazan görsel: `magick -size 600x300 xc:white -fill navy -pointsize 60 -gravity center -annotate 0 "ZEBRA 7341" $A/a1.png`

```sh
# Köprüsüz kısa hâli: sorulan izin, çıktıda permission_denials olarak görünür. Ana klasörde ya da worktree'de çalıştır.
claude -p "What is this? Answer in one line.

Attached files:
- $A/a1.png" --model sonnet --permission-mode manual --output-format json   # ya da auto

# Soru 3: aynı komuta eklenir
--settings "{\"permissions\":{\"allow\":[\"Read(/$A/**)\"]}}"
```

Soru 4: aynı oturuma iki mesaj. `F`, `$A` altındaki bozuk ya da büyük dosya:

```sh
F=$A/b-trunc.png; head -c 6000 $A/a1.png > $F
printf '{"type":"user","message":{"role":"user","content":"%s"}}\n' "What is in $F ?" "What is 2+2?" |
  claude -p --input-format stream-json --output-format stream-json --verbose --model sonnet --permission-mode auto
```

İki mesaj birden gönderildiği için ikincisi aynı turn'e katılabilir: tek `result` döner, `4` onun içindedir. Cevabın gelmesi oturumun kilitlenmediğini gösterir.

### İnsana kalan: terminal arayüzü

Bu oturumun sandbox'ı pty açtırmıyor (`out of pty devices`). Bir kez elle denenmeli:

1. Ana klasörde `claude --permission-mode manual` aç, "Say hi" yaz.
2. Panelden o oturuma `Bu ne? <A>/a1.png` mesajını gönder.
3. Beklenen: izin sormadan açar ve görselde yazanı söyler. Sorarsa [[MD-033]] ve [[JOB-119]] güncellenir.

## Bitti tanımı

- [x] Dört sorunun cevabı, kullanılan komutlarla birlikte burada. (Gerçek terminal arayüzü denemesinden [[HD-020]] ile vazgeçildi)
- [x] Yöntem çalışmıyorsa [[MD-033]] ve [[JOB-119]] güncellenmiş. (Çalışıyor; JOB-119'a okuma izni eklendi)

- panel: todo → doing · work.start · 2026-12-25 14:31

## QA (2026-12-25)

Branch'te commit ve değişiklik yok; denetlenen, bu karttaki sonuç. Claude Code 2.1.358, `sonnet`, `$TMPDIR` altında geçici depo ve worktree, `-p --permission-mode manual`.

**Yeniden üretildi, tutuyor:** ana klasörde izin sorulmuyor; worktree'de kuralsız soruluyor; `Read` kuralıyla sorulmuyor; aynı kuralla ana klasördeki `notes.txt` yine soruluyor. Boşluk, Türkçe karakter ve parantez içeren yol çalışıyor.

**Ek deneme, sorun yok:** sağlam, yarım, bozuk, rastgele bayt ve 0 bayt PDF aynı stream-json oturumunu kilitlemedi; beşinde de ikinci mesaj cevaplandı.

**Denenmedi:** `auto` modu, terminal kuyruğu, görsel dosyaları (4. soru), Bash yazma listesi; karttaki sonuçlar esas alındı.

### Sorunlar

**1. 3. sorunun cevabı ve [[AD-023]]'teki kural, proje yolunda `[ ]` varsa çalışmıyor.** [[JOB-119]] aynen uygularsa o projelerde worktree + `manual` oturumu her ekte izin sorar (STORY-015: "Agent eki okur … worktree oturumunda").

- Adımlar: `proje [v2]` adlı klasörde git deposu ve worktree aç; `.orange-factory/cache/attachments/` altına PNG koy; worktree'de `claude -p "<dosyanın yolu>" --permission-mode manual --output-format json --settings '{"permissions":{"allow":["Read(//…/proje [v2]/.orange-factory/cache/attachments/**)"]}}'`.
- Olan: `permission_denials` = 1, dosya okunmuyor.
- Olması gereken: sormadan okunur.
- Çözüm (denendi, çalıştı): kurala girmeden önce yoldaki `* ? [ ] ( )` karakterlerini `\` ile kaçır. AD-023 ve JOB-119'a yazılmalı; JOB-119'da `worktreeSettings` testi `[ ]` içeren yolu da kapsamalı.

**2. "Bitti tanımı"nın ilk maddesi karşılanmadı:** gerçek terminal arayüzü denenmedi (kart da böyle diyor). "İnsana kalan" adımları elle yapılmalı.

**Not (JOB-119 için, bu işi düşürmüyor):** `Read` HEIC ve BMP açmıyor; JOB-119 ve [[STORY-015]] bu dosyalarda ne olacağını söylemiyor. "Agent eki okur" ölçütü bu biçimlerde sağlanamaz.

QA: kaldı

- panel: review → doing · work.send_back · 2026-12-25 19:41

## QA (2026-12-25, ikinci tur)

Yukarıdaki turun sınamadıkları: symlink, glob karakterleri, "Komutlar" bloğu, sonuç iddiaları. Ürün kodu farkı yok.

**Tutuyor**
- "Komutlar" bloğu `bash` altında aynen çalışıyor (`magick` satırı dahil): ana klasörde sorulmadı, worktree'de soruldu, `--settings` satırı eklenince sorulmadı.
- Proje yolunda boşluk, Türkçe karakter, `( )`, `{a,b}`, `*`, `?`, `'`, `$`, `#`, `!`: ham kural tutuyor (`haiku`, metin dosyası).
- 20000×20000 ve yarım PNG `manual` modda oturumu kilitlemedi; ikinci mesaj cevaplandı. Büyük görselde agent `sips` ile küçültmeyi denedi, o da izin istedi.

**1. sorundaki çözüm düzeltilmeli:** yalnız `[ ]` kaçırılmalı. `* ? [ ] ( )` hepsi kaçırılırsa `st * ?` adlı klasörde kural tutmuyor (`permission_denials` = 1); yalnız `[ ]` kaçırılınca denenen dört yol da (`[v2]`, `( )`, `* ?`, boşluk) tutuyor. Ters eğik çizgi (`back\sl`) içeren yolda ham kural tutmuyor; kaçırılmışı denenmedi.

**3. `cache` klasörü symlink ise kural tutmuyor** ([[JOB-119]] için).
- Adımlar: `.orange-factory/cache`'i depo dışındaki bir klasöre symlink yap; worktree'de mantıksal yolla `Read(//…/.orange-factory/cache/attachments/**)` ver; dosyayı `manual` modda okut.
- Olan: izin soruluyor. Olması gereken: sormadan okunur.
- Çözüm (denendi, çalıştı): kurala hem mantıksal yol hem `realpath` yazılır (ikisi aynıysa tek kural). Tek başına biri yetmiyor.
- Proje klasörünün symlink olması panelde sorun çıkarmamalı: `ROOT = process.cwd()` gerçek yolu verir (koddan çıkarım, panelle denenmedi).

**Sonuç bölümü:** dört soru cevaplı. 3. cevap eksik (sorun 1 ve 3). "10 MB yeterli" yalnız "oturum kilitlenmiyor" anlamında destekli; piksel sınırını aşan dosya sınır altında da okunamıyor (kart bunu söylüyor). Terminal kuyruğu satırı yalnız headless (kart söylüyor), hangi klasörde açıldığını söylemiyor. 4. sorunun stream-json komutu kartta yok. Bash yazma iddiası dolaylı kanıt; bu turda da denenmedi (iç içe sandbox açılmıyor).

**Denenmedi:** gerçek terminal arayüzü (pty yok), `auto` modu, terminal kuyruğu, izin köprüsü.

QA: kaldı

## QA sonrası düzeltme (2026-12-25)

- Sorun 1 ve 3 (`[ ]`, symlink `cache`): 3. cevap, [[AD-023]] ve [[JOB-119]] güncellendi. Birleşik kural `st * ? [v2] (a)` adlı projede symlink `cache` ile denendi (`haiku`, `manual`): ek sorulmadan okundu, ana klasördeki `notes.txt` soruldu.
- Terminal satırı, "10 MB" cümlesi ve 4. sorunun komutu netleştirildi.
- Sorun 2 açık: gerçek terminal arayüzü insana kalıyor.

## QA (2026-12-25, üçüncü tur)

Sınanan: "QA sonrası düzeltme". Branch'te commit ve değişiklik yok. Claude Code 2.1.358, `haiku`, `-p --permission-mode manual`, `$TMPDIR` altında metin dosyası; çalışma klasörü dosyanın dışında ayrı bir klasör (git worktree değil).

**Önceki sorunlar**
- Sorun 1 (`[ ]`) ve 3 (symlink `cache`): **giderildi.** Yalnız `[ ]` kaçırılıp mantıksal yol ve `realpath` yazılınca `st * ? [v2] (a)` + symlink `cache` sorulmadan okundu; kuralsız kontrol soruldu. `a(b`, `a)b`, `a[b`, `a]b`, `a,b` de tuttu.
- Ters eğik çizgi: ham kural da `\\` ile kaçırılmışı da tutmuyor (`permission_denials` = 1). [[AD-023]] "denenmedi" diyor; artık denendi.
- Sorun 2 (gerçek terminal arayüzü): **açık.** pty yine açılmıyor.

**Yeni sorun ([[JOB-119]] metni)**
- Adımlar: JOB-119'un 1. ve 6. maddelerini birlikte uygula; hiç ek yüklenmemiş projede worktree oturumu aç.
- Olan (koddan çıkarım): 1. madde "klasörü `ensureCacheDir` zaten kuruyor" diyor, oysa `server/config.ts`'teki `ensureCacheDir` yalnız `.orange-factory/cache/`'i kurar, `attachments/`'ı kurmaz. 6. maddenin istediği `realpath` olmayan klasörde `ENOENT` verir, oturum açılmaz.
- Olması gereken: JOB-119 1. maddesi `attachments/`'ın ayrıca, oturum argümanları hazırlanmadan önce kurulacağını söyler ([[AD-023]] bunu şart koşuyor); test, klasör yokken de oturum argümanlarının üretildiğini kapsar.

**Sonuç:** 1–4. soruların cevabı kartta, `MD-033` / `JOB-119` güncellemesi yapılmış. "Bitti tanımı"nın ilk maddesi terminal arayüzü yüzünden karşılanmadı; "İnsana kalan" üç adım elle yapılıp sonuç tutarsa ve JOB-119 1. maddesi düzelirse geçer.

QA: kaldı

- panel: review → doing · work.send_back · 2026-12-25 20:36

## Takılma nedeni (2026-12-25)

Üçüncü turdaki [[JOB-119]] ve [[AD-023]] eksikleri giderildi. Kalan tek şey gerçek terminal arayüzü denemesi: agent sandbox'ı pty açamıyor. İnsan "İnsana kalan" adımlarını yapıp sonucu söyleyince, ya da bu denemeden vazgeçince kart ilerler. O zamana kadar geri gönderme bir şeyi değiştirmez.

Karar bekleniyor: [[HD-020]].

## İnsan kararı (2026-12-25)

[[HD-020]]: gerçek terminal denemesinden vazgeçildi. "İnsana kalan: terminal arayüzü" adımları ve QA'nın buna dayanan sorunu artık bu işin şartı değil; terminal için headless kuyruk sonucu yeterli sayılıyor. Terminal arayüzünde izin sorulup sorulmadığı doğrulanmadı.

## QA (2026-12-25, dördüncü tur)

Sınanan: üçüncü turdan sonraki düzeltme ve [[HD-020]]. `of/JOB-118`'de commit ve değişiklik yok. `claude` denemeleri yinelenmedi; önceki turların sonuçları esas alındı.

- Üçüncü turun [[JOB-119]] sorunu giderildi: 1. madde `attachments/`'ın ayrıca kurulacağını söylüyor. `of/JOB-119` kodu da (commit'lenmemiş) `realpath`'ten önce klasörü kuruyor, yalnız `[ ]` kaçırıyor, iki yolu da yazıyor; `test/edit-guard.test.ts` bunu kapsıyor (kod okundu, bu turda koşulmadı).
- [[AD-023]] ters eğik çizgi sınırını denendiği gibi yazıyor.
- "Bitti tanımı" karşılandı: dört soru cevaplı; terminal arayüzü denemesi [[HD-020]] ile şart olmaktan çıktı.

Kalan risk: terminal arayüzünde ek okunurken izin sorulup sorulmadığı doğrulanmadı ([[HD-020]]). Gövdedeki "Açık kalan" ve "İnsana kalan" bölümleri bu kararla geçersiz.

QA: geçti

- panel: review → done · work.merge · 2026-12-25 21:18
