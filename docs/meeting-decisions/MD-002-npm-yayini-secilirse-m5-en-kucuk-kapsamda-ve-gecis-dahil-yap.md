---
title: npm yayını seçilirse M5 en küçük kapsamda ve geçiş dahil yapılacak
status: active
created: 2026-12-14
meeting: MTG-001
---

**Karar:** [[HD-001]] npm yayını yönünde çıkarsa M5'in kapsamı:

- Prebuilt `dist` ile publish, 0.x semver, git tag.
- `LICENSE` dosyası ve `--version`.
- Kart komutu tek yerden gelecek (`{{cli}}` template değişkeni).
- Kurulu projelerin geçişi M5 içinde: güncelleme akışı template'lerle birlikte allow rule'u ve `CLAUDE.md` bloğunu da yeni komuta taşıyacak.

CI, changelog otomasyonu gibi ekler kapsamda değil.

**Gerekçe:** Komut `templates/` içinde 34 yerde (32 dosya) ve `CARD_NEW_RULE`'da sabit; her init yeni projeye kopyalıyor. `prepare` yüzünden GitHub'dan kurulum build çalıştırıyor. Geçiş olmazsa güncellenen template'ler allow rule kapsamı dışında kalır ve agent'lar izin sorar.

**İtirazlar:** developer: `{{cli}}` şart değil, düz string replace yeter.

**Açık:** Eski `github:` allow rule'u silinsin mi? architect: silinsin (sürümsüz uzak kodu sorusuz çalıştırıyor); developer: kalabilir. Yayın spec'inde netleşecek.

**Etkilediği işler:** `server/catalog/install.ts`, `templates/`, M4 güncelleme akışı, `package.json`. Sürüm pin'i: [[HD-002]].
