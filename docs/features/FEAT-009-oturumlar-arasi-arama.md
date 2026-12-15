---
title: Oturumlar arası arama
status: done
created: 2026-12-15
plan: PLAN-008
---

"X'e hangi oturumda karar verildi?" sorusunu cevaplar: Oturumlar sayfasının arama kutusu mesajlarda da arar ve
sonuçtan o mesaja atlanır. Spec: [[SPEC-002]].

**Kabul kriterleri**

- Kutuya yazılan kelimelerin hepsi aynı kullanıcı ya da Claude mesajında geçiyorsa oturum listede kalır; thinking ve
  tool içeriği eşleşme saymaz. "istanbul", "İSTANBUL" ve "Istanbul" aynı sonucu verir.
- Eşleşen satırda en fazla 3 parça (kim, zaman, vurgulu kelimeler) ve toplam eşleşme sayısı görünür.
- Subagent mesajındaki eşleşme de bulunur; tıklanınca o subagent'ın timeline'ı açılır.
- Parçaya tıklamak oturumu açar, mesaja kayar ve vurgular; mesaj en yeni 400 olayın dışındaysa pencere görünümü
  açılır, "En yeniye dön" canlı görünüme döndürür.
- Oturum adıyla filtreleme bugünkü gibi anında çalışır.
