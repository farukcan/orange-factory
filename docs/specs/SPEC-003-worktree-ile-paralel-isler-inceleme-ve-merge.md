---
title: Worktree ile paralel işler, inceleme ve merge
status: approved
created: 2026-12-16
---

> **Onaylandı (insan, 2026-12-17).** [[HD-003]] kararının tasarımı; [[MTG-003]] ve [[MTG-004]] toplantılarının kararlarıyla güncel. Uygulama aşama aşama: A1 ([[PLAN-011]]), A2 ([[PLAN-012]], insan onayı 2026-12-19) ve A3 ([[PLAN-013]], insan onayı 2026-12-19) yapıldı; sonuçlar "A1 denemesi", "A2 denemesi" ve "A3 denemesi"nde.

## Amaç

Birden çok iş birbirini beklemeden aynı anda yapılsın, her biri ayrı incelensin, sonra merge edilsin ya da atılsın.
Örnek alınan akış Vibe Kanban'ınki: iş → ayrı çalışma kopyası → diff incelemesi → merge. Bu bir kopya değil; kart, karar ve oturum sistemimizin üstüne kurulur.

## Temel fikir: iş alanı

Bir **iş alanı** = bir kart (herhangi bir sınıf: STORY, SPEC, FEAT, JOB, …) + bir git branch'i + bir worktree klasörü + o klasörde çalışan bir veya daha çok oturum. Başlatırken yer seçilir: worktree (varsayılan) ya da ana klasör; ana klasörde iş alanı oluşmaz ([[MD-018]]).

**Akış projeye aittir.** Panel kodunda statü adı geçmez; kartın hangi statüye geçeceğini sınıfın `index.yaml`'ındaki opsiyonel `work:` haritası belirler (aşağıda "Kart statüsü"). Her aşamada farklı agent çalışabilir; akışın kendisi ayrı iştir ([[FEAT-010]]).

Panel bunun için ayrı kayıt tutmaz, hepsi var olandan türetilir:

| Bilgi | Nereden okunur |
|---|---|
| Hangi iş alanları var | `git worktree list` |
| Hangi karta ait | branch adı: `of/JOB-040` |
| Nereye merge edilecek | git config `branch.of/JOB-040.ofbase` (branch silinince git bunu da siler) |
| Hangi oturumlar | Claude Code'un o klasör için tuttuğu transcript'ler |

Özellik kaldırılırsa geriye yalnız normal git branch'leri kalır. Kart şemasına `session` alanı eklenmez, [[MD-005]] geçerli kalır.

```mermaid
flowchart LR
  card["Kart"] -- "Başlat (agent seç)" --> work["İş alanı<br/>branch + worktree + oturum"]
  work -- "oturum turunu bitirir<br/>(rozet)" --> review["İnceleme<br/>diff + kriterler"]
  review -- "Geri gönder: mesaj<br/>(oturum ya da yeni agent)" --> work
  review -- "Merge" --> done["Ana branch'te tek commit"]
  review -- "Discard" --> trash["Worktree silinir<br/>içerik gizli ref'te kalır"]
```

Kart statüsü oklarda `work:` haritası varsa değişir; diyagram statü göstermez.

## Oturumlarla bağ

