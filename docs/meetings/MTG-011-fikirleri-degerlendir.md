---
title: Fikirleri değerlendir
status: done
created: 2026-12-27
participants:
  - architect
  - designer
  - developer
  - product-manager
max_rounds: 3
session: 56204162-6762-4a67-b575-6049d68151e4
---

Yeni Fikirleri değerlendir, detaylandır, gerekirse insana sor, sonra ilgili kartları oluşturun.

**Kapsam (moderatör):** `new` durumundaki sekiz fikir. Yeni beş fikir [[IDEA-020]] … [[IDEA-024]]; bunlarla örtüşen eskiler: [[IDEA-007]] (021 ile), [[IDEA-018]] (023 ile). [[IDEA-019]] da `new`, kısaca bakılır.

## Tutanak

### Tur 1

**architect:** 021 bug değil, eksik özellik: QA turu bitince kart zaten `review`'da olduğu için taşınmaz ve zincir durur (`server/work/auto-start.ts`), "QA: kaldı"yı okuyan kod yok. Sonuç frontmatter'da `qa` alanı olsun, `work.rework` ayarı en çok 2 dönüş versin. 020'de template bir kart sınıfı olsun. 023 yeni backend istemez. 022 panele girmesin, gerekirse ayrı bir köprü süreci olsun. 019'da JSON Schema'nın standart `title`'ı yeter.

**designer:** 023 tek palet, ayrı arama sayfası yok; sidebar'da da "Ara" düğmesi. 024 400 ms gecikmeyle, klavye odağında da açılsın, Esc kapatsın, dokunmatikte olmasın. 020'de seçilen template yazılmış metni silmesin, sona eklensin. 021'de dönüş kartta iz bıraksın, varsayılan kapalı gelsin. 019'da var olan `keyLabel` ve tarih biçimi form ile tabloda da kullanılsın.

**developer:** 021 için kart metnindeki son `QA:` satırını okumak yeter, şema alanı gerekmez; `sendBack` zinciri sıfırladığı için tur sayacı korunmalı. 023'te Monaco ⌘K'yi kendi kullanıyor, palet orada açılmasın; dosyaya gitmek için `#/files`'a adres parametresi gerek. 024'te linkleri üreten tek yer yok, `App`'e tek dinleyici önerdi.

**product-manager:** [[MD-030]]'un "önce 10 JOB'a bakalım" şartı doldu: QA sonucu yazan yaklaşık 50 kartın 11'i kaldı, 7'si elle geri gönderilip geçti, 4'ü "kaldı" iken merge edildi ([[JOB-100]], [[JOB-106]], [[JOB-139]], [[JOB-155]]). Merge'den önce uyarı insan kararını beklemeden yapılsın. Yeni plan M17.

**Moderatörün kontrolü:** QA'dan sonra zincirin durduğu ve 4 kartın merge izi doğru. [[JOB-155]]'in iki hatası `main`'de duruyor. `docs/jobs/index.yaml`'da commit'lenmemiş `auto: [review, doing]` var: insan dönüşü açmayı denemiş, ama ayarın bu yönde etkisi yok. Claude Code dokümanı ([channels](https://code.claude.com/docs/en/channels), [remote control](https://code.claude.com/docs/en/remote-control)): Telegram, Discord ve iMessage kanalları var (research preview), `-p` ile çalıştığı yazıyor, gönderen eşleştirilerek izinli listeye giriyor; WhatsApp geçmiyor. Telefondan bağlanma (Remote Control) ayrı bir özellik.

**Uzlaşma (4-0):** 021 eksik özellik ve insan kararı ister; 018 ile 023 birleşir; 024 kabul; 020 kabul, daraltılmış; 022 insan kararı ister. **Ayrılık:** QA sonucunun yeri, dönüş sayısı, palet ilk sürümü, 024'ün içeriği, 020'nin saklama yeri, 019, 022'nin önerilen seçeneği, plan ve FEAT.

### Tur 2

Ayrılıklar oylandı.

**architect:** iki dönüşten bire, ayrı ayardan var olan `auto` listesine, şema `title`'ından `keyLabel`'a geçti. Otomatik dönüş var olan `sendBack`'i olduğu gibi çağırmasın, yoksa sınır işlemez.

