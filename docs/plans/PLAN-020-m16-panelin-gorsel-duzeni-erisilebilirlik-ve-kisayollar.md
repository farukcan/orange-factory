---
title: M16 · Panelin görsel düzeni, erişilebilirlik ve kısayollar
status: done
created: 2026-12-27
---

Toplantı: [[MTG-010]]. Kararlar: [[MD-037]], [[MD-041]], [[MD-039]], [[MD-040]].

Yapılış sırası:

1. [[JOB-145]] oturum sayfası, sonra [[JOB-146]] oturum adı.
2. [[JOB-147]] tablo, [[JOB-148]] kanban, [[JOB-149]] seçenek listesi.
3. [[JOB-150]] düğmeler ve Git uyarısı.
4. [[JOB-152]] erişilebilirlik, [[JOB-159]] menü ikonları, sonra [[JOB-151]] sidebar ve dar ekran.
5. [[JOB-153]] Akış, [[JOB-154]] favicon ve başlık.
6. [[JOB-155]] kısayollar ([[STORY-017]]), en son [[JOB-156]] ikonlar.

```mermaid
flowchart LR
  ses["JOB-145 oturum sayfası"] --> name["JOB-146 oturum adı"]
  kan["JOB-148 kanban"] --> flow["JOB-153 Akış"]
  a11y["JOB-152 erişilebilirlik"] --> menu["JOB-159 menü ikonları"] --> side["JOB-151 sidebar"]
  keys["JOB-155 kısayollar"] --> icons["JOB-156 ikonlar"]
  table["JOB-147 tablo"]
  hd["JOB-149 seçenek listesi"]
  btn["JOB-150 düğmeler"]
  fav["JOB-154 favicon"]
```

**Çakışma:** oklarla bağlı işler aynı dosyalara dokunur, aynı anda yapılmasın. Bağsız işler paralel yapılabilir.

**Kapsam dışı:** yeni tema, font ya da animasyon; yeni UI kütüphanesi; ⌘K paleti ([[IDEA-018]]); şema etiketleri ([[IDEA-019]]).

**Bitti tanımı:** işlerin kabul ölçütleri açık ve koyu temada, 1440 ve 390px'te denenmiş; typecheck, test, build ve `validate docs` temiz; `docs/spec.md` güncel.

**Kapanış (2026-12-31, [[MD-049]]):** bağlı işlerin hepsi `done`.
