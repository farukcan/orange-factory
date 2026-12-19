---
title: A1'i doğrula, review et ve kullanım notunu yaz
status: done
created: 2026-12-17
plan: PLAN-011
---

- typecheck, test, build, `validate docs`; gerçek oturumla SPEC-003 A1 "Kabul" listesi.
- Review (post-change-review) ve dokümanlar (`docs/spec.md`, README, [[SPEC-003]] "Doğrulananlar").
- Kullanım notu: kaç paralel iş yapıldı, Bash ana klasöre kaçtı mı, kurulum ne kadar sürdü.

## Kullanım notu (A2 onayına girdi)

Deneme projesi küçük bir npm repo'suydu; bu repo'da henüz gerçek iş yapılmadı.

- **Paralel iş:** aynı anda 2 (JOB + JOB, farklı agent'larla). Toplam 4 worktree açıldı, biri haritasız sınıftan.
- **Bash ana klasöre kaçtı mı:** kod ve dosya yazımı hayır, hepsi reddedildi. Tek sızıntı: `git checkout -b` ana
  klasörün HEAD'ini değiştirmedi ama ortak `.git`'te yeni branch bıraktı.
- **Kurulum:** Başlat'tan oturuma ~7 sn, `npm ci` dahil. Büyük repo'da ölçülmedi.
- **Denemede bulunup düzeltilen:** commit'lenmemiş agent worktree'de yok ve Claude Code sessizce agent'sız çalışıyordu;
  panel artık 409 ile söylüyor.
- **Review'un bulduğu, düzeltilen:** rozette iki yanlış pozitif (Claude Code'un kendi başlattığı tur; terminalde sürdürülen
  oturum), branch değiştiren worktree'nin karttan kopması, git hatasında oturum listesinin düşmesi, "Tümünü uygula"nın
  yerelde değişmiş sınıfı bozması, panel kapanınca süren kurulum, kopuk symlink'ten geçen Edit.
- Ayrıntı: [[SPEC-003]] "A1 denemesi".
