---
title: M11'i doğrula, review et ve dokümanları güncelle
status: done
created: 2026-12-22
plan: PLAN-015
---

[[PLAN-015]] kapanışı; [[JOB-063]], [[JOB-064]] ve [[JOB-065]] bitince.

- typecheck, test, build, `validate docs`; üç özellik tarayıcıda birlikte (koyu temada dropdown ve anan oturumlar listesi dahil).
- post-change-review.
- `docs/spec.md`: §1 "Tema" ve "Port" satırları, §4 (anan oturumlar), §7 (sidebar, guard). README. [[KNW-001]] ve [[KNW-003]] ("yalnız light").

## Elle doğrulama (insan, gerçek panellerle)

Panel bu worktree'nin build'inden çalışmalı. `W=/Users/farukcan/.orange-factory/worktrees/orange-factory-6487ec6e/HD-009`.
Kayıtta yalnız yeni sürümle açılan paneller görünür; açık eski panelleri (ana klasördeki dahil) önce kapat.

Worktree'de `node_modules` yok. Başlamadan: `ln -s /Users/farukcan/Projects/orange-factory/node_modules $W/node_modules`.
Bitince, merge'den önce: `rm $W/node_modules` (symlink git'e untracked görünür, commit'e girmemeli).

1. Panel A: `cd /Users/farukcan/Projects/orange-factory && node $W/bin/orange-factory.js`. Panel B: ikinci terminalde boş
   bir klasörde aynı komut (`mkdir -p /tmp/of-b && cd /tmp/of-b && node $W/bin/orange-factory.js`).
2. A'yı `127.0.0.1` adresiyle aç: en geç 10 sn'de proje adı listeye dönüşmeli. B'ye geç, geri dön (403 olmamalı); klavyeyle
   (Tab + Enter) de dene; geçtiğin sayfada F5 ve tarayıcının geri tuşu çalışmalı.
3. A'yı `http://localhost:<port>` ile aç: adres `127.0.0.1`'e dönmeli.
4. B'yi Ctrl+C ile kapat: A'da liste en geç 10 sn'de (ya da açınca) B'yi bırakmalı, ad düz yazıya dönmeli.
5. Ana klasörde terminalde `claude` açıp "JOB-066" geçen bir mesaj yaz; JOB-066 kart sayfasını aç (ya da yenile): oturum
   "Bu kartı anan oturumlar"da görünmeli, parçaya tıklayınca o mesaj açılmalı. Panelden ana klasörde başlatılan bir oturumla da dene.
6. Hiç anılmayan bir kartta boş durum yazısını gör; kart sayfası açıkken paneli durdurup başka karta geçince hata satırını gör.
7. Sidebar'da Sistem / Açık / Koyu: Genel bakış, kartlar (tablo, kanban, ağaç, timeline, detay), Kararlar, oturum akışı,
   Dosyalar (editör, mermaid), Git (diff), Akış, Harcama, Hesaplar ve bir dialog iki temada okunuyor mu; Sistem seçiliyken
   OS temasını değiştir; F5'te yanlış tema yanıp sönmemeli.

## Sonuç

`of/HD-009`'da M11 review edildi. typecheck, server `tsc`, vite build, `validate docs` temiz; vitest 201/203
(kalan 2 sandbox'ta bilinen: `port.test.ts`, file events).

- Güvenlik ya da davranış hatası bulunmadı. Düzeltilen: taşınan renkleri hâlâ "beyaz / base.css" diye anlatan 4 yorum,
  `panels.ts`'e bilinen sınır notu, panelin canlılık yoklamasının guard'dan geçtiğine dair test.
- Docs: `spec.md` §7 (iki sınır), README (üç özellik, guard istisnası), [[KNW-001]] güncellendi; [[KNW-003]] zaten günceldi.
- Elle adımlar gerçek panellerle koşuldu: 1-4, 6 ve 7 geçti. 5'in panelden başlatılan oturum yarısı denenmedi (sentetik
  transcript kullanıldı).