**designer:** ayrı kutudan vazgeçti, Akış'taki "kendiliğinden başlasın" yeter; yanında ipucu olsun. Kanaldan izin onayı ayrıca insana sorulsun.

**developer:** QA sonucunun gövdeden okunmasında kaldı. `auto` içindeki `doing`'in tamamen etkisiz olmadığını düzeltti: kanban'da sürükleyince Başlat sorusunu açıyor.

**product-manager:** 019'u ertelemekten vazgeçti. Kanal için ayrı araştırma yerine kısa deneme yeter dedi.

| Konu | Sonuç | Oy |
|---|---|---|
| QA sonucunun yeri | Frontmatter'da `qa` alanı | 3-1 (developer: gövdedeki satır) |
| İnsana önerilen dönüş sayısı | En çok 1 | 4-0 |
| Dönüş nasıl açılır | Var olan `auto` listesiyle | 4-0 |
| Merge'den önce QA uyarısı, HD'yi beklemeden | Evet, engellemez | 4-0 |
| Palet | Önce sayfa, kart, oturum, dosya adı; sonra içerik | 4-0 |
| Link önizleme | Önce kart, `.md` ayrı iş | 2-1-1 (architect: tek iş; developer: gövdesiz, her yüzeyde) |
| Prompt şablonu | Kart sınıfı, toplantı kararı yeter | 4-0 |
| Seçilen şablon | Metnin sonuna eklenir | 4-0 |
| 019 | Daraltılmış kabul | 4-0 |
| Kanalda önerilen seçenek | Claude Code'un kendi kanalı, önce deneme | 4-0 |
| Yeni plan | Evet (M17) | 4-0 |
| Yeni FEAT | Hayır, hikâye yeter | 3-1 (product-manager: palet ve şablon için birer tane) |

Üçüncü tura gerek kalmadı: link önizlemedeki ayrılık yalnız işin bölünmesi, geri alması ucuz.

## Sonuç

**İnsan kararı**

- QA kalınca iş kendiliğinden dönsün mü → [[HD-022]], karar verildi (2026-12-27): evet, en çok 1 kez. İş: [[JOB-165]].
- Telegram gibi bir kanaldan yazılabilsin mi → [[HD-023]], karar verildi (2026-12-27): evet, kendi köprümüzle. Özellik: [[FEAT-015]], işler: [[JOB-175]], [[JOB-176]]. Kanalın yetkisi: [[HD-024]], hepsi (iş başlatma, izin, karar, merge).

**Karar verilenler:** [[MD-042]], [[MD-043]], [[MD-044]], [[MD-045]], [[MD-046]]

**Fikirler** (plan: [[PLAN-021]])

| Fikir | Sonuç | Kartlar |
|---|---|---|
| [[IDEA-021]], [[IDEA-007]] | Kabul; otomatik dönüş en çok 1 kez, otomatik merge yok | [[STORY-018]], [[JOB-164]], [[JOB-165]] |
| [[IDEA-023]], [[IDEA-018]] | Kabul, birleşti | [[STORY-019]], [[JOB-166]], [[JOB-167]] |
| [[IDEA-024]] | Kabul | [[STORY-020]], [[JOB-168]], [[JOB-169]] |
| [[IDEA-020]] | Kabul, daraltıldı | [[STORY-021]], [[JOB-170]], [[JOB-171]] |
| [[IDEA-019]] | Kabul, daraltıldı | [[JOB-172]] |
| [[IDEA-022]] | Kabul (insan kararı) | [[HD-023]], [[FEAT-015]] |

Toplantıda çıkan ek iş: [[JOB-163]], QA'da kalmışken merge edilen işler.

**Varsayımlar:** "sekme" panel sayfası, "global" proje geneli diye okundu. Yanlışsa [[MD-043]] ya da [[MD-045]]'e itiraz edilebilir.

**Doğrulanmadı**

- Panel açılmadı, test çalıştırılmadı; bulgular koddan ve kartlardan.
- [[JOB-100]], [[JOB-106]] ve [[JOB-139]]'daki sorunların sürüp sürmediği: [[JOB-163]]'ün adımı.
- Claude Code kanalının panel oturumuyla çalıştığı.
