---
title: Oturum sayfasında yükseklik flex ile hesaplanır, kısa pencerede sayfa kayar
status: active
created: 2026-12-28
session: a9fb742c-d070-4800-919c-568d3e885bd4
agent: developer
---

**Karar** ([[JOB-145]], [[MD-040]])
- 760px üstünde konuşma kendi yüksekliğini eklemeden `flex` ile pencerede kalan yeri alır, yetmeyince sayfa içerikle uzar; `calc(100vh - 330px)` yalnız karar sayfasındaki `RolePanel`'de kaldı.
- Konuşma 200px'in altına inmez; pencere buna yetmezse sayfa kayar. Kuyruk ve ek listesi 110px'i geçince kendi içinde kayar.
- `useFollowBottom` kaydırıcının ve içeriğin boyutunu `ResizeObserver` ile izler. Takibi yalnız yukarı kaydırma durdurur. Tool card açılıp kapanınca konuma yeniden bakılır. Hook iki yerden birini korur: son ya da arama isabeti (`hold()`). Boyut değişince yer yeniden alınır; isabet, kişi kaydırana kadar ortada kalır. İsabetten çıkınca son kaydırma alttaysa takip sürer. Kurallar DOM'suz `scroll-place.ts`'te, testli.
- Komutun yerinde `claude --resume` yazısı ve Kopyala düğmesi var; tam komut ekranda görünmez.

**Neden:** yüksekliği tahmin etmek, altındaki her yeni satırda bozuluyor.

**Geri alma:** `session.css`'teki `.session-page` kuralları ve `useFollowBottom.ts` / `scroll-place.ts` değişikliği geri alınır.
