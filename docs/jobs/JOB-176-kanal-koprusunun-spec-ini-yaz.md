---
title: Kanal köprüsünün spec'ini yaz
status: blocked
created: 2026-12-27
---

Özellik: [[FEAT-015]]. Yetki: [[HD-024]], hepsi. Önce [[JOB-175]].

**Yapılacak:** `docs/specs`'te yeni spec (FEAT-015'e bağlı):
- Köprü ayrı süreç mi, panelin içinde mi; nasıl başlar ve durur.
- Token nerede durur (repo dışında), izinli kullanıcı nasıl eşleştirilir, oturum kanala nasıl bağlanır.
- Yetkiler ([[HD-024]]): mesaj, bildirim, iş başlatma, izin onayı, insan kararı, merge. Köprü bunların dışındaki uçları (dosya yazma, ayar, komut çalıştırma) çağıramaz.
- Geniş yetkinin korumaları. Panelde şifre olmadığı için kanal hesabını ele geçiren bu yetkilerin hepsini alır:
  - Yalnız panelden eşleştirilen Telegram kullanıcı id'si, yalnız özel sohbet. Eşleştirme panelden tek adımda iptal edilir.
  - İzin onayında komutun ya da dosyanın tamamı görünür; sığmıyorsa kanaldan onaylanmaz.
  - Merge'den önce değişen dosya özeti ve QA sonucu ([[MD-042]]) görünür, ikinci bir onay istenir.
  - Onay düğmesi tek bir isteğe bağlıdır; eskimiş ya da ikinci kez basılan düğme bir şey yapmaz.
  - Kanaldan yapılan başlatma, karar ve merge kartta iz bırakır.
- Uygulama sırası: yazma ve bildirim, izin ve karar, iş başlatma, en son merge. Her adım ayrı iş.
- Kanala giden metinde sır sızması, hata ve yeniden bağlanma.
- WhatsApp: resmî API (dışa açık adres) mi, Baileys (resmî değil) mi, yok mu. Gerekirse insan kararı.
- [[KNW-001]] ve `docs/spec.md`'deki "dışarıya istek atmaz" cümlesinin yeni hali: kanal açılmadıkça atmaz.
- OpenClaw ya da Hermes'ten kod alınırsa lisans metninin yeri.

**Bitti:** spec `review`'da, insan onayını bekliyor; `validate docs` temiz.

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
