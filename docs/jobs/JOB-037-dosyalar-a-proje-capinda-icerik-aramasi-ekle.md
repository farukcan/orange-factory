---
title: Dosyalar'a proje çapında içerik araması ekle
status: done
created: 2026-12-16
---

Dosyalar sayfasındaki arama kutusuna Ad / İçerik anahtarı: İçerik modu projedeki tüm dosyaların içinde arar
(insan cevabı: kapsam tüm proje, arayüz mevcut kutuda anahtar, seçenekler Aa / tam kelime / regex, sonuç satıra gidip
eşleşmeyi seçer, replace yok). Kurallar `docs/spec.md` §7 "İçerik araması"nda.

- Sunucu: `server/files/search.ts` ağacın listesini (`listTree`) `resolveAllowed` ile okur; gizli ve sır dosyaları
  hiç aranmaz. Binary ve 2 MB üstü atlanır, satır başına ilk eşleşme, en çok 500 satır.
- Panel: `ContentSearch` / `ContentResults`; `useGuardedOpen.openAt` yeri taşır, kaydedilmemiş düzenleme varsa sorar.
  `CodeEditor` `reveal` ile satırı ortalar ve eşleşmeyi seçer; markdown kaynak görünümüne geçer.

Doğrulama: `test/content-search.test.ts` (desen, satır/kolon, kesilen satır, `.env` aranmaz, 400'ler). Tarayıcıda:
"colorizerLanguage" → 23. satır seçili; spec.md sonucu önizlemeden kaynağa geçti; kirli dosyada aynı dosya sonucu
diyalogsuz, başka dosya diyaloglu; Aa / ab / regex sayıları değişti, hatalı regex hata satırı, `.+` sınır uyarısı.
