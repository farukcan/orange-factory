---
title: Kart formunun kaynak editöründe CRLF dosyanın satır sonlarını koru
status: done
created: 2026-12-24
plan: PLAN-016
---

[[JOB-091]] QA'inde bulundu. [[JOB-091]]'in görsel editörde giderdiği sorunun kaynak editördeki hali; eskiden beri var.

**Tekrar:** satır sonları CRLF olan, gövdesi boş kartı (`---\r\ntitle: a\r\n---\r\n`) aç. Kart formunda gövdeyi "Kaynak" modunda düzenle: iki paragraf yaz, kaydet.
Gövde sonunda satır sonu olmayan tek satır (`hi`) iken ve dosya kapanıştaki `---` ile biterken de olur.

- **Olan:** `---\r\ntitle: a\r\n---\r\nhi\n\nnew\n\nblock`. Eklenen satırlar LF olur, dosyada satır sonları karışır.
- **Olması gereken:** CRLF dosya CRLF kalır.

**Neden:** `BodyEditor`, Monaco'ya yalnız gövdeyi veriyor. İçinde satır sonu olmayan metinde Monaco işletim sisteminin satır sonunu kullanır (macOS'ta LF).
Dosyanın satır sonu `BodyEditor`'a `eol` prop'u olarak zaten geliyor; `CodeEditor`'a inmiyor.

Dosyanın tamamını açan kaynak editörler (Dosyalar sayfası, kartın "Ham" sekmesi) etkilenmez: frontmatter'ın satır sonunu görürler. İçerik kaybı yok, öncelik düşük.

**Doğrulama:** üç örnekte de kaydedilen dosyada yalnız `\r\n` var; LF kart LF kalır.

**Yapıldı:** `CodeEditor` dosyanın satır sonunu `eol` prop'uyla alır; metin tek satırsa modele onu verir. Kendi satır sonu olan metinde davranış değişmedi.

- Headless tarayıcıda, gerçek panelde denendi (boş gövde, `hi`, `---` ile biten): eski kodda üçü de karışıyor, yenisinde yalnız `\r\n` var. LF kart LF kaldı.
- Otomatik test yok: Monaco tarayıcı ister, projede DOM test ortamı yok.

- panel: todo → doing · work.start · 2026-12-25 01:31

**QA: geçti** (2026-12-25)

Commit edilmemiş diff, gerçek panelde ve headless tarayıcıda denendi; aynı senaryolar değişiklikten önceki kodda da çalıştırıldı.

| Senaryo (kaynak modunda yaz, kaydet) | Önce | Sonra |
|---|---|---|
| CRLF; boş gövde, `hi`, `---` ile biten | karışık | yalnız `\r\n` |
| LF; aynı üç örnek | yalnız `\n` | yalnız `\n` |
| CRLF `hi`: iki kez kaydet, önizlemeye gidip dön, LF'li metin yapıştır | karışık | yalnız `\r\n` |
| CRLF: çok satırlı gövde, gövdeyi silip yeniden yaz, görselden kaynağa geç | yalnız `\r\n` | yalnız `\r\n` |

- Yazılanı geri alınca form yine "kaydedilmemiş değişiklik yok" durumunda; sayfada JS hatası yok.
- Frontmatter'ı CRLF, gövdesi LF olan (zaten karışık) dosya olduğu gibi kalır; eskiden de öyleydi.
- Typecheck ve build temiz. Testler 870/871: `cards-api` içindeki dosya izleme testi QA sandbox'ında `EMFILE` ile kalıyor, değişiklikten önceki kodda da aynı.
- Otomatik test eklenmedi: Monaco tarayıcı ister, projede DOM test ortamı yok.
- Denenmedi: Dosyalar sayfası, yedek önizlemesi ve yeni kart penceresi (yalnız kod okundu); Windows.

- panel: review → done · work.merge · 2026-12-25 03:21
