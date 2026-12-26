---
title: Markdown editöre yapıştırarak ya da sürükleyerek görsel eklensin
status: accepted
created: 2026-12-26
---

**İstek:** markdown editöre kopyala-yapıştır ya da sürükle-bırak ile görsel eklenebilsin. Görsel editöre base64 olarak girer, kaydedici onu dosya olarak yazar. Böylece görsel agent'ın context'ini boşuna doldurmaz.

## Sorun

- Editörde görsel yalnız adres yazılarak eklenir. Ekran görüntüsünü önce elle projeye koymak, sonra yolunu yazmak gerekir. Medya yükleme [[STORY-008]]'de kapsam dışı bırakılmıştı.
- Base64 dosyada kalsaydı kartı okuyan her agent görselin metnini de okurdu: 1 MB görsel yaklaşık 1,4 milyon karakter.

## Öneri

1. Görsel yapıştırılır ya da bırakılır; imlecin ya da bırakılan yerin orada hemen görünür. O an yalnız editörde base64'tür, diske bir şey yazılmaz.
2. Kaydedince server metindeki her base64 görseli dosyaya yazar ve adresi göreli yolla değiştirir.
3. Dosya, markdown dosyasının yanındaki `assets/` klasörüne gider: `docs/ideas/X.md` → `docs/ideas/assets/<ad>.png`. Klasör yoksa açılır, var olan dosyanın üstüne yazılmaz.
4. Editör kayıttan sonra yeni adresi gösterir; dosya "kaydedilmemiş" görünmez.

```mermaid
flowchart LR
  y[Yapıştır / sürükle] --> e[Editör: base64]
  e -- Kaydet --> s[Server]
  s --> g["assets/ad.png"]
  s --> m["X.md: ![](assets/ad.png)"]
  m --> a[Agent yalnız yolu okur]
```

**Kabul ölçütü:** kayıttan sonra markdown dosyasında `data:image` kalmaz, görsel editörde ve önizlemede görünür. Görsel yazılamazsa kayıt hata verir ve markdown dosyası değişmez.

## Maliyet

Orta, yeni bağımlılık beklenmiyor. Kodda bakılanlar:

- `imageSrc` (`web/src/files/preview/links.ts`) bugün `data:` adresini reddediyor; kaydedilmemiş görsel için izin gerekir.
- `saveFile` (`server/files/save.ts`) gelen metni aynen yazıp yalnız sürüm dönüyor. Metin artık server'da değişeceği için editör yeni metni de almalı.
- Mesaj ekinin ([[FEAT-014]]) dosya okuma, boyut sınırı (10 MB) ve ad temizleme kodu örnek alınabilir. Ama ekler cache'te durur ve 30 günde silinir; kart görseli kalıcıdır.

## Karar

Kabul edildi ([[MTG-009]]). Kurallar: [[MD-035]], [[MD-036]]. Hikâye: [[STORY-016]]. İşler: [[JOB-135]], [[JOB-136]], [[JOB-137]].

- Ham ve Kaynak'ta yapıştırma yok.
- Markdown'dan çıkarılan görselin dosyası silinmez.
- PNG, JPEG, WebP, GIF; SVG yok.
- Dosya adı içeriğin hash'i. Kayıttan sonra açık editöre dokunulmaz, yeni adresi panelin metni alır.
