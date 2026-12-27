---
title: ⌘K paleti tek arama yeri olur, sayfa araması kalır
status: active
created: 2026-12-27
meeting: MTG-011
---

**Karar:** [[IDEA-018]] ve [[IDEA-023]] tek palette birleşir. Ayrı arama sayfası yok.

- ⌘K / Ctrl+K ile, dar ekran ve dokunmatik için sidebar'daki "Ara" düğmesiyle açılır. Monaco ve görsel editörün içinde ve açık dialog'da tuş onlara kalır.
- İlk iş: sayfa, kart (id, başlık), oturum adı, dosya adı. İkinci iş: dosya içeriği ve oturum mesajları, bulunan satıra gitme.
- Yeni arama ucu ya da index yok, var olanlar kullanılır. Değiştirme, regex ve komut çalıştırma yok.
- Sayfalardaki arama kutuları ve `/` kalır.

**Varsayım:** fikirdeki "sekme" panel sayfası diye okundu, tarayıcı sekmesi değil. Yanlışsa bu karta itiraz et.

**Neden:** insan kartlarda ve dosyalarda aynı anda aramayı istedi. [[MD-037]] paleti [[JOB-155]] kullanıldıktan sonraya bırakmıştı; istek bunun yerine geçti, [[MD-037]]'nin geri kalanı geçerli.

**Oylama ve itirazlar:** 4-0.

**Etkilediği işler:** [[STORY-019]], [[JOB-166]], [[JOB-167]].
