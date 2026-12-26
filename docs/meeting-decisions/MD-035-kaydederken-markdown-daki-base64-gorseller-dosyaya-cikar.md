---
title: Kaydederken markdown'daki base64 görseller dosyaya çıkar
status: active
created: 2026-12-26
meeting: MTG-009
---

**Karar:** görsel editörde base64 olarak durur. Kaydedince server onu dosyaya yazar ve markdown'daki adresi göreli yolla değiştirir.

- **Nerede çalışır:** panelden `.md` kaydı ve yeni kart oluşturma. İkisi aynı server fonksiyonunu çağırır. Yedekten dönme ve kanban'ın alan yazması çağırmaz.
- **Yer ve ad:** markdown dosyasının yanındaki `assets/`, ad `<içeriğin sha256'sının ilk 16 hanesi>.<uzantı>`. Aynı içerik tek dosyadır; var olan dosyanın üstüne yazılmaz.
- **Tür ve sınır:** PNG, JPEG, WebP, GIF; görsel başı 10 MB. Tür ilk baytlardan denetlenir. SVG yok.
- **Sıra:** sürüm kontrolü → görseller → yedek → markdown. Çakışmada hiçbir şey yazılmaz. Görsel yazılamazsa kayıt hata verir, markdown değişmez.
- **Görseli bulma:** `mdast-util-from-markdown`, yalnız gövdede; frontmatter ve kod blokları bayt bayt kalır. Paket `dependencies`'e taşınır, çünkü server paketlenmeden yayınlanıyor.
- **Eski içerik:** dosyada önceden duran geçerli `data:image` görselleri de çıkarılır, `[x]: data:…` tanımları dahil. Tanınmayan, bozuk, 10 MB'tan büyük ya da SVG `data:` verisi ve HTML `<img>` olduğu gibi kalır, kayıt sürer.
- **Silinen görsel:** dosyası silinmez; başka dosya ya da yedek kullanıyor olabilir.

**Neden:** insan bu yöntemi istedi ([[IDEA-017]]): agent base64 yerine kısa bir yol okur. Hash ad, tekrar kaydetmeyi ve geri almayı zararsız yapar.

**İtirazlar:** developer önce regex istedi, kırılgan olduğu için vazgeçti. Bedeli: `assets/` içindeki dosya adından tanınmaz; anlamı alt metin taşır.

**Etkilediği işler:** [[JOB-135]], [[STORY-016]].
