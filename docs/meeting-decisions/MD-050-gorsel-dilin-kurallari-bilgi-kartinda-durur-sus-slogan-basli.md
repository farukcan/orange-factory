---
title: Görsel dilin kuralları bilgi kartında durur; süs, slogan başlık ve renkli
  sol çizgi kalkar
status: active
created: 2026-12-31
meeting: MTG-013
---

[[MD-041]] yerine geçer. Oradaki kurallar (menüde ikon, tek turuncu düğme, kontrast) aynen sürer, artık [[KNW-004]] kartında.

**Karar** (2-0)
- Kimlik kalır: mono font, kare köşe, 1px çizgi, turuncu.
- `01 /` numaraları, renkli noktalar, harf kutuları ve sparkle ikonu kalkar.
- Sayfa başlığı menüdeki ad olur; slogan ve üst etiket kalkar.
- Renkli ya da kalın sol çizgi her yerde kalkar: aktif menü ve sekme, alıntı, hata, odak satırı, mesaj balonu, arama sonucu.
- Güncel kurallar tek yerde, [[KNW-004]] bilgi kartında durur. Yeni skill, lint paketi ya da CLAUDE.md satırı eklenmez.
- CSS'ten görülebilen kuralları tek bir vitest denetler. Test yalnız uzlaşılan kuralları kapsar, [[HD-027]] konularını değil.

**Neden:** süsler bilgi taşımıyor, asıl sayfa adı 11px etikette kalıyor. Renkli sol çizgi insanın kesin yasağı. Agent'lar bilgi kartlarını işe başlarken okuyor; `designer` "var olan dili koru" talimatıyla çalışıyor, yazılı kural olmazsa süsü de korur.

**İtirazlar**
- product-manager CLAUDE.md'ye satır istemişti, geri çekti.
- `deslop-ui` listesi mono fontu yalnız kod için istiyor; projenin kuralı üstün sayıldı.

**Etkilediği işler:** [[JOB-186]], [[JOB-187]]; [[JOB-183]] aynı kuralın açık işi.
