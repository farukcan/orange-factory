---
title: Satır notu, Atılanlar listesi, Agent'a çözdür ve archive script'i ilk sürümde yok
status: active
created: 2026-12-16
meeting: MTG-003
---

**Karar:** İlk sürümde şunlar yok:

- **Diff satırına not:** yerine incelemede tek bir not kutusu; "Geri gönder" onu mesaj olarak yollar.
- **"Atılanlar" listesi / panelden geri getirme:** gizli ref yine yazılır ([[MD-013]]). Discard dialoğu "geri getirebilirsin" diye vaat etmez; ref adını ve kopyalanabilir `git branch <ad> refs/orange-factory/discarded/<KART>` komutunu gösterir.
- **Ayrı "Agent'a çözdür" özelliği:** conflict'te birincil buton "Geri gönder"in conflict listesiyle önceden doldurulmuş hali; ek kod yok. Conflict sonucu `Dialog`'a sığmaz (onayda kapanıyor), ayrı panelde gösterilir.
- **`worktree.archive` script'i:** yalnız `worktree.setup` kalır.

**Gerekçe:** Her biri ilk sürümün değerine eklemeden yüzey açıyor; kullanım kanıtı yok (YAGNI). Görünmeyen bir yolu vaat etmemek için dialog metni değişti (designer).

**İtirazlar:** designer Tur 1'de "Atılanlar" listesini ve satır notlarını istedi, "Agent'a çözdür"ü birincil gördü; Tur 2'de en küçük sürüm olarak bu hali kabul etti. researcher `archive` önerisini geri çekti.

**Etkilediği işler:** [[SPEC-003]] "İnceleme", "Merge", "Geri alınabilirlik", "Klasör ve kurulum"; A2 ve A3 planları. Ertelenenler istenirse IDEA kartı olur.
