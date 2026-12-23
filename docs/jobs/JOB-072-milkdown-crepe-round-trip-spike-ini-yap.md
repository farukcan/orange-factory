---
title: Milkdown Crepe round-trip spike'ını yap
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

Atılacak kod, yarım günle sınırlı. Amaç [[MD-026]]'nın dayandığı varsayımları Crepe'in kendisiyle ölçmek. Girdi: `docs/` altındaki tüm markdown gövdeleri.

## Geçme ölçütleri

- [x] Dokunmadan açıp kapatınca 0 bayt fark, "kaydedilmemiş" görünmüyor.
  **186/186**, değişiklik olayı 0 (`preserveSource` açık).
- [x] Tüm gövdelerde anlam kaybı 0: `[[ID]]`, link, `![](/yol)`, tablo, görev listesi, kod, mermaid, HTML ve yorumlar. Giriş ve çıkışın mdast'i eşit (konum ve boşluk hariç).
  **186/186 eşit**, iki küçük ekle. Eksiz Crepe 122 gövdede `[[ID]]`'yi `\[\[ID]]` yapıyor, kod bloğunun dil sonrası bilgisini siliyor. 1786 ayrı tek harflik düzenlemede de kayıp 0.
- [x] Gövdelerin en az %90'ı aynı (baş / son boş satır hariç); kalan farklar tür tür listeli ve prettier türünden: boşluk, escape, tablo hizası ([[HD-012]]).
  **186/186** (`preserveSource` açık). Kapalıyken 162/186 (%87), yani eşiğin altında: editör bu ayara bağlı.
- [x] Çıktı kararlı: editörden geçmiş gövde ikinci kez geçince 0 bayt fark.
  **186/186**, baştan yazılmış halde de.
- [x] Desteklenmeyen sözdizimi (ör. dipnot) silinmiyor; desteklenen ve desteklenmeyenlerin listesi yazılı.
  62 örnekte denendi, görünen içerik silinmiyor. Tek istisna: hiç kullanılmayan `[ad]: url` tanımı, `preserveSource` kapalıyken düşüyor. Liste [[SPEC-005]].
- [x] `/` menüsü ve araç çubuğu `<dialog>` içinde kırpılmıyor, klavyeyle kullanılıyor, ekran okuyucu adları var.
  **Crepe'in kendi hali geçmedi:** boş yeni kart formunda menü kırpılıyor, menüde hiç rol yok, araç çubuğundaki Esc dialog'u kapatıyor. Crepe'in kendi ayarları ve ~50 satırla düzeldi, tekrar ölçüldü. Ekran okuyucunun kendisiyle denenmedi.
- [x] Açık ve koyu tema panelin renkleriyle uyuyor; Türkçe karakter girişi, geri al ve Tab ile çıkış çalışıyor.
  Çalışıyor (Tab için `tabIndent: false`). Hepsi geri alınınca metin kaynakla aynı.
- [x] React 19 + Vite build çalışıyor, dışarıya istek yok, giriş bundle'ı büyümüyor. Editör chunk'ının boyutu yazılıyor.
  Giriş bundle'ı +0,3 KB (lazy import satırı). Editör chunk'ı **1039 KB / 329 KB gzip** (`CrepeBuilder`), `Crepe` sınıfıyla 1727 / 535 KB; CSS 92 KB. Dışarıya istek 0.

## Çıktı

1. Sonuçlar ve gerçek diff örnekleri bu karta.
2. Geçerse: kısa bir SPEC (kayıp politikası, desteklenen sözdizimi) ve editörün yapım JOB'ları açılır.
3. Crepe geçmezse aynı ölçütler `@milkdown/kit` ile denenir. Anlam kaybı kalırsa 008 durur, alternatiflerle yeni HD açılır.

**Doğrulama:** her ölçütün yanında ölçülen sonuç yazılı; spike kodu repo'ya girmedi.

## Sonuç

**Crepe geçti** (7.26.1), `preserveSource` açık ve yukarıdaki eklerle. `@milkdown/kit`'i ayrıca denemeye gerek kalmadı. Ölçüm gerçek tarayıcıda, panelin kendi `ModalFrame`'i ve CSS'iyle yapıldı.

Açılanlar: [[SPEC-005]] (onay bekliyor), [[AD-004]], [[JOB-077]], [[JOB-078]], [[JOB-079]].

**Diff örnekleri.** `preserveSource` açıkken bunlar yalnız düzenlenen blokta çıkar; tabloda bir harf bütün tabloyu yeniden hizalar:

```diff
-| Sekme | `+` ne açar |
-|---|---|
+| Sekme                    | `+` ne açar              |
+| ------------------------ | ------------------------ |

-ilk arama 0,78 sn, sonrakiler ~4 ms, bellekte ~3 MB.
+ilk arama 0,78 sn, sonrakiler \~4 ms, bellekte \~3 MB.
```

Üçüncü tür: liste öğeleri arasına boş satır. Fark çıkan 24 gövdenin satırları kısaltılmış listeden okundu, hepsi tek tek açılmadı; anlam eşitliği ise 186'sında da mdast ile ölçüldü.

**Yapım işine notlar:**
- `docs/spec.md`'de (46 KB) tek düzenlemeden sonra markdown üretmek 0,7 sn'ye kadar sürdü; her tuşta çağrılmamalı.
- Tek bloklu gövdede baştaki boş satır düzenlemede düşüyor; boş satırlar editöre verilmemeli.

**Denenmedi:** VoiceOver, dar ekran, görsellerin panel adresinden yüklenmesi, çalışan panelle uçtan uca (sandbox port açtırmıyor; sayfa `file://` ile açıldı).

- panel: todo → doing · work.start · 2026-12-23 18:48
