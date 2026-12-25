---
title: Görsel editörde formül içindeki ters bölü kaybını gider
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]] testinde bulundu. [[SPEC-005]] formülü "korunur" sayıyor, anlam kaybını kabul etmiyor.

**Tekrar:** gövdesi `$\{x\}$ metin` olan dosyayı görsel editörde aç, aynı paragrafa bir harf ekle, markdown'ı al.

- **Olan:** `${x}$ metin…`; ters bölüler gider, formülün anlamı değişir.
- **Olması gereken:** `$\{x\}$` aynen kalır. Dokunulmayan blokta zaten kalıyor.

Panel formül çizmiyor ve `docs/`'ta örneği yok; öncelik düşük. Düzeltmek pahalıysa [[SPEC-005]]'e bilinen sınır olarak yazılır.

**Doğrulama:** `test/visual-editor.test.ts`'e `$\{x\}$` örneği.

## Sonuç

Neden: markdown okunurken `\{` kaçış sayılıp `{` oluyordu, ters bölü editöre hiç ulaşmıyordu. Yeni `web/src/files/visual/math-escapes.ts` okurken formüldeki LaTeX kaçışlarını metinde tutuyor, yazarken aynen geri veriyor. Editörde formül artık ham görünür: `$\{x\}$`. `$5 and $6` gibi fiyatlar formül sayılmaz.

- Testler: `$\{x\}$`, `$$` bloğu, alıntı, görev, tablo ve link içi formül, elle yazılan formül. Düzeltme kapatılınca 13'ü düşüyor.
- Review'da çıkan hata düzeltildi: `\\$HOME and \\$PATH` her düzenlemede ters bölüleri katlıyordu; testi var.
- Typecheck ve build temiz. Tam koşuda yalnız `port` (`EPERM`) ve `cards-api` (`EMFILE`) düşüyor, ikisi de sandbox kaynaklı.
- `mdast-util-from-markdown` devDependency oldu: yalnız tipleri için, lockfile'da zaten vardı.
- Tarayıcıda denenmedi.

**Kalan sınırlar** [[SPEC-005]]'te. En sık görüleceği: düzenlenen blokta `$x_{1}$` → `$x\_{1}$`; bu işten önce de vardı.

### QA, 2026-12-24

Kabul ölçütü sağlanıyor: `$\{x\}$ metin` düzenlenince aynen kalıyor. Merge'e engel görülmedi.

- 4000 rastgele metin, eski kodla karşılaştırmalı: tekrar düzenlemede ters bölü katlanmıyor, hata yok. 9 metinde yeni kayıp çıktı, nedeni [[JOB-105]].
- Başlık, dipnot, iç içe liste, vurgu, satır sonu, tablo, uyarı kutusu ve `[[ID]]` yanındaki formül aynen kalıyor.
- Yavaşlama yalnız tek dev paragrafta: 500 formüllü satır 0,13 sn → 1 sn, 2000 satır 0,6 → 14 sn. Gerçek dosyada beklenmez, job açılmadı.
- Link başlığındaki formül (`[a](b "$\{x\}$")`) yine kaybediyor; önceden de böyleydi, [[SPEC-005]]'e eklendi.
- Tarayıcıda yine denenmedi: sandbox port açtırmıyor.

- panel: todo → doing · work.start · 2026-12-24 01:58
- panel: review → done · work.merge · 2026-12-24 02:18
