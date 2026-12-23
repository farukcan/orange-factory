---
title: Milkdown Crepe round-trip spike'ını yap
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

Atılacak kod, yarım günle sınırlı. Amaç [[MD-026]]'nın dayandığı varsayımları Crepe'in kendisiyle ölçmek. Girdi: `docs/` altındaki tüm markdown gövdeleri.

## Geçme ölçütleri

- [ ] Dokunmadan açıp kapatınca 0 bayt fark, "kaydedilmemiş" görünmüyor.
- [ ] Tüm gövdelerde anlam kaybı 0: `[[ID]]`, link, `![](/yol)`, tablo, görev listesi, kod, mermaid, HTML ve yorumlar. Giriş ve çıkışın mdast'i eşit (konum ve boşluk hariç).
- [ ] Gövdelerin en az %90'ı aynı (baş / son boş satır hariç); kalan farklar tür tür listeli ve prettier türünden: boşluk, escape, tablo hizası ([[HD-012]]).
- [ ] Çıktı kararlı: editörden geçmiş gövde ikinci kez geçince 0 bayt fark.
- [ ] Desteklenmeyen sözdizimi (ör. dipnot) silinmiyor; desteklenen ve desteklenmeyenlerin listesi yazılı.
- [ ] `/` menüsü ve araç çubuğu `<dialog>` içinde kırpılmıyor, klavyeyle kullanılıyor, ekran okuyucu adları var.
- [ ] Açık ve koyu tema panelin renkleriyle uyuyor; Türkçe karakter girişi, geri al ve Tab ile çıkış çalışıyor.
- [ ] React 19 + Vite build çalışıyor, dışarıya istek yok, giriş bundle'ı büyümüyor. Editör chunk'ının boyutu yazılıyor.

## Çıktı

1. Sonuçlar ve gerçek diff örnekleri bu karta.
2. Geçerse: kısa bir SPEC (kayıp politikası, desteklenen sözdizimi) ve editörün yapım JOB'ları açılır.
3. Crepe geçmezse aynı ölçütler `@milkdown/kit` ile denenir. Anlam kaybı kalırsa 008 durur, alternatiflerle yeni HD açılır.

**Doğrulama:** her ölçütün yanında ölçülen sonuç yazılı; spike kodu repo'ya girmedi.
