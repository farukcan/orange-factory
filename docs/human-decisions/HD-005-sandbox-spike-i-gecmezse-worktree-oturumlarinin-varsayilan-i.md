---
title: Sandbox spike'ı geçmezse worktree oturumlarının varsayılan izin modu ne olsun?
status: decided
created: 2026-12-16
priority: normal
session: 8ebcdd63-70ab-43cd-80da-8be368999a07
meeting: MTG-003
options:
  - title: "`acceptEdits`: dosya düzenlemesi sorulmaz, her Bash komutu izin ister"
    pros: ["Bash ana klasöre soru sormadan yazamaz (spec denemesinde engellendi)", "Edit guard ile birlikte ana klasör iki yoldan korunur", "Katılımcıların çoğunun önerisi (architect, designer, developer, qa, researcher)"]
    cons: ["Bash'li her adımda izin sorusu gelir; paralel işler insanı bekler, non-blocking amacı zayıflar", "Paralel oturum sayısı arttıkça soru sayısı da artar"]
  - title: "`auto` + Edit guard + başlatma dialoğunda açık uyarı"
    pros: ["İşler insanı beklemeden ilerler (HD-003'teki non-blocking amacı)", "Edit/Write ana klasördeki koda yine yazamaz"]
    cons: ["Bash ana klasördeki koda sorulmadan yazabilir (spec denemesinde yazdı); koruma yalnız prompt'taki yasak", "Kaza fark edilmezse merge öncesi ana klasör kirlenir"]
recommended: 1
decision: "`auto` + Edit guard + başlatma dialoğunda açık uyarı"
decided_at: 2026-12-16T18:18:35.762Z
---

**Bağlam:** [[MTG-003]] toplantısında worktree oturumlarında Bash'in ana klasöre yazma açığı konuşuldu. Uzlaşma [[MD-012]]: A1'de 1 günlük Claude Code sandbox spike'ı yapılacak. Geçerse varsayılan `auto` + sandbox + Edit guard olur ve bu karta gerek kalmaz. **Bu soru yalnız spike geçmezse geçerli.** Katılımcıların hepsi bunun bir değer seçimi olduğunda uzlaştı: güvenlik mi, işlerin insanı beklemeden ilerlemesi mi.

**Kanıt:** [[SPEC-003]] "Doğrulananlar": `auto` modda agent ana klasördeki koda Edit ve Bash ile sorulmadan yazdı; `acceptEdits`'te engellendi. Panelin `PreToolUse` hook'u Edit'i engelliyor, Bash'i engellemiyor.

**Öneri neden 1:** Ana klasörün korunması bu işin temel kuralı ("ana klasör hiçbir zaman conflict'li kalmaz", "geri alması zor"). product-manager 2'yi savundu: `acceptEdits` non-blocking amacını bozar. Seçim başlatma dialoğunda her oturum için yine değiştirilebilir; bu karar yalnız varsayılanı belirler.

**Bekleyen:** Yalnız spike geçmezse A1'in varsayılan modu. A1'in geri kalanı bunu beklemez.
