---
title: Sınıf başlığını ve klasör yolunu yazıldığı gibi göster
status: active
created: 2026-12-31
agent: developer
---

**Karar:** Sınıf başlığı ve klasör yolu her iki panel dilinde yazıldığı gibi gösterilir (`.as-written`): sidebar, Akış sekmeleri, sınıf sayfasının
başlığı ve üst satırı, "Yeni kart" ve "Agent'a yazdır" dialog başlıkları. Menüdeki sınıf adları büyük harfli, sayfa başlığı küçük harfli değildir;
panelin kendi menü adları ve başlıkları değişmedi.

**Gerekçe:** [[AD-043]]: proje verisinin dili bilinmiyor. Yalnız TR panelde kapatmak iki dilde iki görünüm demekti; `lang="en"` "Fikirler"i bozardı.

**Geri alma:** bu yerlerdeki `as-written` sınıflarını kaldırmak yeter. İş: [[JOB-184]].
