---
title: Özellik satırlarında ve Ham sekmesinde odak dışarıdayken ⌘S ile kaydet
status: done
created: 2026-12-25
---

[[JOB-126]] QA'inde kapsam dışı kaldı (JOB-126 yalnız form sekmesi ve yeni kart dialog'u). Koddan okundu, tarayıcıda denenmedi.

**Adımlar:**
1. Dosyalar'da frontmatter'lı bir `.md` (Editör modu) → özellik satırlarında sayı ya da liste kutusuna yaz → Enter → ⌘S.
2. Kart detayında "Ham" sekmesi → bir şey yaz → odağı editörün dışına al (sekme düğmesi, boş alan) → ⌘S.

**Olan (beklenen):** kaydetmez; tarayıcının "sayfayı kaydet" penceresi açılır.

**Olması gereken:** dosya / kart kaydedilir, tarayıcı penceresi açılmaz.

**Yer:** `web/src/files/PropertyRows.tsx` (`onSaveKey` yalnız `section`'da), Ham sekmesinde tek dinleyici Monaco'nunki
(`web/src/files/CodeEditor.tsx`). `web/src/files/useSaveKey.ts` kullanılabilir.

**Doğrulama:** iki adımda da ⌘S tek kez kaydeder.

- panel: todo → doing · work.start · 2026-12-26 00:24

## Sonuç

Commit'lenmedi, Merge commit'ler. ⌘S / Ctrl+S Dosyalar'da (Editör, Önizleme, Kaynak) ve Ham sekmesinde (kart, agent, skill) odak neredeyse
orada kaydeder. `FileBody.tsx` ve `VisualFile.tsx` var olan `useSaveKey`'i kullanıyor; `PropertyRows.tsx`'in kendi dinleyicisi ve `onSave`'i
kalktı. `docs/spec.md` güncel.

**Doğrulandı** (gerçek `FileViewer` ve `CardDetail` jsdom'da, editörler ve istek taklit; geçici test, repoda değil): sayı ve liste kutusunda
Enter sonrası, kutudan çıkmadan, odak gövdedeyken; Kaynak'ta odak dışarıda ve editörde; Ham'da odak sekme düğmesinde ve boşta → tuş
engellendi, tek istek gitti, yazılan değer istekte. 6/6 geçti, eski kodda 4'ü kalıyor. Typecheck ve build temiz; `vitest` 952/953, kalan
bilinen sandbox hatası (`cards-api` dosya izleme, EMFILE). İlk koşuda bir test daha kaldı, adına bakılmadı; sonraki iki koşuda geçti.

**Denenmedi:** gerçek tarayıcı, gerçek Monaco ve Milkdown (sandbox headless Chromium'u açtırmıyor). QA'de bakılacak: iki adım.

**Kapsam dışı:** yedek gösterildikten sonra kaynak editöründe ⌘S'in kaydetmemesi, [[JOB-130]].

## QA

QA: geçti

- İki adım da geçti: odak nerede olursa olsun tek istek gidiyor, tuş engelleniyor, yazılan değer diske yazılıyor. Yukarıdaki "Denenmedi" kapandı.
- Gerçek headless Chromium, build edilmiş panel, geçici proje, gerçek Monaco ve Milkdown: 33/33. Kapsam: sayı ve liste kutusu (Enter'lı ve
  Enter'sız), Milkdown, Kaynak, Önizleme, Monaco bul kutusu, markdown olmayan dosya, kart / agent / skill Ham ve ardından Form, temiz dosya
  (istek yok), offline (tek istek, hata görünüyor, sonra tekrar kaydediyor), art arda iki basış (tek istek).
- Onay penceresi açıkken kaydetmiyor ve tuşu tarayıcıya bırakıyor; JOB-126'daki sayfa formu davranışıyla aynı.
- Test eklendi: `test/file-save-key.test.ts` (`FileBody` ve `VisualFile` tuşa bağlı mı; temiz ya da meşgulken istek yok). Yalnız bağlantıyı
  dener, DOM olayını değil. Commit'lenmedi, Merge commit'ler.
- Typecheck ve build temiz; `vitest` 952/953 (yeni testten önce), kalan `cards-api` dosya izleme (sandbox, EMFILE).
- Not: betik Monaco'ya yazıp hiç beklemeden tuşa basınca ilk basışta istek gitmediği oldu; yazıdan sonra beklenince hiç olmadı. Headless
  girdi gecikmesine yordum, kesin kanıtlamadım; Monaco'nun kendi ⌘S yolu bu işte değişmedi.

- panel: review → done · work.merge · 2026-12-26 00:38
