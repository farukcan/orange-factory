---
title: Görsel editörde yeni görselin adres kutusu Crepe'in değil panelin
status: active
created: 2026-12-24
session: 3935ec7c-0832-4fc6-8c11-2dac0330ad56
agent: developer
---

[[AD-005]]'in devamı, [[JOB-083]]'te alındı.

- **Karar:** adresi boş görselin (blok ve satır içi) kutusunu `web/src/files/visual/address-input.ts` çizer. Crepe'in sınıf adları, ikonları ve metinleri kullanılır.
- **Neden:** Crepe'in kutusu yazılan adresi her harfte `<img>` ile önizliyor ve bunu kapatan bir ayarı yok. CSS ile gizlemek isteği durdurmuyor.
- **Bedel:** Crepe güncellenince kutunun sınıf adları ve ikonları yeniden kontrol edilmeli.

**Geri alma:** `media-view.ts`'te boş `src` dalını kaldır; Crepe'in kutusu geri gelir. O zaman `.uploader` ve `.image-preview` yeniden gizlenmeli. Dosya biçimine etkisi yok.
