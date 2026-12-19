---
title: Paralel oturumlar için worktree desteği nasıl olsun?
status: decided
created: 2026-12-16
priority: normal
session: 0fd9073c-4575-4c7b-8a67-890d7d27b84f
meeting: MTG-002
options:
  - title: "Şimdilik yok; aynı anda birden çok oturum çalışınca panel uyarsın"
    pros: ["En ucuz seçenek", "Spec §4 değişmez", "İhtiyaç kanıtlanınca diğerlerine geçilebilir"]
    cons: ["Paralel oturumlar aynı dosyaları ezebilir"]
  - title: "Claude Code'un kendi worktree'si (`claude --worktree`); panel bu oturumları listeler ve diff gösterir"
    pros: ["Worktree'yi açan ve yöneten Claude Code, panel yalnız okur", "Paralel oturumlar birbirinin dosyasını ezmez"]
    cons: ["Transcript'ler worktree'nin kendi proje klasörüne yazılıyor, oturum keşfi değişmeli", "Merge insana kalır", "Kartlar worktree'ler arasında ayrışabilir", "Önce spike gerekir"]
  - title: "Panelin yönettiği worktree, merge / discard butonlarıyla"
    pros: ["Karttan merge'e kadar tek akış (Vibe Kanban, Cline Kanban benzeri)"]
    cons: ["En pahalı seçenek (L), geri alması zor", "Merge conflict ekranı belirsiz", "Hook, port ve oturum keşfini etkiler"]
recommended: 1
decision: Panelin yönettiği worktree, merge / discard butonlarıyla
note: Bu detaylı düşünülmeli ama. Amaç birden fazla non-blocking işin aynı anda yapılabilmesi ve sonra merge ve inceleme aşamaların olması. Vibe kanban hoşuma gitti. Ancak geri alması zor olduğu için her detay ve bu ürünle ilgi iyi tasarlanmalı. Oturumlar ile bağlantıda düşünülmesi gerek ayrı bir kısım
decided_at: 2026-12-16T15:42:22.752Z
---

**Bağlam:** Bugün paralel oturumlar aynı working tree'de çalışıyor. Spec §4 worktree oturumlarını listelemiyor. Katılımcıların hepsi bunun insan kararı olduğunda ve [[MD-004]] (M9) dışında kaldığında uzlaştı; architect ve researcher önce küçük bir spike istiyor; architect bu kararın da spike'tan sonra sorulmasından yanaydı.

**Kanıt:**

- Claude Code'da yerleşik destek var: `claude --worktree <ad>`, `.claude/worktrees/<ad>/` altında açılıyor ([doküman](https://code.claude.com/docs/en/worktrees.md)).
- Bu projede iki Claude hesabında 9 oturum var. Biri 3 gün açık kalmış, diğer 8'i onun açık olduğu süreye denk geliyor ve hepsi kısa. Aynı anda dosya değiştirip değiştirmedikleri ölçülmedi. Ana repo dışında worktree yok.

**Öneri neden 1:** Çakışma yaşandığına dair kanıt yok. Öneri moderatörün; katılımcılar seçenekler arasında oy kullanmadı. Paralel agent'ları sık çalıştırıyorsan 2 daha doğru.

**Bekleyen:** Yalnız worktree işi. M9 bunu beklemez.
