---
title: Projenin durumu
status: done
created: 2026-12-21
participants:
  - architect
  - designer
  - developer
  - product-manager
max_rounds: 3
session: 8388407b-a82f-437e-9d1d-7d9e14c1aaa4
---

projede neler eksik neler tamamlanmadı?

Moderatörün çıkardığı odak: kartlara göre her şey `done` (PLAN-001…014, FEAT-001…010, SPEC-004 done, JOB'ların hepsi done). Soru: kartların
dışında, kod / doküman / ürün tarafında ne eksik ya da yarım? Sıradaki iş ne olmalı?

Moderatörün ön gözlemleri (kontrol edilsin):
- `docs/knowledge/` boş (KNW kartı yok), oysa CLAUDE.md "ürün bilgisi orada, işe başlamadan oku" diyor.
- `docs/spec.md` §9 milestone tablosu M9'da bitiyor; M10 (PLAN-014, FEAT-010, SPEC-004 proje akışı) yok.
- Commit'lenmemiş: JOB-060 (done), SPEC-003 / SPEC-004 metin güncellemeleri, bu toplantı kartı.
- JOB-060 madde 3 panelin kendisinde elle denenmedi (sandbox'ta `listen EPERM`); vitest 185/188 (3 "bilinen sandbox hatası").
- SPEC-003: sandbox'ın hiç kurulamadığı makine denenmedi; büyük repo'da worktree kurulum süresi ölçülmedi.
- SPEC-004 "Sapmalar": "Geri gönder"de `by_agent` cümlesi silinemez; agent'ı bulunamayan `auto` aşama sessizce başlamaz (yalnız log).
- `docs/ideas` içindeki 5 fikir `accepted` ama M7–M8'de yapıldı; kapatılıp kapatılmadığı belirsiz.

## Tutanak

### Tur 1

**architect:** Moderatörün üç gözlemini doğruladı (knowledge boş, §9'da M10 yok, commit'lenmemiş dosyalar). Listede olmayan iki kritik şey buldu. Birincisi: `index.yaml` şeması `.strict()`, panel sürümsüz çalışıp `badge` yazıyor; pin'li eski CLI (`0.1.2`) bunu reddediyor ve `card new` düşüyor (moderatör `.strict()`'i kodda doğruladı; CLI'nin davranışını çalıştırmadı). Önerisi: bilinmeyen anahtar hata değil uyarı olsun. İkincisi: yerelde push edilmemiş 7 commit var, uzakta `v0.1.2` release commit'i olabilir; sıra: elle test → commit → `pull --rebase` → push → pin güncelle. Orta: `auto` uyarısı yalnız log'da; §9 ve KNW. Düşük: `panel-process.ts` ve `App.tsx` 100 satırı geçiyor, büyük repo ölçülmedi. Vitest için "188/188 geçiyor" ve "kalan 3 hata sandbox'tan" diyor; ikisi birbiriyle çelişiyor.

**designer:** Moderatörün gözleminden dördünü doğruladı. Öncelik: (1) `auto` aşamanın agent'ı yoksa sessiz başarısızlık, akış sayfasında uyarı rozeti; (2) `ErrorLine` düz `<p>`, `role="alert"` yok, ekran okuyucu kayıt/merge/discard hatalarını duymaz; (3) Geri gönder'de `by_agent` cümlesi silinemiyor, Başlat'la tutarsız; (4) knowledge boşken ilk açılış belirsiz, akış sayfasında boş durum açıklaması yok; (5) select genişlikleri gerçek tarayıcıda dar ekranda denenmeli; (6) odak halkası ve kontrast taranmalı. Önerisi: küçük bir JOB, sonra KNW ve §9.

**developer:** `npx vitest run` ile **31 dosya, 188/188 geçti**, typecheck temiz; "3 bilinen sandbox hatası" notu eskimiş ya da ortama özgü. `server`, `shared`, `web/src` altında 100 satırı geçen 17 dosya var, gerekçe yorumu yok (`manager.ts` 170, `shared/sessions.ts` 166, i18n sözlükleri, `panel-process.ts`, `router.ts`, `paths.ts`). ~28 `shortcut:` yorumu, TODO/FIXME yok; riskliler: `save.ts` (check+write atomik değil), `install.ts` (rollback yok), `finish.ts` (zincir yarıda kesilirse kart iki kez taşınabilir), `search.ts` (katastrofik regex). IDEA'lar yapılmış; README güncel. Öncelik: commit; §9 + IDEA; KNW; 100 satır kuralı için karar (yalnız iki büyük dosyayı bölmeyi önerir); `save.ts` için kilit.

**product-manager:** FEAT-001…009 için geriye dönük story'ye karşı. IDEA şemasında `done` yok, `accepted` zaten son durum; eksik olan IDEA-001, 002, 004, 005'in JOB'a linki. Yerel `main` `origin/main`'den 7 commit önde (fetch yapmadı), npm'de 0.1.2, pin 0.1.1: M10 kullanıcıya ulaşmadı. Sıra: (1) yayın, (2) tek JOB'luk doküman borcu (§9, 3 KNW kartı, IDEA→JOB linkleri), (3) temiz projede Init → kart → Başlat → İncele → Merge elle testi, (4) `auto` uyarısı. İnsan kararı gerekenler: M11'in yönü (hedef kitle: yalnız sahibi mi, dışarıdan kullanıcı da mı) ve yayın zamanı.

**Uzlaşma:** Doküman borcu, `auto` uyarısı ve elle test için dördü de aynı fikirde; tek anlaşmazlık yok. Kalanlar (yayın, M11, 100 satır kuralı) yalnız insan karar verebilir; ikinci tura gerek görülmedi.

## Sonuç

**Karar verilenler**

- Yayın öncesi borç paketi tek JOB'da yapılır: §9'a M10, KNW kartları, `auto` uyarısı, `ErrorLine` `role="alert"`, JOB-060 madde 3 elle test, kartlardaki test notunun güncellenmesi → [[MD-021]].
- Geriye dönük story yazılmaz; IDEA kartları JOB'lara bağlanır, statüleri değişmez → [[MD-022]].

**Açık (insan kararı)**

- M10 nasıl yayınlansın; pin'li CLI için `.strict()` gevşetilsin mi → [[HD-008]] (öncelik: yüksek).
- M11'in yönü → [[HD-009]].
- 100 satır kuralı bu projede zorunlu mu → [[HD-010]].

**Çözülmemiş doğrulama**

- Test sonucu çelişkili: developer 188/188, architect "kalan 3 sandbox hatası". Bir sonraki gerçek koşuda ortam yazılmalı ([[MD-021]] madde 6).
- Architect'in pin'li CLI bulgusunu ve "uzakta `v0.1.2` release commit'i var" bilgisini moderatör çalıştırmadı (`git fetch` yapılmadı).
- Elle test yapılmadı: Init → Başlat → İncele → Merge uçtan uca, sandbox'sız makine, büyük repo.
- Riskli `shortcut:` borçları (`save.ts`, `install.ts`, `finish.ts`, `search.ts`) kart olarak açılmadı; [[HD-009]]'un cevabına göre PLAN'a girer.
