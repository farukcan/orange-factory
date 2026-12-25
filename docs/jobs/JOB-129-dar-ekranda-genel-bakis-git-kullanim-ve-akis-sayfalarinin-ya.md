---
title: Dar ekranda Genel bakış, Git, Kullanım ve Akış sayfalarının yatay taşmasını gider
status: done
created: 2026-12-25
---

[[JOB-127]] QA'sında görüldü; o işin kapsamı yalnız Dosyalar ve kart detayıydı.

## Adımlar

Pencereyi 390×844 yap, sırayla Genel bakış, Git, Kullanım, Akış sayfalarını aç.

## Olan

`document.scrollWidth - clientWidth` (Chromium, atılabilir proje):

| Sayfa | Taşma | Taşan öğe |
|---|---|---|
| Genel bakış | 800px | boşluksuz uzun kelime içeren kart başlığı (`span`) |
| Git | 30px | "soldan bir dosya seç" boş durum kutusu |
| Kullanım | 133px | iki `table` |
| Akış | 118px | sınıf düğmeleri ve aşama tablosu |

320px'te Kararlar (34px) ve Agent & Skill (13px) de taşıyor. Genel bakış 700px (490px) ve 761px'te (677px) de taşıyor.

## Olması gereken

Sayfa yatay kaymaz; geniş tablo kendi kutusunda kayar, uzun kelime kırılır.

## Doğrulama

Headless tarayıcıda 320, 390, 700px'te dört sayfa.

- panel: todo → doing · work.start · 2026-12-26 00:24

## Sonuç

- **Tablolar** (Kullanım, Kararlar, Agent & Skill) kendi kutusunda kayar (`.table-scroll`).
- **Uzun kelime** kart bağlantısında, karar formunda, hata listesinde ve Git diff panelinde kırılır; tablo içindeki kart başlığı kırılmaz, tablo kayar.
- **Akış / sekmeler:** sığmayan sekme alt satıra geçer (Kararlar da aynı bileşen).
- **Git** 1100px ve altında tek sütun: liste üstte, diff altta. Dosya ya da commit seçilince sayfa diff'e kayar ([[JOB-127]]'deki Dosyalar davranışı, ortak `useShowPicked`). "Soldan seç" metinleri yönsüz oldu.
- **Sayı hücreleri:** Kullanım'daki dört hücre 1100px altında iki, 760px altında tek sütun; Genel bakış'taki üç hücre 760px altında tek sütun. Büyük tutarlar komşu hücreye ve sayfa dışına taşıyordu.

**Ölçüm** (`scrollWidth - clientWidth`, 140 harflik tek kelimeli kart, oturum, dosya ve commit adlarıyla):

| Sayfa | Önce 320 / 390 / 700 | Şimdi |
|---|---|---|
| Genel bakış | 982 / 912 / 602 | 0 |
| Git (Değişiklikler, dosya seçilmemiş) | 59 / 31 / 0 | 0 |
| Git (commit açık) | 289 / 261 / 29 | 0 |
| Kullanım | 1196 / 1126 / 816 | 0 |
| Akış | 174 / 104 / 0 | 0 |
| Kararlar (dört sekmenin en kötüsü) | 1179 / 1109 / 799 | 0 |
| Agent & Skill | 29 / 0 / 0 | 0 |

761, 1000 ve 1280px'te de 0. İngilizce ve Türkçe arayüzde ölçüldü (Türkçe yalnız 320, 390, 700).

**Doğrulama:** gerçek panel, atılabilir proje, headless Chromium. Dosyalar'da seçince kayma 390px'te sürüyor, 1280px'te sayfa kaymıyor. Typecheck ve build temiz; testler 952/953, kalan `cards-api` (sandbox: `EMFILE`). Yeni otomatik test yok: yerleşim ölçümü ister, projede tarayıcı testi düzeni yok.

**İnceleyen için:**

- Değişiklik commit'lenmedi.
- Geçmiş'te zaten açık commit'e tekrar tıklamak sayfayı kaydırmaz.
- Oturumlar sayfası hâlâ taşıyor: [[JOB-131]].
- **Denenmedi:** Safari, Firefox, dokunmatik; izin bekleyen ya da canlı oturumlu Genel bakış.

## QA (2026-12-26)

Gerçek panel, atılabilir proje ve sahte `HOME`, headless Chromium; 140 harflik tek kelimeli kart, agent, dosya, branch, commit, oturum ve model adları, 600 harflik diff satırı.

- **Kriter, sayfa yatay kaymaz** (Genel bakış, Git, Kullanım, Akış; 320 / 390 / 700px): taşma 0. Kararlar ve Agent & Skill de 0. Git'te dosya ve commit açıkken, Akış ve Kararlar'da her sekmede 0. İngilizce ve Türkçe arayüzde aynı.
- **Kriter, geniş tablo kendi kutusunda kayar, uzun kelime kırılır:** geçti (ölçüm ve ekran görüntüsü).
- 761, 1101, 1280px: taşma 0 (tek istisna aşağıda). 1100px altında dosya/commit seçince sayfa diff'e kayıyor, üstünde kaymıyor.
- Typecheck ve build temiz; testler 952/953, kalan `cards-api` sandbox'ın `EMFILE` hatası. Yeni otomatik test eklenmedi: yerleşim ölçümü tarayıcı ister, projede o düzen yok.

**Not (kalma sebebi değil):** Kullanım'da sayı hücreleri çok büyük tutarlarda dar kalıyor. 99.999,99 $ ve üstünde 1101px'te rakam hücre iç boşluğuna taşıyor (sayfa kaymıyor). Yaklaşık 1 milyar $ gibi gerçek dışı bir tutarda sayfa 761 / 1101 / 1280px'te 17 / 48 / 3px kayıyor. Kriterdeki genişliklerin dışında.

**Merge öncesi:** değişiklik hâlâ commit'lenmemiş; `web/src/files/useShowPicked.ts` untracked, commit'e eklenmeli.

**Denenmedi:** Safari, Firefox, dokunmatik, izin bekleyen ya da canlı oturum.

QA: geçti

- panel: review → done · work.merge · 2026-12-26 00:40
