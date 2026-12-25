---
title: Başlat dialog'larında mesaja ek dosya desteği ver
status: done
created: 2026-12-24
plan: PLAN-019
story: STORY-015
---

Kurallar: [[MD-033]]. [[JOB-119]]'dan sonra; [[JOB-113]] ile aynı anda yapılmasın.

## Yapılacaklar

1. [[JOB-119]]'un ek alanını `StartDialog.tsx` ve `StartWorkDialog.tsx`'te kullan, kopyasını yazma.
2. Worktree'de açılan oturum eki okuyabilmeli; gereken izin [[JOB-118]]'in sonucundadır.

## Kabul ölçütleri

- [x] Yeni oturum, sürdürme ve karttan başlatma dialog'larında ek eklenir ve agent onu okur.
- [x] Oturum başlatılamazsa dialog açık, metin ve ekler yerinde kalır.
- [x] Ek alanı dar ekranda dialog'un düğmelerini ekran dışına itmez.

- panel: todo → doing · work.start · 2026-12-25 21:19

## Sonuç (2026-12-25)

Kod `of/JOB-120` branch'inin worktree'sinde, commit'lenmedi.

- Ortak `MessageField` (metin + JOB-119'un `useAttachments`'ı) `StartDialog` ve `useStartWork`'te. Bu yüzden "Agent'a yazdır", kararla sürdürme ve kanban'dan başlatma dialog'larında da ek var.
- Composer'daki ekler sürdürme dialog'una yol metni olarak değil, kaldırılabilir ek olarak geçer; 5 dosya sınırı ikisi için ortaktır.
- Yükleme sürerken ya da başarısızken "Başlat" kapalıdır.
- Bütün dialog'larda düğme satırı artık altta sabit durur ve dar ekranda alt satıra geçer.

**Denendi**
- Tarayıcı (arka plan sekmesi, sentetik yapıştırma ve bırakma, başlatma isteği sahte): yeni oturum, sürdürme, karttan ve kanban'dan başlatma. Başarısız başlatmada metin ve ekler kaldı; 1100, 360 ve 320 px'te 5 ekle düğmeler görünür; ilk odak değişmedi.
- Gerçek `claude -p` (`haiku`, ana klasör): dialog'un yüklediği dosyayı aynı mesaj biçimiyle okudu.
- Testler: yalnız `cards-api.test.ts`'teki dosya izleme testi düştü (sandbox `EMFILE`).

**Denenmedi**
- Dialog'dan gerçek bir worktree oturumu açıp ek okutmak. Mesaj biçimi ve izin JOB-119 ile aynı; orada worktree'de `claude -p` ile denendi.

**Bilinen sınır:** "Başlat"a basıldıktan sonra, oturum açılırken eklenen dosya mesaja girmez.

## QA (2026-12-25)

Denetlenen: `of/JOB-120` worktree'sindeki commit'lenmemiş diff. Üç kabul ölçütü karşılanıyor; kalma nedeni bu diff'in getirdiği bir klavye sorunu.

**Koşulan**
- `typecheck`, server `tsc` ve web `vite build`: temiz.
- `vitest`: 944 testten 942'si geçti. Düşen ikisi bilinen sandbox hataları (`card-work` CLI, `file events` `EMFILE`).
- Headless panel (geçici klon, İngilizce arayüz, sentetik bırakma, başlatma isteği sahte):
  - Yeni oturum, sürdürme, karttan ve kanban'dan başlatma: ek yolları mesaja giriyor; başarısız başlatmada dialog, metin ve ekler kalıyor.
  - Yalnız ek, metinsiz başlatma; altıncı dosyanın reddi; yükleme sürerken ve başarısızken "Başlat" kapalı.
  - Sürdürmede composer'ın eki dialog'a geçiyor; dialog'a bırakılan dosya composer'a eklenmiyor; vazgeçince composer'ın metni ve eki duruyor; başarılı başlatmada dialog kapanıyor.
  - 1100, 360 ve 320 px'te düğmeler ekran içinde ve tıklanabilir.

