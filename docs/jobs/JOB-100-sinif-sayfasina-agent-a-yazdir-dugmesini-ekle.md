---
title: Sınıf sayfasına Agent'a yazdır düğmesini ekle
status: done
created: 2026-12-24
plan: PLAN-017
story: STORY-013
---

Kapsam: [[MD-030]].

## Yapılacaklar

1. Prompt'u kuran saf fonksiyon, `web/src/agents/writePrompt.ts` örneğindeki gibi: `/of-card`, sınıfın yolu, sınıfın `index.md`'sini okuma talimatı. Skill kurulu değilse de `index.md` yol gösterir.
2. Sınıf sayfasında (`CardClassPage.tsx`) "Yeni kart"ın yanına "Agent'a yazdır"; var olan `StartDialog`'u bu prompt'la (`initialPrompt`) açar. Yeni endpoint yok.
3. Başlayınca oturum sayfasına git.
4. TR / EN metinler, `docs/spec.md`.

**Karar verilecek:** Toplantılar ve karar sınıfları gibi rollü sınıflarda düğme olsun mu; Toplantılar'ın birincil eylemi "Toplantı başlat" ([[MD-024]]). Önerilen: rollü sınıflarda gösterme.

**Bilinen:** kart ana klasörde commit'siz oluşur; `card new` komutu izin sorusu çıkarabilir; her kart bir oturum harcar.

**Doğrulama:** prompt fonksiyonuna test; [[STORY-013]] ölçütleri tarayıcıda, gerçek bir oturumla bir kart açtırarak.

- panel: todo → doing · work.start · 2026-12-24 20:25

## Sonuç

Kod `of/JOB-100` worktree'sinde, commit'siz. Rollü sınıf kararı: [[AD-015]].

- Denendi: typecheck, build, 5 yeni test. Geçici bir projede bu prompt panel API'siyle gerçek oturuma verildi (haiku); agent geçerli bir IDEA kartı açtı.
- Tam testte 804/805: `cards-api.test.ts`'teki dosya izleme testi sandbox'ta `EMFILE` veriyor, değişikliksiz kodda da aynı.
- **Kalan:** tarayıcı denemesi. Sandbox Chromium'u açtırmıyor. Bakılacaklar: dialog'da "İstek:" satırı kaydırmadan görünüyor mu, başlatınca oturum sayfası açılıyor mu, kart yenilemeden listeye düşüyor mu, "Yeni kart" aynı mı.

## QA (2026-12-24)

**QA: kaldı.** Akış uçtan uca çalışıyor; dialog açılınca isteğin yazılacağı yer yanlış.

**Sorun 1: hemen yazılan istek prompt'un başına giriyor.**
- Adımlar: Fikirler → "Agent'a yazdır" → tıklamadan `karanlik tema` yaz.
- Olan: odak mesaj kutusunda ama imleç 0'da; metin `karanlik temadocs/ideas sınıfında yeni bir kart aç…` oluyor, "İstek:" boş kalıyor.
- Olması gereken: imleç sonda, metin `İstek: karanlik tema`.

**Sorun 2: "İstek:" satırı her zaman görünmüyor.**
- Adımlar: aynı dialog'u EN dilinde (1228px) ya da TR'de 390px genişlikte aç.
- Olan: kutu 99px, metin EN'de 116px, 390px'te 150px; son satır kaydırmanın altında. TR masaüstünde sığıyor.
- Olması gereken: istek satırı kaydırmadan görünsün.

Öneri: `StartDialog` açılınca imleci metnin sonuna koyup kutuyu sona kaydırmak ikisini de çözer. `StartDialog` ortak: oturum başlatma, devam ettirme ve karar bildirimi de bakılmalı.

**[[STORY-013]] ölçütleri**

| Ölçüt | Sonuç |
|---|---|
| Düğme "Yeni kart"ın yanında | Geçti; Fikirler ve İşler'de var, Toplantılar ve İnsan kararları'nda yok ([[AD-015]]) |
| Dialog hazır prompt'la açılır, istek eklenir, düzenlenir | **Kaldı** (sorun 1 ve 2); son satıra tıklayıp yazınca doğru gidiyor |
| Oturum ana klasörde açılır, sayfasına gidilir, orada yanıtlanır | Geçti |
| Kart yenilemeden listede | Geçti |
| "Yeni kart" formu aynı | Geçti; düğme ve sidebar'daki `+` formu açıyor, kart oluşuyor |

Boş mesajla Başlat: dialog açık kalıyor, hata gösteriyor.

**Nasıl denendi:** derlenmiş panel, geçici proje, gerçek tarayıcı (BrowserOS neo). `claude` yerine kartı gerçek `card new` ile açan bir taklit kullanıldı; sandbox dosya izlemeyi vermediği için o da taklit edildi (yoklama). Gerçek oturumla deneme tekrarlanmadı, yukarıdaki geliştirici denemesine dayanıyor.
Typecheck ve build temiz, testler 807/808; kalan bilinen `cards-api.test.ts` dosya izleme testi (`EMFILE`).

**Kapsam dışı notlar:** bu düğmeyle açılan oturumların başlığı prompt'un ilk cümlesi, yani aynı sınıfta hepsi aynı görünüyor. Sınıf sayfası 390px'te yana taşıyor (557px); düğme gizlenince de aynı.

- panel: review → done · work.merge · 2026-12-24 21:25
