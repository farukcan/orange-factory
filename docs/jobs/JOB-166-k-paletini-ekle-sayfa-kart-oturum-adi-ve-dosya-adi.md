---
title: "⌘K paletini ekle: sayfa, kart, oturum adı ve dosya adı"
status: blocked
created: 2026-12-27
plan: PLAN-021
story: STORY-019
---

Toplantı: [[MTG-011]].

Karar: [[MD-043]]. Önce [[JOB-163]] (aynı klasör).

**Yapılacak**
- `ModalFrame` üstünde palet; ⌘K / Ctrl+K ve sidebar'da "Ara" düğmesi. `.monaco-editor`, görsel editör ve açık dialog'da tuşa dokunma.
- Gruplar: kartlar, sayfalar (sınıflar dahil), oturumlar, dosyalar; grup başına 5. Boş sorguda sayfalar ve canlı oturumlar.
- Veri istemcide ya da var olan uçlarda; yeni uç yok. Süzme için var olan metin eşleme fonksiyonları.
- `#/files` rotasına dosya yolu parametresi.
- `?` kısayol listesine ⌘K, `docs/spec.md` güncellemesi.

**Kabul:** [[STORY-019]] ölçütleri (dosya içeriği hariç).

**Doğrulama:** süzme ve sıralama için birim testi; Monaco'da ve görsel editörün kod bloğunda ⌘K denenir; typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
