---
title: Geç çakışmada yazılmış görseller assets klasöründe bırakılır
status: active
created: 2026-12-31
---

session: oturum `of/JOB-190`, agent: developer.

**Karar:** görseller yazılırken dosya diskte değişirse kayıt 409 döner; o ana dek `assets/`'e yazılan görseller silinmez. [[MD-035]]'in "çakışmada hiçbir şey yazılmaz" cümlesi yalnız kayıt başlamadan bilinen çakışmada tam geçerli. İş: [[JOB-190]].

**Gerekçe:** ad içeriğin hash'i; dosyayı başka markdown kullanıyor olabilir ([[MD-035]] "Silinen görsel"), yeniden kayıt aynı dosyayı kullanır.

**Geri alma:** `guardedSave`'de geç çakışmada bu kaydın yeni oluşturduğu görselleri sil.
