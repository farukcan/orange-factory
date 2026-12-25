---
title: Yeni kart formunun alanlarında ⌘S ile kartı oluştur
status: done
created: 2026-12-25
---

[[JOB-112]] QA'inde bulundu; o işin kapsamı dışında.

**Adımlar:** yeni kart dialog'u → başlık alanı → bir şey yaz → imleç alandayken ⌘S / Ctrl+S.

**Olan:** kart oluşmaz; tuş engellenmez (`defaultPrevented = false`), tarayıcının "sayfayı kaydet" penceresi açılır.

**Olması gereken:** gövdede olduğu gibi kartı oluşturur; tarayıcı penceresi açılmaz.

**Yer:** `web/src/cards/NewCardDialog.tsx`. Ortak `onSaveKey` (`web/src/files/save-key.ts`, [[JOB-112]] ile gelir) kullanılabilir.

**Doğrulama:** metin, sayı ve liste alanında yazıp kutudan çıkmadan ⌘S: kart oluşur, yazılan değer dosyada.

- panel: todo → doing · work.start · 2026-12-25 21:20

**Yapılan:** alanlar ortak `onSaveKey`'i kullanıyor; kart, kutuda son yazılanla oluşuyor. `docs/spec.md` güncel.

**Denendi** (gerçek panel, geçici klon): metin, sayı ve liste alanında kutudan çıkmadan ⌘S / Ctrl+S → kart oluştu, değer dosyada,
tarayıcı kısayolu engellendi. Art arda iki ⌘S tek kart açtı. Bozuk sayı ve boş başlıkta kart oluşmadı, odak hatalı alana gitti.

QA: geçti

Diff (`6f2fcd8`) kabul kriterini karşılıyor. Gerçek panelde (geçici klon, deneme sınıfı) doğrulandı; değerler dosyadan kontrol edildi:

- Kutudan çıkmadan ⌘S: metin, sayı, metin listesi, sayı listesi kutularında kart oluştu, değer dosyada. `select`, checkbox, tarih ve
  gövdede de oluştu. Başlıkta Ctrl+S de çalıştı.
- Sınır durumları: boş / yalnız boşluk başlık ve bozuk sayı / sayı listesi → kart yok, odak hatalı alanda, düzeltip ⌘S ile oluştu;
  art arda üç ⌘S → tek kart; istek başarısız (`fetch` taklidi) → hata dialog'da, ikinci ⌘S ile oluştu; 50.000 karakter tam yazıldı;
  boşaltılan liste dosyaya girmedi; sonradan eklenen liste öğesi girdi.
- `typecheck` temiz. `vitest`: 942/944; kalan 2'si bilinen sandbox hatası (`port`, `cards-api` dosya izleme).
- Yeni test eklenmedi: tuş davranışını `test/save-key.test.ts` kapsıyor; dialog bağlantısı için projede DOM test ortamı yok.

Kapsam dışı: odak bir alanda değilken (liste / sayı kutusunda Enter sonrası, düğmede) ⌘S tarayıcı penceresini açıyor → [[JOB-126]].

- panel: review → done · work.merge · 2026-12-25 21:32
