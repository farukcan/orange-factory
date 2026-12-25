---
title: Başlat'tan önce commit'lenmemiş kartlar unutulmasın
status: accepted
created: 2026-12-23
---

Karar değil, insanın üzerinde düşüneceği not.

## Sorun

Worktree, ana klasördeki branch'in son commit'inden açılır; commit'lenmemiş kartlar gitmez. İki iş arasında commit unutulursa agent:

- yeni kartı bulamaz (başlattığı kart hariç: prompt onun ana klasördeki yolunu verir),
- eski statüyü ve eski kararı görür, yapılmış işi yapılmamış sanabilir.

Unutmak kolay, çünkü commit'siz değişikliği panelin kendisi de üretir: Başlat ve Merge statüyü ana klasördeki karta yazar, commit'lemez.
Örnek (2026-12-23): [[JOB-068]] merge edildi, kartı ana klasörde `done`, son commit'te `todo` kaldı.

**Bugün olan:** Başlat dialog'u commit'siz değişikliklerin gelmeyeceğini genel bir cümleyle söyler. O an commit'siz kart olup olmadığını,
hangileri olduğunu söylemez.

## Seçenekler

1. **Uyar:** Başlat dialog'u commit'siz kartları listeler, istenirse oradan commit'letir. Maliyet: küçük. Commit yine insanın elinde.
2. **Panel kendi yazdığını commit'lesin:** Başlat ve Merge'ün statü değişikliği kendiliğinden commit'lenir. Maliyet: orta. Geçmişe çok sayıda
   küçük commit girer; insanın aynı karttaki yarım düzenlemesi ne olacak? Agent'ların ve insanın yazdığı kartları çözmez.
3. **Kartları worktree'ye taşı:** açılışta commit'siz `docs/` değişiklikleri kopyalanır. Maliyet: orta. Aynı değişiklik iki yerde olur,
   incelemede işin diff'ine karışır ve merge'de çakışabilir.
4. **Agent kartları ana klasörden okusun:** prompt'a bir cümle. Maliyet: çok küçük. Agent kuralı unutabilir; kartlar koddan yeni olabilir.

**Ön öneri:** 1. En ucuzu değil ama sorunu tam unutulduğu anda gösterir ve git geçmişine kendiliğinden bir şey yazmaz.

## Düşünülecek

- Uyarı yalnız kartlar için mi, commit'siz kod için de mi?
- Uyarı yeter mi, yoksa Başlat engellensin mi?
- Açık worktree'ler: `main`'e sonradan giren kart ve kararlar oraya nasıl ulaşacak?

Worktree tasarımı: [[SPEC-003]].

## Toplantı sonucu ([[MTG-007]])

Kabul, daraltılarak ([[MD-030]]), iş: [[JOB-096]]. "Agent yeni kartı bulamaz" gerekçesi büyük ölçüde geçersiz çıktı: worktree oturumuna kartları ana klasörden okuması zaten söyleniyor. Gerçek eksik, commit'siz kod, agent ve ayar dosyaları; dialog onları listeleyecek.
