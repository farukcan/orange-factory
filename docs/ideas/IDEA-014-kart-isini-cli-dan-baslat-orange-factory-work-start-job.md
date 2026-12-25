---
title: "Kart işini CLI'dan başlat: orange-factory work start <JOB>"
status: accepted
created: 2026-12-24
---

**Sorun:** Kart işi yalnız paneldeki "İş başlat" düğmesiyle başlıyor. Terminalden ya da script'ten başlatmanın tek yolu
`POST /api/work/:cardId/start` isteğini elle yazmak: port'u bulmak, `prompt` ve `session` alanlarını doldurmak gerekiyor. **Bu agentlerin kart üzerinden işleri başlatabilmesi kolaylaştıracak. (yeni oturumda)**

**Öneri:** `orange-factory work start <KART-ID>` komutu.

- Projenin açık panelini bulur (`server/panels.ts` kaydı) ve düğmenin kullandığı endpoint'i çağırır; iş mantığı kopyalanmaz.
- Başarılıysa session id'yi yazar; `cardError` dönerse onu da gösterir. Hata varsa exit 1.
- Panel kapalıysa açık bir hata verir: session'ı panel process'i yönetir, komut kendi başına başlatmaz.

```mermaid
flowchart LR
  cli["work start JOB-073"] --> find{"Panel açık mı?"}
  find -->|evet| api["POST /api/work/JOB-073/start"] --> out["session id"]
  find -->|hayır| err["hata, exit 1"]
```

**Maliyet:** küçük-orta. Endpoint hazır; ama varsayılan mesaj şu an web'de üretiliyor (`web/src/work/StartWorkDialog.tsx`),
CLI ile ortak bir yere taşınmalı.

**Açık sorular:**

- Hesap, model, agent, permission mode ve effort: varsayılanlar nereden gelsin, hangileri seçenek olsun?
- Yer hep worktree mi, ana klasör de seçilebilsin mi?
- Agent'lar da bu komutla iş başlatabilsin mi? (İlgili: [[HD-014]], onaysız agent başlatma.)

## Toplantı sonucu ([[MTG-008]])

Kabul, daraltıldı: [[MD-032]], [[STORY-014]], [[JOB-116]]. Yer hep worktree; tek seçenek `--account`. Agent'lar da başlatabilir, sınırı [[HD-017]] koyar ([[JOB-117]]).
