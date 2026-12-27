---
title: Ekle, ara, mesaj eki ve sil düğmelerine ikon koy
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-038]]. Toplantı: [[MTG-010]].

**Yapılacak**
- Sidebar'daki `+` → `Plus`; arama kutuları → `Search`; "Dosya ekle" → `Paperclip`; kart, dosya ve benzeri silme düğmeleri → `Trash2`, metniyle birlikte.
- `lucide-react`'ten adlı import; `DynamicIcon` yalnız kart sınıflarında kalsın.
- Menü sayfalarına, sekmelere, Git'in metinli düğmelerine ikon ekleme.

**Kabul**
- [x] İkonlar 14px ve `aria-hidden`; yalnız ikonlu düğmenin `aria-label`'ı ve `title`'ı var.
- [x] Build çıktısının boyutu önce/sonra buraya yazılır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 02:53

**Sonuç** (`of/JOB-156` worktree'si, commit edilmedi)

Silme sayılan düğmeler ve dışarıda kalanlar: [[AD-033]].

| `npm run build` çıktısı | Önce (bayt) | Sonra (bayt) | Fark |
|---|---|---|---|
| `dist/web` toplam | 14.635.643 | 14.636.072 | +429 |
| `index-*.js` | 774.725 | 775.807 | +1.082 |
| `index-*.js` (gzip -9) | 223.109 | 223.514 | +405 |
| `index-*.css` | 52.417 | 52.669 | +252 |

- Typecheck ve build temiz. Test: 1242/1243; düşen test sandbox'taki `EMFILE` dosya izleme hatası.
- Ekran: geçici klonda TR ve EN, açık ve koyu, 1440×900 ve 390×844. İkonlar 14px ve `aria-hidden`; sayfa taşma değerleri önce/sonra aynı.
- Sandbox headless Chromium'u açtırmadı; kontrol BrowserOS neo'nun arka plan sekmesinde yapıldı. Görüntüler dosya olarak saklanmadı; matrisin yalnız birkaç görüntüsüne gözle bakıldı, kalanı DOM ölçümü.

QA: geçti

- **Diff:** kapsamdaki `+`, üç arama kutusu, "Dosya ekle" ve üç silme düğmesi ([[AD-033]]) ikon almış. İkonlar adlı import; `DynamicIcon` yalnız `ClassIcon`'da. Menü, sekme ve Git düğmelerine ikon eklenmemiş.
- **Ekran (geçici klon, önce/sonra):** TR ve EN, açık ve koyu, 1440×900 ve 390×844'te Oturumlar, yeni oturum dialog'u, kart, Akış ve Dosyalar ölçüldü. Ölçülen ikonlar 14px ve `aria-hidden`; sayfa yatay taşması 0; arama kutusu ve düğme yükseklikleri aynı. Sidebar `+` ortalı, `aria-label` = `title`; "Özelliği sil" de öyle.
- **Build:** yeniden derlendi; sonra değerleri tablodakiyle aynı, önce değerleri aynı ya da toplamda 14 bayt farklı.
- **Test:** typecheck temiz; 1242/1243 (düşen: sandbox `EMFILE`). `test/icon-buttons.test.ts` eklendi (2/2): sidebar düğmesinin adı ve arama ikonunun `aria-hidden`'ı.
- **Not (hata sayılmadı):** Akış tablosu "Sil" ikonu yüzünden 22px genişliyor (TR 1360 → 1382); tablo önce de yatay kayıyordu, [[JOB-153]] sığdıracak ve bu 22px'i de hesaba katmalı.
- **Kapsam dışı:** 390px'te özellik satırında değer alanı dar → [[JOB-158]].
- Değişiklikler hâlâ commit edilmemiş (yeni test dahil).

- panel: review → done · work.merge · 2026-12-27 15:09
