---
title: "Dark mode ekle: Sistem / Açık / Koyu"
status: done
created: 2026-12-22
plan: PLAN-015
---

[[PLAN-015]] madde 2.

- Sidebar'ın altında, dil seçicinin yanında Sistem / Açık / Koyu; varsayılan Sistem. Dil gibi `localStorage`'da
  (`web/src/i18n/context.tsx` örneği). Port başına ayrı origin olduğu için seçim panel başınadır.
- Sistem seçiliyken işletim sisteminin teması değişince panel yenilemeden uyar; açılışta yanlış tema görünüp değişmez.
- `web/src/styles/base.css`'teki değişkenlere koyu karşılıklar ve `color-scheme`. Sabit renkler değişkene taşınır:
  `session.css`, `git.css`, `preview.css`, `components.css`, `body` arka planı, `--edge`.
- Dikkat: `--ink` hem yazı hem dolgu rengi. Dolgu olarak kullanılıp üstüne sabit açık renk yazılan yerler (`.tl-shell`,
  `.md-code`) değişken ters dönünce okunmaz olur.
- CSS dışındakiler: Monaco teması (`web/src/files/monaco-setup.ts`), Mermaid renkleri (`web/src/files/preview/MermaidBlock.tsx`).
- Turuncu yalnız dolgu rengi kalır (industrial-mono kuralı).

**Doğrulama:** bütün sayfalar iki temada tarayıcıda gezilmiş (diff, editör, mermaid, dialog, oturum akışı dahil); metin
kontrastı en az 4.5:1; açık tema bugünküyle aynı.

## Sonuç

**Yapılan** (`8b29175`; palet ve mermaid düzeltmesi sonraki commit'te):

- Sidebar altında Sistem / Açık / Koyu (`ThemeToggle`, `web/src/theme.ts`); `index.html` ilk boyamadan önce temayı koyar.
- Renkler `web/src/styles/theme.css`'te; açık değerler aynı. Kod / shell panelleri iki temada da koyu zemin.
- Monaco (editör, diff, Git sayfası renklendirmesi) ve Mermaid tema değişince yeniden boyanır.
- Seçim: koyu temada turuncu ve kırmızı dolgu üstündeki yazı koyu (beyaz 3.39:1 kalıyordu). Açıkta beyaz kaldı.
- Palet: nötr kömür (insan seçti; sıcak kahve-gri ve mavi-gri elendi). Çizgi (`--line`), dolgu (`--fill`) ve yazı (`--ink`) ayrı
  token'lar. Seçili sayfa ve sekme koyu dolgu ve turuncu kenar.
- Geniş uyarı yüzeyleri (karar kartı, izin, çakışma, hata) koyuda koyu zemin ve amber çerçeve.
- Mermaid'in koyuda okunmayan tipleri (gantt, pie, mindmap, gitGraph) için renkler: `web/src/files/preview/mermaid-dark.ts`.

**Doğrulanan** (gerçek panel):

- Açık tema: 14 ekranda eski ve yeni sürümün hesaplanan renk stilleri 0 farklı.
- Koyu: aynı 14 ekranda metin kontrastı en az 5.67 (devre dışı düğmeler ve SVG hariç); mermaid, dialog, oturum akışı gözle bakıldı.
- OS teması değişince panel, Monaco ve Mermaid yenilemeden uydu.

**Denenmeyen:** izin / soru kartı, çakışma kutusu, inceleme ekranı, yedek diff'i; Safari ve Firefox.

**Bilinen:** açık temada turuncu üstü beyaz 3.39 (eskiden beri). Kaynağında kendi rengini veren (`style` / `classDef`) Mermaid
diagram'ları ve saydam zeminli koyu görseller koyuda zor okunabilir.
