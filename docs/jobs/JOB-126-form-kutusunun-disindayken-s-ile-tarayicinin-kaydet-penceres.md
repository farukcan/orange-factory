---
title: Form kutusunun dışındayken ⌘S ile tarayıcının kaydet penceresini açtırma
status: done
created: 2026-12-25
---

[[JOB-125]] QA'inde bulundu; o işin kapsamı dışında (orada kriter "imleç alandayken").

**Adımlar:**
1. Yeni kart dialog'u → başlık yaz → liste ya da sayı kutusuna yaz → Enter (kutu değeri uygular, odak kutudan çıkar) → ⌘S.
2. Ya da: odak Vazgeç / Oluştur düğmesindeyken ⌘S.

**Olan:** kart oluşmaz; tuş engellenmez (`defaultPrevented = false`), tarayıcının "sayfayı kaydet" penceresi açılır.

**Olması gereken:** dialog açıkken ⌘S / Ctrl+S odak neredeyse orada kartı oluşturur; tarayıcı penceresi açılmaz.

**Yer:** `web/src/cards/NewCardDialog.tsx` (`onSaveKey` yalnız `.field-grid`'de dinliyor), `web/src/cards/OnBlur.tsx` (Enter → `blur`).
Kart detayında (`CardForm.tsx`) aynı yapı var; orada tarayıcıda denenmedi.

**Doğrulama:** iki adımda da ⌘S tarayıcı penceresini açmaz; yazılan değer kartta.

- panel: todo → doing · work.start · 2026-12-25 21:44

## Sonuç

Commit'lenmedi, Merge commit'ler. ⌘S / Ctrl+S artık odak neredeyse orada çalışır: yeni kart dialog'unda kartı oluşturur, kart detayında
(agent ve skill formu da aynı `CardForm`) kaydeder. Dinleyici `.field-grid`'den `document`'e taşındı: `web/src/files/useSaveKey.ts`,
karar `save-key.ts` → `onFormSaveKey`. `docs/spec.md` güncel.

- "Kaydedilmemiş değişiklikler" sorusu açıkken ⌘S kart oluşturmaz, tarayıcı penceresini de açtırmaz.
- Kart detayının üstünde başka bir dialog (sil gibi) açıkken ⌘S arkadaki kartı kaydetmez; tuş önceki gibi tarayıcıya kalır.

**Doğrulandı** (gerçek bileşenler jsdom'da, istek taklit, gövde editörü yok): liste / sayı kutusunda Enter sonrası, odak Vazgeç ve
Oluştur'dayken, kutudan çıkmadan → tuş engellendi, tek istek gitti, yazılan değer istekte. Kart detayında Enter sonrası, form dışındaki
düğmede ve kutudan çıkmadan da öyle. Enter ve düğme senaryoları eski kodda kalıyor. Typecheck temiz; `vitest` 952/953, kalan bilinen
sandbox hatası (`cards-api` dosya izleme, EMFILE). `test/save-key.test.ts`'e 4 test eklendi.

**Denenmedi:** gerçek tarayıcı (sandbox headless Chromium'u açtırmadı). QA'de bakılacak: iki adım, gövde editörlerinde (Editör, Kaynak)
⌘S'in tek kart / tek kayıt yapması.

**Kapsam dışı:** Dosyalar'ın özellik satırlarında (`PropertyRows.tsx`) kısayol hâlâ yalnız satırlar odaktayken dinleniyor; Enter sonrası aynı sorun beklenir, denenmedi.

## QA

QA: geçti

- İki kriter de sağlanıyor: ⌘S tarayıcıya kalmıyor, yazılan değer istekte. Yeni kart dialog'u: Enter sonrası, Vazgeç / Oluştur
  odaktayken, kutudan çıkmadan, görsel gövde odaktayken → tek istek.
- Kenarlar: 5000 öğeli liste ve üst üste basış → tek istek; boş form → istek yok, odak hatalı alanda; istek düşünce hata görünür,
  ikinci ⌘S yeniden dener; "kaydedilmemiş" sorusu açıkken kart oluşmaz. Kart detayında dört odak durumunda tek ve güncel kayıt.
- Yöntem: gerçek bileşenler jsdom'da geçici bir testle (repoda değil, `jsdom` bağımlılık değil); 14/14 geçti, eski kodda 9'u kalıyor.
  `typecheck` temiz; `vitest` 952/953 (kalan `cards-api` dosya izleme, sandbox EMFILE).
- Monaco (Kaynak) tuşu `preventDefault` + `stopPropagation` ile yutuyor (kaynaktan), görsel gövde `preventDefault` ediyor: çift kayıt yok.
- **Denenmedi:** gerçek tarayıcı (sandbox headless Chromium'u açtırmıyor; Playwright MCP `--headless`'sız, pencere açardı).
  Merge'de elle 1 dk: iki adım + Editör ve Kaynak gövdesinde ⌘S.
- Not (hata sayılmadı): kart detayında sil gibi bir dialog açıkken ⌘S tarayıcı penceresini açar (eskisi gibi).
- Kapsam dışı: [[JOB-128]] (özellik satırları, Ham sekmesi).

- panel: review → done · work.merge · 2026-12-25 21:54
