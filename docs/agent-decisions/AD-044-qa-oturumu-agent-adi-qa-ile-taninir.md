---
title: QA oturumu agent adı qa ile tanınır
status: active
created: 2026-12-30
session: 423dbdcf-51f8-409e-8f68-ae0f1d5e0a6d
agent: developer
---

**Karar:** Panel `qa` alanını, kart için `qa` adlı agent'ı başlattığında (ya da boşta bekleyen `qa` oturumuna "Geri gönder"
notu verdiğinde) siler. Ad `shared/work.ts`'teki `QA_AGENT` sabitinde.

**Gerekçe:** [[MD-015]] statü adını koda yazmayı yasaklar, [[MD-042]] yeni ayar istemez. Şablonlar agent'ı `qa` adıyla kurar.
Her oturumda silmek, düzeltme sürerken "kaldı" uyarısını kaybettirirdi.

**Sınır:** QA agent'ının adı değiştirilirse alan kendiliğinden silinmez. Oturum sayfasından yazılan mesaj da silmez.

**Geri alma:** `QA_AGENT` yerine akışta QA aşamasını gösteren bir ayar (yeni karar ister).
