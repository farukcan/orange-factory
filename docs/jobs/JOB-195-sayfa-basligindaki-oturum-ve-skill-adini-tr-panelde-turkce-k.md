---
title: Sayfa başlığındaki oturum ve skill adını TR panelde Türkçe kuralla küçültme
status: done
qa: passed
created: 2026-12-31
---

[[JOB-184]] QA'sında görüldü. Kapsam dışı olduğu için ayrı iş.

**Adımlar:** `.claude/skills/UI-KIT/SKILL.md` adlı bir skill ekle, paneli TR yap, skill sayfasını aç.

**Olan:** başlık "uı-kıt" (`.page-head h1` `lowercase`, `lang="tr"`). Aynı başlık kutusu oturum adını da küçültüyor (`SessionPage`; koddan, tarayıcıda denenmedi).

**Olması gereken:** ad yazıldığı gibi görünür ("UI-KIT"). Proje verisi: [[AD-043]] / [[AD-050]] (`.as-written`).

**Doğrulama:** TR panelde büyük "I" içeren skill, agent ve oturum adlarının sayfa başlığında "ı" görünmez.

- panel: todo → doing · kanban · 2026-12-31 22:52

## QA (2026-12-31)

QA: geçti

- Gerçek tarayıcı, TR panel: skill "UI-KIT", agent "UI-Inspector", oturum "UI INCELEME IŞI" başlıkta yazıldığı gibi; "ı"ya dönme yok.
- `test/page-title-case.test.ts`: düzeltme geri alınınca 3/3 kırılıyor, düzeltmeyle 3/3 geçiyor.
- `.page-head h1` dışında `lowercase` uygulayan CSS yok; sınıf sayfası başlığı zaten `.as-written` ([[JOB-184]]).
- Typecheck temiz. `npm test`: 1595 geçti, 1 beklenen hata, 1 başarısız (`cards-api` "file events": sandbox'ta `EMFILE`, bu diff ile ilgisiz).
- Diff henüz commit'li değil (3 dosya değişik, 1 yeni test).

- panel: review → done · work.merge · 2026-12-31 23:06
