---
title: Agent'ın başlattığı oturumun işareti kalıcıdır, geri gönderme zinciri yine açar
status: active
created: 2026-12-25
session: 85705185-5723-4509-b3a0-5211be48bf48
agent: developer
---

[[JOB-117]]'de alındı; [[HD-017]] bu iki durumu söylemiyor.

- **İşaret kalıcı:** agent'ın başlattığı oturum `.orange-factory/cache/agent-started/` altında bir dosyayla işaretlenir. Panel yeniden açılsa da oturum devam ettirilse de iş başlatamaz.
- **Geri gönderme zinciri açar:** insan o oturuma "Geri gönder" derse otomatik akış başlar. [[HD-007]]'ye göre zincir insanın son hareketinden kurulur.
- **Kimliği bilinmeyen agent reddedilir:** `CLAUDECODE` var ama `CLAUDE_CODE_SESSION_ID` yoksa komut hata verir; panel tanımadığı oturumu sınırlayamaz.

**Geri alma:** `server/sessions/source.ts`, `server/work/send-back.ts`'teki `beginChain` çağrıları ve `server/commands/work-start.ts`'teki `callerSession`.

**Güncelleme ([[HD-021]], [[JOB-141]]):** agent'ın başlattığı işte de zincir açılır; işaret zincirin açtığı oturumlara geçer. İnsan işaretli oturuma "Geri gönder" derse o oturumdan süren zincir de işareti taşır.
