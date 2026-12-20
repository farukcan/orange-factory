---
title: "M9 · A3: merge ve discard"
status: done
created: 2026-12-20
start: 2026-12-20
---

[[SPEC-003]]'ün üçüncü aşaması (A3, [[MD-009]]): incelenen iş ana branch'e tek commit olarak girer ya da atılır. İnsan
onayı: 2026-12-19. Sıra ve kurallar: [[MD-013]], [[MD-014]].

İşler: [[JOB-051]], [[JOB-052]], [[JOB-053]], [[JOB-054]].

İnsan cevapları (2026-12-20):

- Squash mesajı kart başlığı + id ile dolu gelir, altında branch'in commit başlıkları; düzenlenebilir.
- Merge ve Discard yalnız inceleme ekranında; kartta yalnız yarım kalan işlem için "Tamamla".
- Kart `work.merge` haritasındaki statüde değilken de merge olur; kart yerinde kalır, dialog önceden söyler.
- Boştaki worktree oturumu kapatılır; çalışan tur ya da arka plan işi varsa işlem durur.
- Merge öncesi commit'te projenin hook'ları çalışır, hata merge'i durdurur. Squash commit'te hook çalışmaz; `commit.gpgsign`
  açıksa imzalanır. Discard'ın yedek commit'i hook'suz ve imzasızdır.
- Worktree `of/<KART>` dışında bir branch'teyse ikisi de kapalıdır. Gizli ref'ler silinmez.

**Bitti tanımı:** SPEC-003 A3 "Kabul" listesi test ve gerçek panelle gösterilmiş; typecheck, test, build ve
`validate docs` temiz.
