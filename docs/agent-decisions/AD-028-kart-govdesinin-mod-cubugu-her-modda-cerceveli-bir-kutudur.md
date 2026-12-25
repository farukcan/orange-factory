---
title: Kart gövdesinin mod çubuğu her modda çerçeveli bir kutudur
status: active
created: 2026-12-26
session: 395b408e-7287-49dd-9483-5feeffd7aaac
agent: developer
---

[[JOB-132]]'de alındı.

- **Karar:** `.body-bar` artık alan kutusu gibi görünür: `--cell` zemin, 1px çerçeve, 12px yatay boşluk. Stil yalnız yapışkanken değil, Editör / Önizleme / Kaynak modlarının hepsinde geçerli.
- **Neden:** etiket, alan etiketleriyle aynı x'ten başlar ve mod değişince yerinden oynamaz. Kart detayı ile yeni kart formu aynı zemini kullanır, ayrı renk kuralı gerekmez.
- **Seçilmeyen:** gri zemini koruyup yalnız yatay boşluk eklemek. Önizlemede çubuk yapışkan olmadığı için boşluk kaybolur, etiket zıplardı.

**Geri alma:** `web/src/styles/files.css` ve `cards.css` içindeki `.body-bar` kuralları.