**Sorun: dar ekranda üç düğmeli dialog'da klavye odağı düğme satırının altında kalıyor**
- Adımlar: pencere 320×480 → kanban'da kartı Alt+→ ile `auto` aşamaya taşı ("Taşı ve çalıştır" dialog'u) → 5 dosya ekle → mesaj kutusundan Tab ile ilerle.
- Olan: odaklanan "Kaldır" düğmesi (ör. 5. dosyanınki) sabit düğme satırının arkasında, görünmüyor. 360×640'ta "Permission mode" seçimi de aynı şekilde örtülüyor.
- Olması gereken: odaklanan öğe düğme satırının üstünde görünür.
- Neden: satır iki sıraya kırılınca 94 px oluyor, `components.css`'teki `.dialog { scroll-padding-bottom: 64px }` tek sıraya göre. Türkçe arayüzde satır 390 px genişlikte de 94 px (odak örtülmesi Türkçede denenmedi).
- Çözüm (tarayıcıda denendi): `scroll-padding-bottom: 104px`; 320 ve 360 px'te örtülen öğe kalmadı.
- Otomatik test eklenmedi: projede yerleşim ölçebilen bir test ortamı yok.

**Not (düşürmüyor)**
- "Agent / skill → Claude yazsın", toplantı başlatma ve Init formunda ek alanı yok; kabul ölçütlerinin saydığı üç dialog değil. [[STORY-015]]'teki "Başlat dialog'ları" bunları da kastediyorsa ayrı iş gerekir.
- Sürdürme dialog'unda eklenen dosya "Vazgeç" ile gider; composer'a dönmez (metin düzenlemesi gibi).

**Denenmedi:** gerçek agent'ın eki okuması (ana klasör ya da worktree; yukarıdaki "Sonuç" ve [[JOB-119]] esas alındı), gerçek pano yapıştırması, Finder'dan sürükleme, koyu dışı tema, lightbox'ın düğme satırı.

QA: kaldı

- panel: review → doing · work.send_back · 2026-12-25 21:42

## QA sonrası düzeltme (2026-12-25)

`components.css`: `.dialog`'un `scroll-padding-bottom` değeri 64 → 104 px (iki sıralı düğme satırı 94 px).

**Ölçüldü** (arka plan sekmesi, Türkçe arayüz, 5 ek, gerçek Tab ve Shift+Tab): yeni oturum, karttan ve kanban'dan başlatma; 320×480, 360×640, 390×700, 1100×800. Sürdürme dialog'u bu turda ölçülmedi (aynı `StartDialog`). Düğme ve seçimlerde örtülen öğe kalmadı; kanban 320×480'de 64 px ile aynı ölçüm QA'nın hatasını veriyor.

**Kalan:** kanban dialog'unda (320 ve 360 px) Tab ile mesaj kutusuna gelince kutunun alt 37 px'i düğme satırının altında. Tarayıcı `textarea`'da yalnız imleci görünür alana kaydırıyor: imleç satırı görünür, yazılan okunur.

## QA (2026-12-25, ikinci tur)

Denetlenen: aynı worktree'nin commit'lenmemiş diff'i ve QA sonrası düzeltme. Üç kabul ölçütü karşılanıyor, önceki turun sorunu giderilmiş.

**Koşulan**
- `typecheck`, server `tsc`, web `vite build`: temiz.
- `vitest`: 944 testten 942'si geçti. Düşenler: `file events` (`EMFILE`, bilinen sandbox hatası) ve `merge.test.ts`'te bir test (yaklaşık 5 sn'de düştü; dosya tek başına koşulunca 7/7 geçti, büyük olasılıkla yük altında timeout; bu diff `merge`'e dokunmuyor).
- Geçici klonda panel, Türkçe arayüz, 5 ek (uzun adlı), gerçek Tab ve Shift+Tab:
  - Yeni oturum (320×480, 360×640, 1100×800): sahte başarısız başlatmada dialog, 5500 karakterlik metin ve 5 ek kaldı; düğmeler ekran içinde, yatay taşma yok.
  - Karttan ve kanban'dan başlatma (320×480, 360×640, 390×700): düğmeler ekran içinde, yatay taşma yok, düğme ve seçimlerde örtülen öğe yok.

**Not (düşürmüyor)**
- Kanban dialog'unda 360×640'ta mesaj kutusunun alt 23 px'i düğme satırının altında kaldı (yukarıda yazılan bilinen sınır). Kutu tamamen örtülmüyor.

**Denenmedi:** sürdürme dialog'u (bu turda; ilk turda denendi, sonrasında yalnız CSS değeri değişti), gerçek agent'ın eki okuması, gerçek pano yapıştırması ve Finder'dan sürükleme.

QA: geçti

- panel: review → done · work.merge · 2026-12-25 21:54
