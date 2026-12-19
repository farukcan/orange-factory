---
title: Yeni özellikler
status: done
created: 2026-12-16
participants:
  - product-manager
  - architect
  - designer
  - researcher
max_rounds: 3
session: 0fd9073c-4575-4c7b-8a67-890d7d27b84f
---

Bu projeyi, agentik geliştirmede daha pratik hale getirmek için başka ne özellikler eklenebilir?

## Tutanak

### Tur 1

**product-manager:** (1) Karttan oturum başlat (S): JOB/STORY kartında "Bu işi başlat", `StartDialog` prompt ve agent önceden dolu, kart `doing` olur. (2) İnceleme görünümü (M): kabul kriterleri ile oturumun diff'i yan yana; "kabul" (kart `done`) ya da "geri gönder" (oturuma mesaj). (3) Worktree ile paralel oturum (L). Kaygı: kanıt yok, researcher dogfood oturumlarından insanın nerede beklediğine baksın. Spec §10 otomatik kart-oturum bağını kapsam dışı tutuyor, (1) elle kalsın. Worktree ve autopilot şimdilik IDEA. Önce JOB-037 kapansın, tek seferde tek milestone (MD-001).

**architect:** (1) Karttan oturum başlat (S): `CardPage`'de buton, `StartDialog` kart id ve yoluyla açılır, server değişmez. (2) "Bu kartı anan oturumlar" (S): M6'nın `/api/sessions/search?q=<ID>` ve `SearchHits` aynen kullanılır, tıklanınca yüklenir. (3) Oturumda "Değişen dosyalar" (M): transcript'teki `Edit`/`Write`/`MultiEdit` tool_use'larından server'da çıkarılır, Dosyalar/Git diff'e linkli; Bash değişikliklerini göremez, "tool düzenlemeleri" diye etiketlenmeli. Jobs şemasına `session` alanı eklemeye karşı. Worktree L ve geri alınması pahalı: spec ve insan kararı olmadan başlamamalı. Otomatik orkestrasyon dışarıda.

**designer:** (1) Tek "Bekleyenler" kuyruğu (M): permission, karar, agent sorusu ve biten oturum tek sıralı listede, inline Onayla/Reddet/Cevapla, j/k ile gezinme; mevcut `useAttention` ve Overview büyütülmeli, ikinci yer olmamalı. (2) Karttan "Agent'a ver" (M): agent ve hesap seç, prompt karttan; kartta canlı durum rozeti. (3) Oturum sonu inceleme ekranı (L): diff, değişen kartlar, test sonucu; Kabul et / Devam ettir / Geri al. Kaygı: bildirim gürültüsü, riskli inline eylemler yanlışlıkla klavyeyle tetiklenmemeli (`aria-live`, renge bağımsız etiket), "Geri al" onay ve yedeksiz olmamalı.

