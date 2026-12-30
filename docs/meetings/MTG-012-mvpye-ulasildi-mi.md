---
title: MVPye ulaşıldı mı?
status: done
created: 2026-12-27
participants:
  - product-manager
  - architect
  - designer
max_rounds: 3
session: 646aaa41-9687-4c01-a343-100be21b264f
---

Toplantının konusu bu projenin şuan yeterli ve MVP olup olmadığıdır. Bu proje, yeni projeler oluşturmayı bir panel ile kolaylaştırmak ve işlerin akışını vs görüp yönetmeyi amaçlıyor. fikirler ve yapılmamış kartlara inceleyebilirsiniz.

## Tutanak

### Tur 1

**product-manager:** şartlı evet. [[FEAT-002]]–[[FEAT-006]], [[FEAT-010]] ve [[PLAN-002]]–[[PLAN-005]] `done`. Projeyi yönetme amacı kanıtlı: bu repo kendi işini kartla yürütüyor. Yeni proje kurma amacının kanıtı zayıf: [[MTG-005]] uçtan uca elle testin yapılmadığını yazıyor. Şart: npm sürümüyle boş klasörden merge'e deneme. O geçene dek yeni özellik dursun. Bazı plan ve özelliklerin statüsü eski.

**architect:** şartlı evet. Dört parça kodda; typecheck temiz, 1435/1435 test geçti. Boşluk: boş klasörde worktree açılmıyor, çünkü git reposu ve ilk commit gerekiyor (`server/work/base.ts`); bunu ne README ne `of-init` söylüyor. Doküman düzeltmesi yeter, yeni UI gerekmez. [[IDEA-026]] MVP dışı: cron insansız harcama demek, webhook loopback'e ulaşamaz ve injection riski taşır.

**designer:** şartlı evet. Akış koddan okuyunca baştan sona bağlı. İlk açılışta pürüzler var: Init sonrası sıradaki adım yok, commit istenmiyor, `claude` kurulu değilse ham `spawn claude ENOENT` görünüyor, boş durum metni kullanıcıda olmayan `docs/spec.md §3`'e gönderiyor. Tek küçük iş olsun. 18 işten yalnız [[JOB-145]] şart: Gönder düğmesi 1440×900'de kaydırmadan görünmüyor.

**Moderatörün kontrolü:** git reposu ve commit şartı kodda, README ve `of-init`'te yönlendirme yok: doğru. Boş durum metni doğru (`web/src/i18n/tr.ts`). npm'de son sürüm 0.1.9; yerel `main` 6 commit ileride. [[PLAN-015]]–[[PLAN-019]]'un bağlı işlerinin hepsi `done`; [[PLAN-020]]'de 4, [[PLAN-021]]'de 7 iş açık.

**Uzlaşma (3-0):** şartlı evet; uçtan uca deneme şart; cron, webhook ve Telegram MVP dışı. **Ayrılık:** [[JOB-145]] şart mı, ilk açılış işinin kapsamı, yeni özellik dursun mu.

### Tur 2

Ayrılıklar oylandı.

**product-manager:** önce düzeltme, sonra deneme; bilinen engele takılmak yeni bilgi vermez. Yeni özellikleri bekletmek toplantı kararı olabilir, "iptal değil, erteleme" diye yazılsın.

**architect:** "yalnız doküman" görüşünden vazgeçti; ham `ENOENT` ve bozuk yönlendirme de düzelsin. İnsanın onayladığı işleri toplantı erteleyemez, yalnız önerir.

**designer:** "sıradaki adım" önerisinden vazgeçti. [[JOB-145]] şart ve önce deneme görüşünde kaldı.

| Konu | Sonuç | Oy |
|---|---|---|
| Hüküm | Kapsam tamam, MVP ilanı uçtan uca denemeye bağlı | 3-0 |
| [[JOB-145]] | Şart değil, sonraki ilk iş | 2-1 (designer: şart) |
| İlk açılış işi | Yönlendirme, `claude` yok mesajı, boş durum metni | 3-0 |
| Sıra | Önce düzeltme ve yayın, sonra deneme | 2-1 (designer: önce deneme) |
| Yeni özellikler beklesin | Evet | 3-0 |
| Bunu kim kararlaştırır | İnsan | 2-1 (product-manager: toplantı) |
| Önerilen hedef kitle | Şimdilik yalnız ürün sahibi | 3-0 |
| Planlar kapansın, hikâyeler kanıtsız kapanmasın | Evet | 3-0 |

Üçüncü tura gerek kalmadı: kalan sorular insanın.

## Sonuç

**MVP'ye ulaşıldı mı? Neredeyse.** Kapsam tamam ve işleri yönetmek için panel yeterli. Yeni proje kurma yolu uçtan uca kanıtlanmadı. Kalan, sırayla: [[JOB-178]], [[JOB-162]], [[JOB-157]], yayın, [[JOB-179]], [[JOB-181]].

**Karar verilenler:** [[MD-047]], [[MD-048]], [[MD-049]]

**İnsan kararı**

- MVP kimin için → [[HD-025]], karar verildi (2026-12-27): dış kullanıcı da. [[JOB-157]], [[JOB-162]] ve [[JOB-181]] MVP şartı oldu.
- Deneme geçene dek yeni özellikler beklesin mi → [[HD-026]], karar verildi (2026-12-27): beklesin; hata düzeltmeleri ve [[JOB-164]] sürer. Bekleyen 7 iş `blocked`, [[JOB-179]] geçince açılır.

**Açılan işler:** [[JOB-178]], [[JOB-179]], [[JOB-180]], [[JOB-181]]

**Yeni fikirler:** [[IDEA-025]] ve [[IDEA-026]] MVP dışı; statüleri `new` kaldı, ayrıca değerlendirilecek.

**Doğrulanmadı**

- Panel açılmadı; ilk açılış bulguları koddan. `claude` kurulu değilken çıkan mesaj denenmedi.
- Typecheck ve testleri architect çalıştırdı, moderatör yinelemedi.
