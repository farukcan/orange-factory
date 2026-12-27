---
title: Panel oturumuna Telegram'dan yazarım
status: planned
created: 2026-12-27
---

**Neden:** bilgisayar başında değilken oturuma yazabilmek. Fikir: [[IDEA-022]]. Karar: [[HD-023]] (insan, 2026-12-27): kendi köprümüz yazılır, uygun framework varsa kullanılır.

**Framework araştırması** (2026-12-27; GitHub ve npm'den okundu, çalıştırılmadı)

| Aday | Lisans | Bulgu |
|---|---|---|
| [Chat SDK](https://github.com/vercel/chat) (`chat`, `@chat-adapter/telegram` 4.49.0) | MIT | **Öneri.** TypeScript, Node ≥ 20. Telegram'ı polling ile dinler, dışa açık adres istemez; izinli kullanıcı listesi var. Discord, Slack, WhatsApp ve başka adaptörleri de var |
| [OpenClaw](https://github.com/openclaw/openclaw) | MIT | Ortak bir kanal framework'ü kullanmıyor: Telegram için grammY, WhatsApp için Baileys üstüne kendi eklentileri. Eklentiler OpenClaw'ın kendisine bağlı; örnek olarak okunabilir |
| [Hermes Agent](https://github.com/NousResearch/hermes-agent) | MIT | Python; python-telegram-bot, discord.py ve slack-bolt üstüne kendi gateway'i. Bizim stack'e kodu taşınmaz, tasarımı okunabilir |
| [grammY](https://github.com/grammyjs/grammY) | MIT | Yalnız Telegram. Chat SDK denemesi olmazsa yedek |

MIT kod alınırsa telif ve lisans metni korunur.

**WhatsApp:** Chat SDK'nın adaptörü resmî Business Cloud API'yi kullanır; webhook için dışa açık adres ister, panel ise yalnız `127.0.0.1` dinler. Baileys (MIT) adres istemez ama WhatsApp Web'in resmî olmayan istemcisidir, hesabın kapatılma riski vardır (genel bilgi, kaynağı bu araştırmada doğrulanmadı). Bu yüzden önce Telegram; WhatsApp yolu spec'te ayrıca ele alınır.

**Kapsam (ilk sürüm):** bir Telegram sohbeti ↔ bir panel oturumu; isteğe bağlı, varsayılan kapalı. Kanaldan yapılabilecekler ([[HD-024]], insan, 2026-12-27): oturuma yazma ve bildirim, iş başlatma, izin onayı, insan kararları ve merge.

**Kapsam dışı:** gruplar, birden çok kullanıcı, otomatik merge (kanaldan merge'i de insan verir).

İşler: [[JOB-175]], sonra [[JOB-176]]. Uygulama işleri spec onaylanınca açılır.