**researcher:** (1) Job'dan tek tıkla oturum, kendi git worktree'sinde (M): [Vibe Kanban](https://github.com/BloopAI/vibe-kanban), [Cline Kanban](https://docs.cline.bot/kanban/overview.md) kart başına worktree. (2) Worktree diff review + merge/discard (M): Vibe Kanban, [Parallel Code](https://raw.githubusercontent.com/johannesjo/parallel-code/main/README.md). (3) Kart/karar olayına bağlı otomatik oturum (L): [Claude Code routines](https://code.claude.com/docs/en/routines.md) benzeri; kart tetikleyicisi için kanıt yok, çıkarım. Kaygı: Claude Code zaten [checkpoint/rewind](https://code.claude.com/docs/en/checkpointing), routines, background task sunuyor; panelin farkı kart bağlamı olmalı. Worktree hook, port ve oturum keşfini etkiler (spec §177), önce spike.

### Tur 2

**product-manager:** A: karttan başlat evet; kart `doing`'e geçsin çünkü insan butona basıyor, otomatik bağ değil. `session` alanı ve canlı rozet yok (architect ve §10'a katılıyor, designer'a değil). B: M9'a yalnız "Değişen dosyalar"; kendi inceleme görünümü ve "Geri al" IDEA (Claude Code rewind'ı zaten var, researcher'a katılıyor). C: "Bu kartı anan oturumlar" girsin; "Bekleyenler kuyruğu" IDEA, önce dogfood kanıtı. D: insan kararı; researcher'ın öne almasına katılmıyor. E: dışarıda, IDEA. M9: karttan başlat (S), anan oturumlar (S), değişen dosyalar (M), spec §4'e not; JOB-037 kapandıktan sonra.

**architect:** A: `CardPage`'de buton; `doing` yalnız kart `todo` ise ve start başarılı dönünce, mevcut update API'siyle. Rozet şema alanı olmadan: ID araması ∩ `liveness=panel_running`, yalnız kart sayfasında (kanban'da kart başına arama pahalı). B: working tree diff'i değil, her oturumun kendi `Edit/Write/MultiEdit` diff'leri (paralelde karışmaz). PM'in inceleme görünümü bunun üstüne M9'a girsin: kriterler + liste, Kabul = `done`, Geri gönder = mevcut mesaj yolu. "Geri al"a karşı. C: anan oturumlar evet; kuyruğa karşı, Overview bekleyenleri zaten listeliyor. D: insan kararı, spike'tan sonra; seçenekler: (1) worktree yok, paralelde uyarı, (2) Claude Code'un kendi worktree desteğini listele (doğrulanmalı), (3) panelin yönettiği worktree + merge/discard. E: dışarıda. M9: başlat + `todo`→`doing` (S), anan oturumlar + rozet (S), değişen dosyalar (M), kart inceleme (M); spec §4 ve §9 güncellensin.

**designer:** Overview'u kontrol etti: permission (`PermissionCard`) ve HD (`HumanDecisionForm`) zaten satır içinde cevaplanıyor, `useAttention` sayaç ve bildirim veriyor. Gerçek boşluk: biten oturumun kalıcı kaydı yok, agent sorusu için ayrı satır yok. Kuyruk önerisini "Overview'a satır tipi ekle"ye daraltıyor. A: kart otomatik `doing` olmasın, ayrı onaylı adım. Rozet şemasız, anan oturumlarla; `session` alanı yok (architect'e katılıyor). B: en küçük kapsam "Değişen dosyalar"; "Geri al"ı geri çekiyor. D: insan kararı, M9 dışı. E: dışarıda. M9: başlat, anan oturumlar, değişen dosyalar, Overview'a "biten oturum" satırı.

**researcher:** Kanıt (bu projenin transcript'leri, Python ile kullanıcı text mesajları sayıldı): gerçek oturum 1 (55 MB, 3 gün), 75 kullanıcı mesajı. Kart id'siyle başlatılan insan mesajı 0 (id geçen 12 mesajın 11'i otomatik context özeti); "karttan başlat" için kanıt yok. Aynı anda tek ana oturum, `git worktree list` yalnız main; worktree ihtiyacına kanıt yok. Mesaj aralarının 40/74'ü >5 dk, 11'i >30 dk; 33 `AskUserQuestion`, 28 `TaskStop`: insan en çok agent sorularını ve onayları bekliyor (bekleyenleri destekliyor; boşluğun kaynağı ayrılamadı). Örneklem küçük. A: worktree'siz ilk sürüm yeter. B: worktree diff önerisini geri çekiyor, "Değişen dosyalar"a geçiyor; "Geri al"a karşı. C: anan oturumlar evet; bekleyenler en çok kanıtlanan ihtiyaç, designer'a katılıyor. D: insan kararı, önce spike. E: dışarıda.

### Tur 3

**product-manager:** `doing`: evet, architect'in koşuluyla; `StartDialog`'da görünür, varsayılanı açık kutu. İnceleme görünümü IDEA. Overview: "agent sorusu" satırı için fikrini değiştirdi, M9'a girsin (architect bulunabildiğini doğrularsa); "biten oturum" IDEA. Karttan başlat S boyutunda deneme olarak kalsın, buton olmadığı için 0 beklenen sonuç. Sıra: agent sorusu, değişen dosyalar, karttan başlat, anan oturumlar.

**architect:** `doing`: evet, yalnız jobs ve stories (başka şemada yok), `todo` ise ve start başarılıysa; onay için görünür kutu yeter. İnceleme görünümünde PM'e katılıyor, IDEA. Overview satırlarına karşı: panel oturumlarının soruları `PermissionCard` içindeki `QuestionsForm` ile zaten yerinde cevaplanıyor, terminal oturumunun sorusu panelden cevaplanamaz; "biten oturum" yeni bir "görüldü" durumu ister. Karttan başlat kalsın: anan oturumlar da prompt'taki id sayesinde bulur.

**designer:** `doing`: koşulla kabul; kutu yerine tek satır not yeter. İnceleme görünümü IDEA. Overview'a iki küçük satır M9'a; architect'in itirazı bu iki türü kapsıyorsa geçerli. Karttan başlat M9'da son sıraya.

**researcher:** Claude Code'da yerleşik worktree var: `claude --worktree`, subagent'ta `isolation: worktree` ([worktrees](https://code.claude.com/docs/en/worktrees.md), [sub-agents](https://code.claude.com/docs/en/sub-agents.md)). Transcript worktree yoluna göre ayrı klasöre yazılıyor, panelin bugünkü araması bunları kaçırır. `doing`: evet, koşulla. İnceleme görünümü IDEA. Overview satırları M9'a.

**Moderatör notları:**

- Kodda doğrulandı: panel oturumlarının soruları Overview'da zaten cevaplanıyor (`OverviewSessions` → `PermissionCard` → `QuestionsForm`). "Agent sorusu" satırı için iş kalmadı.
- Tur 2'deki kanıt eksikti: researcher'a yalnız bir Claude hesabının klasörü verilmişti. İki hesapta toplam 9 oturum var; 8 kısa oturum, 3 gün açık kalan ana oturumla aynı zamana denk geliyor. "Aynı anda tek oturum" sonucu bu yüzden kesin değil. JOB/STORY/FEAT id'siyle başlatılan oturum yine 0. Bu düzeltme Tur 3'ten sonra bulundu, katılımcılar görmedi; etkilediği tek konu worktree ve o [[HD-003]]'te insana soruluyor.

## Sonuç

**Karara bağlananlar:**

- [[MD-004]]: M9 kapsamı: değişen dosyalar, karttan oturum başlat, bu kartı anan oturumlar; insan kararıyla Overview'a "biten oturum" satırı. JOB-037'den sonra.
- [[MD-005]]: Kart-oturum bağı şemaya yazılmayacak, aramadan türetilecek.
- [[MD-006]]: Karttan başlatılan `todo` kart `doing` olacak (JOB ve STORY).
- [[MD-007]]: Değişen dosyalar oturumun kendi tool düzenlemelerinden çıkacak.
- [[MD-008]]: İnceleme görünümü, "Geri al", otomatik tetikleyici ve ayrı kuyruk M9 dışında.

**İnsanın karar verdikleri:**

- [[HD-004]]: Overview'a "biten oturum" satırı M9'a eklenecek. Toplantı 2-2 kalmıştı.
- [[HD-003]]: Worktree'yi panel yönetecek, merge / discard butonlarıyla. Önce detaylı tasarım: [[SPEC-003]].
