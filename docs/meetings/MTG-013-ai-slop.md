---
title: AI Slop
status: done
created: 2026-12-31
participants:
  - designer
  - product-manager
max_rounds: 3
session: 5259d866-8884-4f72-8ecd-80f01184baa6
---

Panel UI/UX tasarımın AI-Slop gibi gözükmesini engellemek için toplantı yapın

**Hazırlık (moderatör):** HEAD (`86eb255`) geçici bir kopyada derlendi, 20 ekran headless çekildi: açık temada 13 sayfa, koyuda 5, 390px'te 2. Arayüz İngilizce, kopyada oturum yok. Üçü burada:

![Genel bakış](/docs/assets/mtg-013-acik-genel.png)

![Akış](/docs/assets/mtg-013-acik-akis.png)

![Agent & Skill, koyu tema](/docs/assets/mtg-013-koyu-agentlar.png)

Ölçüm (açık tema, 1440px, sidebar dahil; görünen metin öğesi sayısı):

| Sayfa | Metin öğesi | Büyük harfli | 12px altı |
|---|---|---|---|
| Genel bakış | 132 | 67 | 93 |
| Kart | 128 | 76 | 93 |
| Akış | 110 | 92 | 96 |
| Agent & Skill | 135 | 87 | 108 |
| Harcama | 88 | 71 | 71 |

## Tutanak

### Tur 1

**designer:** kesin yasağı bozan koyu temadaki turuncu sol şerit ilk sırada. Slogan başlık, `01 /`, renkli nokta, harf kutusu, `Sparkles`, gradient zemin ve boş durumdaki tarama slop. Mono font, kare köşe, turuncu ve 1px ızgara kimlik. ALL CAPS slop: yalnız tablo başlığı ve alan etiketinde kalsın; en küçük yazı 12px olsun. Korumak için CSS'i okuyan tek test ve kısa bir "Görsel dil" bilgi kartı. 20 görüntünün 11'ine baktı.

**product-manager:** önce kullanıcıya değen: Agent & Skill tablosu bozuk (kesilen satır sızıyor), slogan başlık bilgi vermiyor, Genel bakış'taki harcama kutuları Harcama'nın kopyası, Akış'ta paragraf açıklama. Üç iş yeter. Büyük harf ve 11px'i topluca değiştirmek her ekranı yeniden denetir, şimdi yapılmasın. Korumak için MD-041'in yerine geçen yasak listesi, tek test ve CLAUDE.md'ye tek satır. MVP yolu ([[JOB-157]], [[JOB-162]], [[JOB-179]], [[JOB-181]]) önde.

**Uzlaşma:** süslerin silinmesi, sol şerit, sayfa başlığı = menüdeki ad, açıklama "?" içine, tek test. **Ayrılık:** ALL CAPS ve 12px, Akış'taki select kenarı, kuralın hangi dosyada duracağı.

### Tur 2

Yedi maddeye oy verildi.

**designer:** Akış'ta select kenarının hover'da belirmesi önerisini geri çekti. 12px okunurluk konusu, insan kararını beklemesin; ayrı iş olsun, MVP denemesinden sonra yapılsın.

**product-manager:** CLAUDE.md satırını geri çekti. Büyük harfte fikrini değiştirdi: Türkçe İ/I hataları bunu zevkten fazlası yapıyor. 12px aynı CSS satırlarında, büyük harf kararıyla birlikte yapılsın.

| Konu | Sonuç | Oy |
|---|---|---|
| Renkli ya da kalın sol çizgi yasak, nötr 1px serbest | Evet | 2-0 |
| Büyük harf, gradient, tarama insana sorulsun | Evet, öneri: yalnız tablo başlığı ve alan etiketi büyük harf | 2-0 |
| En küçük yazı 12px | Evet; zamanı ayrı kaldı, moderatör büyük harf işine bağladı (ekranlar bir kez denensin) | 2-0 / 1-1 |
| Genel bakış'tan harcama kutuları ve boş oturum satırı | Kalkar | 2-0 |
| Akış'ta select çerçevesi | Kalır | 2-0 |
| Kuralların yeri | Bilgi kartı | 2-0 |
| Test yalnız uzlaşılan kuralları denetler | Evet | 2-0 |

Üçüncü tura gerek kalmadı.

## Sonuç

**Karar verilenler**
- Görsel dil ve geri gelmeyi önleme → [[MD-050]] ([[MD-041]] yerine), kurallar [[KNW-004]]
- Genel bakış, Akış ve sıra → [[MD-051]]

**İşler:** [[JOB-186]] → [[JOB-187]] → [[JOB-188]]; [[JOB-189]] insana sorulan 12px sorusunu bekliyor.

**İnsan kararı (2026-12-31):** büyük harf, gradient zemin ve tarama kalır → [[HD-027]]. [[JOB-184]] ve [[JOB-185]] artık beklemez.

**Açık kalan:** en küçük yazı 12px olsun mu → [[JOB-189]].

**Doğrulanmadı**
- Dolu oturum ve harcama verisi, oturum sayfası; ilk çekimde arayüz İngilizceydi.
- Agent & Skill tablosundaki bozukluğun nedeni koddan çıkarım.