- **Bir iş alanında birden çok oturum olabilir.** Aynı dosyaları görürler, sohbetleri ayrıdır. Aynı anda yalnız biri çalışır; ikincisi başlatılmak istenirse panel reddeder.
- **Liste:** Oturumlar sayfası, arama, harcama ve subagent'lar `git worktree list`'teki bütün worktree'lerin oturumlarını kapsar (`claude --worktree` ile açılanlar dahil). Satırda kart id'si görünür. Panel yalnız `of/` branch'lerine yazar, diğerlerini salt okunur listeler.
- **Oturumun klasörü** tek fonksiyondan gelir (`sessionCwd(id)`). Spawn, transcript, mesaj teslimi, kontrol probu ve hesap değiştirme bunu kullanır; bugün hepsi proje köküne sabit (`server/sessions/manager.ts`, `transcript.ts`, `deliver.ts`, `subagent-copy.ts`, `control-probe.ts`). Oturum kendi klasöründe devam eder.
- **Git işlemleri** klasör başına çalışır: `server/git/repo.ts` bugün cwd'yi proje köküne sabitliyor ve tek yazma kuyruğu tutuyor; kuyruk anahtarı klasör olur.
- **Hook'lar:** panel, başlattığı ya da devam ettirdiği worktree oturumuna hook'larını (inbox, wait, Edit guard, sandbox) `--settings` ile verir; komutlar mutlak ana klasör yolunu ve `CLAUDE_PROJECT_DIR=<ana klasör>` kullanır. Bugünkü hook'lar `$CLAUDE_PROJECT_DIR`'den okuyor (`server/hooks/settings.ts`, `panel-inbox.mts`, `panel-wait.mts`); worktree'de bu değer worktree olur ve mesaj ulaşmaz. Worktree'ye settings ya da hook dosyası yazılmaz, çünkü discard onu commit'ler. ([[MD-011]])
- **Farklı agent'lar:** iş alanında sırayla farklı agent'lar çalışabilir. Başlatma agent seçer (`--agent`; varsayılan kartın son oturumundaki agent). Kartın oturumları başlama sırasıyla listelenir ([[MD-005]]) ve her satırda agent adı görünür; ad transcript'teki son `agent-setting` kaydından okunur (belgesiz format, `shortcut:`; kayıt yoksa boş; subagent için `.meta.json` `agentType`). Aynı anda yalnız biri çalışır.
- **Geri gönder:** inceleme notu tek mesaj olarak gider; hedef seçilir: iş alanının oturumlarından biri (varsayılan son oturum; akışta aşamanın agent'ı varsa [[SPEC-004]]) ya da aynı worktree'de agent seçilerek yeni oturum. Hedef oturum kapandıysa panel onu devam ettirir. Boştaki diğer oturum kapatılır; arka planda işi sürüyorsa kapatılmaz, 409.
- **Kararlar:** HD kartındaki `session` bir worktree oturumuysa karar mesajı yukarıdaki hook'larla ona ulaşır.
- **Panel kapanınca** panel oturumları bugünkü gibi durur. Worktree ve branch kalır, kaldığı yerden devam edilir.
- **Merge ya da discard'dan sonra** transcript'ler silinmez, oturum salt okunur listelenir.
- **Terminal:** insanın worktree klasöründe kendi açtığı `claude` oturumu listede **salt okunur** görünür ("terminal oturumu"). Panelden mesaj gerekirse oturum panelden devam ettirilir, hook'lar o zaman gelir. Panel bu oturumun çalıştığını bilemez; "aynı anda yalnız biri" kuralı onu kapsamaz.

## Kartlar

Kartlar branch'e girerse üç şey bozulur: agent'ın açtığı insan kararı panelde görünmez, kanban eski durumu gösterir, iki branch aynı kart id'sini alır.

- Bu yüzden kartlar ortak kalır. Worktree'deki agent ana klasördeki kartları okur ve yazar (`--add-dir <ana klasör>/docs`); branch'te yalnız kod ve diğer dosyalar değişir.
- Worktree'de kartların git'teki bayat kopyası da vardır; oraya yazma Edit guard ile reddedilir (bkz. Ana klasörü koruma).
- `card new` ve `validate` worktree içinde çalıştırıldığını anlar (git common dir'den), ana klasörü kullanır ve tam yol basar. Aynı anda iki kart açılmasına karşı sınıf başına kilit gerekir (`server/cards/write.ts` bugün kilitsiz).
- Branch'te yine de kart değiştiyse inceleme ekranı bunu en üstte gösterir.

## İnceleme

- Kart sayfasında açılır: solda kartın kriterleri, sağda branch'in base'e göre tam diff'i. Commit'lenmemiş dosyalar dahil. Bash ile yapılan değişiklikler de görünür.
- Tek bir not kutusu vardır; "Geri gönder" notu oturuma mesaj olarak yollar. Diff satırına not yazılmaz ([[MD-014]]).

### Diff ([[MD-017]])

- Kaynak: worktree'nin snapshot tree'si. Geçici `GIT_INDEX_FILE` + `git add -A` + `git write-tree`, sonra `git diff --cached -M --numstat -z <merge-base>`. Gerçek index'e dokunmaz, untracked dahil, ignore'lu hariç; incelenen ile merge'de commit'lenecek tree aynıdır. Önce `--numstat` listesi gelir, patch dosya başına istenince.
- Eşikler (ayar yok): dosya başına >1000 satır ya da >500 KB kapalı + "yine de aç" (sunucunun 512 KB `DIFF_LIMIT`'i sert kalır; kesilince "tamamı için `git diff`" komutu kopyalanır); toplam >300 dosya ya da >20 000 satır → yalnız liste + sayılar, gövde tıklayınca; liste 1000 dosyada sayfalanır.
- Binary, `-diff` işaretli (lock/generated, projenin `.gitattributes`'ı) ve silinen dosya yalnız satır ("binary · 120 KB → 130 KB", "silindi, N satır"); rename `eski → yeni`; yalnız satır sonu değişikliği etiketlenir. Üstte özet ("12 dosya · +340 −90"); kapalı satır nedenini yazar.
- İnceleme ve merge hiçbir eşikte engellenmez; dosya listesi her durumda tam görünür.

### Tur sonu ([[MD-016]])

- "Tur bitti" iş bitti değil, "agent seni bekliyor" demektir. Rozet türetilir, hiçbir yere yazılmaz: oturum `panel_idle` (stdout `result`) **ve** çalışan subagent yok (`quiet` dahil) **ve** bekleyen izin/soru yok **ve** diff boş değil (ana klasörde oturumun kendi düzenlemeleri, [[MD-007]]). Saf yüklem `turnOver(sessionId)`.
- Metinler (ikon + metin; kart, kanban, oturum satırı): "Tur bitti · 4 dosya", "Durduruldu · 3 dosya", "Hata ile bitti", "Bilinmiyor" + "İncelemeye al". Kesilen ve hatalı tur için `result`'ın `subtype` / `is_error` alanı okunur.
- Terminal oturumunda tur sonu bilinemez ("Bilinmiyor"). Stop hook'una ek komut ya da kalıcı olay dosyası yoktur.

### Kart statüsü ([[MD-015]], [[MD-019]])

- Sınıfın `index.yaml`'ında opsiyonel `work:` haritası: `start`, `review`, `send_back`, `merge`, `discard`; her biri `{eskiStatü: yeniStatü}`. Panel yalnız kartın şu anki statüsü haritada anahtarsa yazar (okuma-karşılaştır-yaz); agent kartı başka yere taşıdıysa ezmez. `validate` anahtar ve değerlerin şema enum'unda olduğunu denetler; bilinmeyen anahtar uyarı (yazım hatası da uyarı kalır, [[HD-008]]), yanlış değer hata.
- `review` yazımı yalnız panel açıkken gözlenen `panel_running → panel_idle` kenarında ve rozet koşulları sağlanınca olur; açılışta yeniden hesaplanıp yazılmaz, kaçırılırsa "İncelemeye al" aynı işi yapar. Hata ile biten ve kesilen turda otomatik yazım yok.
- Panelin her yazımı kartta iz bırakır ("panel: doing → review · tur bitti"); sığmayan statü kartta "statü akışa uymuyor" notu gösterir.
- Harita yoksa panel kart frontmatter'ına dokunmaz; başlat, merge ve discard yine çalışır, yalnız işaret görünür. "Kanban'da ayrı `review` sütunu" kararı şablonla karşılanır: şablon şemaya `review` ekler ve `work:` onu kullanır. Kurulu projeler şablon güncellemesiyle alır.
- Başlatma prompt'una statü kuralı yazılmaz; gerekirse akıştan gelen şablon parametresidir.

## Merge

Kural: **ana klasör hiçbir zaman conflict'li kalmaz.** Adımlar bu sırayla ([[MD-013]]):

1. Worktree'de commit'lenmemiş değişiklik varsa dialog gösterir ve commit'ler. Commit başarısızsa (pre-commit hook, GPG, eksik `user.name`, LFS, submodule) işlem durur, hiçbir şey silinmez.
2. Branch'in ucu `refs/orange-factory/merged/<kart>` altına yazılır.
3. Base worktree'ye alınır. Conflict çıkarsa orada çıkar ve ayrı bir panelde listelenir: birincil buton conflict listesiyle doldurulmuş "Geri gönder", ya da insan elle çözer.
4. Sonuç base'in üstüne iş başına tek squash commit olur (`commit-tree <tree> -p <base>`), mesajı insan onaylar.
5. Ana klasör buna yalnız `--ff-only` ile ilerler. Ana klasördeki commit'lenmemiş ya da untracked dosyalar aynı yollara değiyorsa git reddeder, hiçbir şey değişmez; panel dosyaları listeler.
6. Kart `work.merge` haritasına göre güncellenir (harita yoksa değişmez).
7. En son worktree `--force` olmadan silinir, branch silinir.

- Her adım durumu git'ten okur, tekrar çalıştırılabilir. Yarım kalan merge kartta "Tamamla" olarak görünür; aynı işlem kaldığı yerden devam eder.
- Git'i değiştiren bütün işlemler paneldeki tek kilitten geçer; `--ff-only` ana klasörün kuyruğundadır.
- Ana klasör base'den başka bir branch'teyse merge kapalıdır. Push otomatik yapılmaz.

## Geri alınabilirlik

- **Discard:** commit'lenmemiş iş önce commit'lenir, uç `refs/orange-factory/discarded/<kart>` altında saklanır, sonra worktree `--force` olmadan silinir ve branch silinir; kart `work.discard` haritasına göre güncellenir. Dialog ref adını ve geri getirmek için kopyalanabilir `git branch <ad> refs/orange-factory/discarded/<kart>` komutunu gösterir; panelde "Atılanlar" listesi yoktur ([[MD-014]]).
- **Merge:** silinen branch'in ucu `refs/orange-factory/merged/<kart>` altında kalır. Merge tek commit olduğu için `git revert` ile geri alınır.
- **Ignore'lu dosyalar** (`.env`, yerel DB, build çıktısı) gizli ref'e girmez ve worktree ile birlikte silinir; `--force` olmadan silme de onları korumaz. Discard ve merge dialoğu silmeden önce bu dosyaları (`git status --ignored`) listeler.
- Aynı kart ikinci kez atılırsa eski kopya ezilmez, yenisi numara alır.
- İki buton da onay ister. Oturum çalışırken ikisi de kapalıdır; kapalı buton nedenini söyler.
- Panel arka planda hiçbir worktree'yi silmez; yalnız insanın onayladığı merge ya da discard siler.
- Panel kendi açmadığı (`of/` ile başlamayan) branch ve worktree'lere dokunmaz.

## Ana klasörü koruma

Worktree tek başına izolasyon değil: `auto` modda agent ana klasördeki koda yazabiliyor (Doğrulananlar tablosu). Koruma iki katmandır ([[MD-012]]):

- **Edit guard:** panel worktree oturumuna `--settings` ile bir `PreToolUse` hook'u verir (`Edit` / `Write` / `NotebookEdit`). İki yönlü çalışır: ana klasörde yalnız kart klasörlerine yazılır; worktree'deki kart klasörlerine yazma reddedilir. Hedefin var olan en yakın atası `realpath` ile çözülür, `path.relative` ile karşılaştırılır; iki kökün realpath'i oturum başında bir kez alınır.
- **Bash için sandbox:** Claude Code sandbox'ı `--settings` ile oturum başına verilir. Yazma alanı worktree + `allowWrite: ["<ana klasör>/docs"]`; `allowUnsandboxedCommands: false`, `failIfUnavailable: true`. Sandbox `gh`, docker ve watchman gibi komutları bozar; başlatma dialoğu bunu baştan söyler, engellenen komut oturumda görünür. Sandbox kazayı önler, güvenlik sınırı değildir.
- **Varsayılan mod `auto`:** sandbox A1'deki denemeyi geçerse `auto` + sandbox + Edit guard. Geçmezse `auto` + Edit guard ve başlatma dialoğu Bash'in ana klasöre yazabileceğini açıkça söyler ([[HD-005]]). Mod her başlatmada dialogda değiştirilebilir; kesin koruma isteyen `acceptEdits` seçer.
- Claude Code'un kendi `--worktree` izolasyonu kullanılmaz, çünkü ortak kartlara yazmayı da engelliyor.
- İnsanın terminalden açtığı oturumlarda bu korumalar yoktur.

## Klasör ve kurulum

- **Yer:** proje klasörünün dışında, ev klasöründe: `~/.orange-factory/worktrees/<proje>/<kart>/`; `<proje>` klasör adı + proje yolunun kısa hash'i (aynı adlı projeler çakışmasın). Yol tek fonksiyondan gelir (`worktreeDir(card)`); başka yer yolu kendisi kurmaz ([[MD-020]], [[MD-010]]). `~/.orange-factory` ilk başlatmada oluşur; dialog bunu söyler.
- **Neden proje dışında:** proje içindeyken kullanıcının araçları (ör. `vitest`) iç kopyayı da tarıyor ve bunların config'i panelin elinde değil; worktree'nin kendi `node_modules`'u yokken Node ana klasörünkini, yanlış sürümü bile, hatasız yüklüyor; ana klasörde `git clean -ffdx` iç worktree'yi siliyor. Dışarıda izleyici, dosya ağacı ve arama için dışlama da gerekmez.
- Symlink kullanılmaz. Tek ayar: `.orange-factory/config.yaml` içinde `worktree.setup`, yeni worktree'de bir kez çalışan komut (ör. `npm ci`, `.env` kopyalama). Başlatma dialoğu komutu, klasörün yolunu ve kurulumun sürdüğünü gösterir; hata verirse oturum başlamaz ve yarım worktree kalmaz.
- Kartta ve başlatma dialoğunda klasörün yolu görünür; "Klasörü aç / yolu kopyala" verilir.

## Doğrulananlar

Geçici repo'larda git 2.47 ile denendi:

- Base worktree'ye alınıp tek commit'e indirildi; ana klasör staged ve unstaged değişiklikler varken `--ff-only` ile ilerledi, değişiklikler korundu.
- Aynı dosya ana klasörde değişmişse ya da worktree'nin eklediği dosya ana klasörde untracked olarak varsa `--ff-only` reddetti; HEAD ve yerel dosyalar aynı kaldı.
- Discard edilen commit'lenmemiş dosya gizli ref'ten, `git gc --prune=now` sonrası da geri okundu. Branch silinince `ofbase` ayarı da silindi.
- `--force` olmadan `git worktree remove`, içindeki ignore'lu `.env`'yi uyarısız sildi.
- Proje içindeki worktree'de: `vitest` worktree'deki testleri de koştu; Node, `package.json` foo@2 isterken ana klasördeki foo@1'i yükledi; `git clean -fdx` worktree'yi atladı, `-ffdx` sildi.

Claude Code 2.1.348 ile, `claude -p` oturumlarıyla, proje içindeki bir worktree'de denendi:

| Deneme | Sonuç |
|---|---|
| Transcript yeri | Worktree yolundan türeyen klasör; kod yolu bugün de böyle hesaplıyor (`transcriptsDir`) |
| `--resume` | Worktree'den de ana klasörden de çalışıyor, transcript tek dosya kalıyor |
| `CLAUDE.md` | Yalnız worktree'ninki yükleniyor, iki kez yüklenmiyor |
| `--add-dir <ana klasör>/docs` ile karta yazma | Sorulmadan çalışıyor (`acceptEdits`, `auto`) |
| Ana klasördeki **koda** yazma, `acceptEdits` | Engellendi |
| Ana klasördeki **koda** yazma, `auto` (panelin varsayılanı) | **Sorulmadan yazdı** (Edit ve Bash; prompt bunu açıkça istiyordu) |
| `claude --worktree` izolasyonu, `auto` | Edit'i engelliyor, Bash'i engellemiyor; ortak karta yazmayı da engelliyor |
| Panelin kendi `PreToolUse` hook'u, `auto` | Koda Edit'i engelledi, karta izin verdi |

Diff için (git, 2200 dosyalık geçici repo): geçici index ile `add -A` + `write-tree` 20 000 satırda (200 dosya) 0,09 sn, `--numstat` 0,03 sn, tam patch 0,04 sn (459 KB); `git diff <base>` untracked dosyayı göstermez ve rename'i silme + yeni gösterir, snapshot tree ikisini de doğru verir (A/D/R099, binary `-  -`, symlink `120000`). Claude Code 2.1.349 `--agent` verilen oturumda transcript'e `agent-setting` satırı yazıyor.

### A1 denemesi (2026-12-17 / 19)

Claude Code ile, geçici bir repo'da, panelden başlatılan gerçek oturumlarla (`auto` mod, worktree ev klasöründe):

| Deneme | Sonuç |
|---|---|
| İki kart aynı anda, farklı agent'larla | İkisi de bitti; ana klasörde yalnız kart dosyaları değişti. Başlatma `npm ci` dahil ~7 sn (küçük repo) |
| Trust sorusu | Çıkmadı; `--add-dir` ile karta yazma sorusuz |
| Ana klasördeki koda Edit; worktree'deki bayat karta Edit | Guard ikisini de reddetti; ana klasördeki karta Edit geçti |
| Bash ile ana klasörde koda ekleme, `rm`, `git stash -u` | Sandbox reddetti |
| Bash ile ana klasörde `git checkout -b kacak` | HEAD yerinde kaldı, ama **`kacak` branch'i oluştu**: ortak `.git`'te ref yazılabiliyor |
| Worktree'de `git commit`, `switch -c`, `branch -D`, `npm ci`, `npm test`, `card new`, `validate` | Çalıştı (`.git/config` için zararsız bir kilit uyarısı çıkıyor) |
| Inbox mesajı, izin sorusu | Mesaj ulaştı, hiç izin sorusu çıkmadı |
| Panel kapanınca | Panel oturumlarının process'leri durdu; yeniden açılınca resume worktree'de sürdü, rozet o ana kadar "Bilinmiyor" |
| Başka hesapta ve başka `--agent` ile resume | Çalıştı; `agent-setting` ilk agent'ta kaldı, listede de ilk agent görünür |
| Subagent çalışırken `result` | Rozet çıkmadı. Subagent bitince Claude Code kendiliğinden yeni tur başlatıyor (`system/init`); panel bunu "çalışıyor" sayıyor, rozet o tur bitince çıktı |
| Oturum worktree'de branch değiştirdi | Worktree ve oturum kartta kaldı; kart klasörden tanınıyor |
| Tur ortasında "Durdur"; tool'ları reddedilen tur | "Durduruldu"; normal "Tur bitti" |
| Kurulum hatası | Oturum başlamadı, worktree ve branch kalmadı, dialog komutun çıktısını gösterdi |
| Worktree'de olmayan (commit'lenmemiş) agent | Claude Code uyarmadan agent'sız çalışıyor; panel bu yüzden 409 verir |
| Ana klasörde `npm test` ve `git clean -ffdx` | `npm test` worktree'lere dokunmadı. `clean` yalnız dry run (`-n`) ile bakıldı: listede worktree yok, commit'lenmemiş yeni kartlar var |

Sandbox ölçütleri geçti: varsayılan `auto` + sandbox + Edit guard ([[HD-005]]'in yedek yolu gerekmedi). Sandbox'ın hiç
kurulamadığı bir makine denenmedi (`failIfUnavailable: true`).

### A2 denemesi (2026-12-19)

Geçici bir repo'da, panelden başlatılan gerçek oturumlarla (Haiku, `acceptEdits`) ve tarayıcıda:

| Deneme | Sonuç |
|---|---|
| Dosya yazan tur bitti | Kart ~2 sn sonra kendiliğinden `review`'a geçti, iz satırı yazıldı |
| Hiç dosya değiştirmeyen tur | Kart yerinde kaldı |
| Arka planda `sleep` sürerken `result` | Rozet çıktı, `review` yazılmadı; komut bitince Claude Code'un açtığı tur bitince yazıldı. Bilgi stdout'taki `system/background_tasks_changed`'den (belgelenmemiş) |
| Geri gönder: boşta, kapalı (resume) ve yeni oturum | Üçü de notu aldı; kart `review → doing → review`; yeni oturum açılınca boştaki eski oturum kapandı |
| Oturum çalışırken geri gönder | Buton kapalı, API 409 |
| Panel yeniden başladı | Kartlar bayt düzeyinde aynı kaldı |
| `work:` haritası olmayan sınıf | Başlat, incele, geri gönder çalıştı; kart bayt düzeyinde aynı kaldı |
| Binary, silinen, rename, untracked, symlink, CRLF, boşluklu ve `ğüş` içeren yol, 6000 satırlık dosya | Doğru satır ve diff; büyük dosya kapalı geldi |
| 1101 dosya | Liste 0,4 sn'de geldi, gövdeler kapalı, 1000'den sonrası "Daha fazla" ile |

Eşik sınırları, `-diff`, gizli yol ve `renameLimit` testlerde (`test/review.test.ts`). Bilinen: tek satırlık 300 KB'lık
minified dosya eşiğin altında kalır, açık gelir ve çok uzun görünür.

### A3 denemesi (2026-12-20)

Geçici repo'larda, gerçek panelle, tarayıcıda ve gerçek bir oturumla (Haiku, `acceptEdits`):

| Deneme | Sonuç |
|---|---|
| Panel `SIGKILL`: merge'in 10, discard'ın 6 git yazımının her birinden sonra; bir kez git ölerek, bir kez git yetim sürerek | Hepsinde kart "Tamamla" gösterdi ve aynı işlem bitti: base'de tam 1 commit (discard'da 0), 301 dosyanın hepsi base'de ya da gizli ref'te, klasör ve branch gitti |
| Conflict | Ana klasör değişmedi; "Geri gönder" notuyla oturum iki tarafı da koruyarak çözdü, sandbox içinde `git add` + `git commit` yaptı; ikinci Merge tek commit oldu |
| İki eşzamanlı merge (testte) | Sırayla, ikisi de base'de |
| Ana klasörde aynı yolda untracked ya da ignore'lu dosya | Git reddetti, dosya ve base yerinde. İgnore'lu dosya için `--no-overwrite-ignore` gerekti: git onu sormadan eziyor |
| Ana klasör başka branch'te; oturum çalışıyor | Butonlar kapalı, neden yazıyor; API 409 |
| Kilitli worktree (silme hata verdi) | Commit base'de, kartta "Merge'i tamamla"; kilit açılınca bitti, ikinci commit oluşmadı |
| Discard, sonra dialogdaki komut | İş (commit'lenmemiş dosya dahil) `restored/<KART>` branch'inde; ikinci discard `<KART>-2` aldı |
| Conflict'i insan klasörde çözdü (`git add`) | Ekran 10 sn içinde kendisi açıldı, yazılmış not yerinde kaldı |
| Hook commit'ten sonra dosya değiştirdi; hook `-- '*.ts'` gibi pathspec kullandı; son anda biri commit attı (testte) | Yarım iş base'e girmedi; hook doğru dosyaları gördü; branch silinmedi |
| `commit.gpgsign` | `commit-tree` bu ayarı okumuyor; panel açıkça `-S` veriyor (testte) |

Tasarıma eklenen: yarım kalan işlemin niyeti git config `branch.of/<KART>.ofclosing`'te durur. Worktree `--force` ile yalnız git
onu silmeye başlamışsa silinir (dosyalar eksik, yeni içerik yok). İçinde başka bir git repo'su olan worktree merge ve discard
edilmez: commit onun dosyalarını tutmaz, klasörle birlikte kaybolurlardı. Submodule'ü kurulu worktree'yi git `--force`'suz
silmez: submodule'deki push'lanmamış iş saklanır, klasör elle silinir, sonra "Tamamla".

## Aşamalar

Her aşama tek başına işe yarar; bir sonrakine insan onayıyla geçilir ([[MD-009]]).

1. **A1 Başlat + gör:** her kartta "Başlat": yer (worktree ya da ana klasör), agent ve hesap seçilir; worktree'de branch, klasör, `worktree.setup`, hook'lar, Edit guard; kart id kilidi; worktree oturumları listede agent adıyla; tur sonu rozeti ve "İncelemeye al"; `work:` haritası ve `start` anahtarı (`validate` dahil). Merge bu aşamada elle, git ile yapılır.
   - **1 günlük sandbox denemesi.** Geçti sayılır, eğer `auto` modda: Bash ile ana klasörde koda yazma, silme ve `git checkout` reddedilir ve ana klasörde `git status --porcelain --ignored` önce ve sonra aynıdır; worktree'de dosya yazma, `git commit`, `npm test` çalışır ve `card new` ana `docs/`'a yazar; `npm ci` ve `--resume` çalışır, inbox mesajı ulaşır, sandbox kurulamazsa oturum açılmaz; sık akışta izin sorusu çıkmaz.
   - **Kabul:** iki kart aynı anda çalışır ve ana klasörün `git status`'u değişmez; agent'ın açtığı kart ya da HD panelde hemen görünür; ana klasördeki koda Edit reddedilir; panel yeniden başlayınca resume çalışır; ana klasörde `npm test` ve `git clean -ffdx` worktree'ye dokunmaz; ana klasörde başlatınca iş alanı oluşmaz. Kriterler statü adına değil davranışa bağlıdır: `work:` haritası olan ve olmayan en az iki akış fixture'ı (aşama başına farklı agent dahil); harita yokken kart frontmatter'ı bayt düzeyinde değişmez; agent statüyü başka yere taşıdıysa panel ezmez; geçersiz enum değerli `work:` `validate`'te hata verir; tur sonu rozetinde yanlış pozitif sıfır (subagent çalışırken `result`, bekleyen izin/soru, boş diff, kesilen tur, panel yeniden başlaması, `result` sonrası yeni mesaj).
   - Sonunda kısa bir kullanım notu: kaç paralel iş yapıldı, Bash ana klasöre kaçtı mı, kurulum ne kadar sürdü. A2 onayına girdi olur.
2. **A2 İnceleme:** kriterler + diff (eşikler, [[MD-017]]), not kutusu, "Geri gönder" (hedef seçimi), `work.review` ve `work.send_back`. **Kabul:** eşik sınırları (1000 / 1001 satır, 500 KB / 500 KB + 1 bayt, 300 dosya) ve binary, silinen, rename, untracked, symlink, CRLF dosyalar doğru görünür; `renameLimit` uyarısı hata sayılmaz; şemasında `review` olmayan projede A2 çalışır.
3. **A3 Merge ve discard:** `work.merge` ve `work.discard`. **Kabul:** her adımdan sonra panel süreci öldürülür, yeniden başlatılır ve işlem "Tamamla" ile veri kaybı olmadan biter; iki eşzamanlı merge, kirli ana klasör ve ana klasörün başka branch'te olması da denenir.

## Riskler

- Proje klasörü taşınırsa ya da yeniden adlandırılırsa worktree'ler ve oturumları kopar (transcript yolu klasörden türüyor).
- Paralel dev server'lar port çakıştırır; port yönetimi kapsam dışı, dokümanda uyarı olur.
- Paralel oturumlar hesap limitini ve harcamayı katlar; başlatma dialoğu hesabın limitini gösterir.
- Sandbox ortak `.git`'te ref yazmayı kapatmaz: worktree oturumu başka branch açabilir ya da silebilir (HEAD, index ve base branch korunur).
- Her worktree'de bağımlılık kurulumu disk ve süre harcar (bu repo için `node_modules` 454 MB; `npm ci` süresi ölçülmedi).

## Açık sorular

Yok. "Ana klasörde başlat" kalıyor ([[MD-018]]), tur sonu ([[MD-016]]) ve diff sınırları ([[MD-017]]) belirlendi. A1'in deneme sonuçları "A1 denemesi" tablosunda.

## Kapsam dışı

GitHub PR açma, birden çok repo, otomatik başlatma ([[MD-008]]), iş kuyruğu, aynı işi birden çok agent'a yarıştırma (sırayla farklı agent çalışabilir), akış tanımı ve statü kategorileri ([[FEAT-010]]), Stop hook'u ile kalıcı tur sonu olayı, port yönetimi, otomatik worktree temizliği, diff satırına not, "Atılanlar" listesi, ayrı "Agent'a çözdür", `worktree.archive` script'i ([[MD-014]]).

## İnsan kararları (2026-12-16)

- Kartlar ortak, ana klasörde.
- Merge'de iş başına tek commit.
- Kanban'da ayrı `review` sütunu: şablonun `work:` haritasıyla karşılanır, haritasız projede panel statü yazmaz ([[MD-019]], itiraz edilirse HD).
- Sıra: önce worktree, sonra [[MD-004]]'ün kalanı. Karttan oturum başlatma ([[MD-006]], artık `work.start`) bu işin başlatma aşamasına (A1) taşındı.
- "Ana klasörde başlat" seçeneği kalır; tur sonu ve diff sınırlarını agent'lar belirler; akış projeye göre değişebilir ve aşamalarında farklı agent'lar çalışabilir, esneklik kaybı olmamalı (2026-12-16, [[MTG-004]]).
- Sandbox denemesi geçmezse varsayılan mod `auto` + Edit guard + açık uyarı ([[HD-005]]).
