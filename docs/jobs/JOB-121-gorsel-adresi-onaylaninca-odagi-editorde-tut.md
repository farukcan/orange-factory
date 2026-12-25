---
title: Görsel adresi onaylanınca odağı editörde tut
status: done
created: 2026-12-25
story: STORY-008
---

[[JOB-104]] QA'inde bulundu. Enter'daki hali ondan önce de vardı; ⌘S'teki hali [[JOB-104]] ile geldi.

**Tekrar:** görsel editörde, içinde boş `![]()` olan dosyada kutuya `a.png` yaz, Enter'a bas, sonra ⌘S'e bas.

- **Olan:** kutu kalkınca odak `body`'ye düşer. ⌘S editöre ulaşmaz: dosya kaydedilmez, tarayıcının kendi "sayfayı kaydet"i açılır. "Kaydedilmemiş" görünmeye devam eder. Kutudayken ⌘S ilk seferde kaydeder, ama odak yine düşer ve ikinci ⌘S aynı şekilde boşa gider.
- **Olması gereken:** odak editörde kalır; ⌘S kaydeder.

Kutu: `web/src/files/visual/address-input.ts`; ⌘S'i dinleyen: `web/src/files/VisualBody.tsx`. jsdom'da gerçek component'lerle görüldü, gerçek tarayıcıda denenmedi.

**Doğrulama:** aynı adımlar; ⌘S'ten sonra dosyada `![](a.png)` var. Kutudayken art arda iki ⌘S'te tarayıcının penceresi açılmaz.

- panel: todo → doing · work.start · 2026-12-25 19:49

## Sonuç

- Kutudaki adres onaylanınca (Enter, "Tamam", ⌘S) odak editöre geçer, imleç görselden sonraki metne gelir. Hemen arkadaki görsel seçilmez: seçilseydi basılan ilk harf onu silerdi.
- Odak kutuda değilse (ör. "Kaydet" düğmesi, başka bir boş kutu) odak da imleç de yerinde kalır.
- Gerçek Chromium'da (`VisualBody` + Milkdown, sahte kayıt) denendi: Enter → ⌘S `![](a.png)` yazar; kutudayken iki ⌘S'i de editör yakalar, tarayıcıya kalmaz; "Tamam" → ⌘S yazar. jsdom'da aynı adımlar düzeltmeden önce kırmızı, sonra yeşil.
- Kalıcı test: `test/address-input.test.ts`. Typecheck temiz. Tüm testlerde 2 kırmızı, ikisi de sandbox'ta önceden bilinen: `cards-api.test.ts` (`EMFILE`), `card-work.test.ts` (CLI).
- **Denenmedi:** tam panelde gerçek dosyaya kayıt, Safari ve Firefox.

## QA

QA: geçti

Commit'lenmemiş fark kontrol edildi (`address-input.ts`, `address-input.test.ts`). Gerçek panelde, geçici bir projede, Chromium ile denendi; dosyalar diskten okundu.

- Kartın adımları (yalnız `![]()`, Enter → ⌘S): dosyada `![](a.png)`, odak editörde. ✓
- Kutudayken art arda iki ⌘S: ikisi de yakalandı (`preventDefault`), dosya kaydedildi. ✓
- "Tamam" → ⌘S: yakalandı, kaydedildi. ✓
- Ortadaki görsel, inline görsel, arkasında başka görsel: imleç sonraki metinde; basılan harf görseli silmedi. ✓
- Typecheck temiz; 922 testten 920 yeşil. 2 kırmızı ve 1 `EMFILE` hatası sandbox'tan (`cards-api.test.ts`, `card-work.test.ts`).

**Not (engel değil):** görselin hemen arkasında mermaid bloğu varsa imleç diyagramın koduna girer, diyagram koda döner ve basılan harf koda yazılır (`Xgraph TD; A-->B` → diyagram hatası). Görünür ve geri alınabilir. İstenirse imlecin kod bloklarını atlaması ayrı bir iş olur.

**Denenmedi:** Safari ve Firefox.

- panel: review → done · work.merge · 2026-12-25 21:17
