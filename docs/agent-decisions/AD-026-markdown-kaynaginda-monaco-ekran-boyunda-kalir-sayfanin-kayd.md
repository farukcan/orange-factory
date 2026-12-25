---
title: Markdown kaynağında Monaco ekran boyunda kalır, sayfanın kaydığı yeri gösterir
status: active
created: 2026-12-25
session: 9d11a767-c825-4513-893c-c18c8dbc350c
agent: developer
---

[[MD-034]]'ün kaynak modundaki uygulaması, [[JOB-115]]'te alındı.

- **Karar:** kutu metin kadar uzar, Monaco ekran kadar kalıp kutunun içinde yapışır. Sayfa kaydıkça metnin o parçasını gösterir; Monaco kendi kayarsa (imleç, arama, PageDown) sayfa kayar.
- **Neden:** Monaco'yu belge boyunda çizdirmek yavaş. 300 satırda Enter 219 ms sürdü, 5000 satırda sayfa 30 saniye yanıt vermedi.
- **Seçilmeyen:** işteki "üst sınır koy, üstünde iç kaydırma kalsın". 300 satır ölçütünü sağlayan bir sınır zaten yavaş kalıyordu; belge boyundaki Monaco'da bul kutusu ve PageDown da bozulurdu.
- Sınır yok: 5000 satır da sayfayla kayar.

**Geri alma:** `web/src/files/grow-editor.ts`, `CodeEditor.tsx`'teki `grows` ve `files.css`'teki `.code-box` kuralları; dosya biçimine etkisi yok.
