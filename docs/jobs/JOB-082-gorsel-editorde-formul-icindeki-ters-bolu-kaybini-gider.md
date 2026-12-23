---
title: Görsel editörde formül içindeki ters bölü kaybını gider
status: todo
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
