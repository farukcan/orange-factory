---
title: Otomatik başlatma hangi kurallarla çalışsın?
status: decided
created: 2026-12-21
priority: normal
session: dc342db3-5b62-4286-9045-09a4dd89c1b8
options:
  - title: "Öneri: yalnız panelin gördüğü tur sonunda; sürükleme başlatmaz; her aşama zincirde en çok bir kez"
    pros: ["Yanlışlıkla sürükleme ya da git checkout toplu oturum açmaz", "Döngü (doing ↔ review) kendiliğinden durur, zincir en çok aşama sayısı kadar", "Hata ile biten ya da durdurulan tur zinciri keser"]
    cons: ["Kartı elle taşıyınca agent başlamaz, Başlat'a basmak gerekir", "Panel kapalıyken ya da ana klasörde başlatılan işte çalışmaz"]
  - title: "Sürükleme de başlatsın (kanban ve kart formu); diğerleri önerideki gibi"
    pros: ["Kartı taşımak tek başına agent'ı çalıştırır, daha akıcı"]
    cons: ["Yanlış sütuna bırakmak para harcatan bir oturum açar", "Aynı kartı ileri geri taşımak döngü korumasını sıfırlar (insan araya girdi sayılır)"]
  - title: "Döngü sınırı olmasın; agent'lar kendi aralarında istedikleri kadar devretsin"
    pros: ["Tam pipeline: insan yalnız merge'de girer"]
    cons: ["doing ↔ review döngüsü durmadan sürüp hesap limitini bitirebilir", "Harcama insanın görmediği yerde büyür"]
recommended: 1
decision: "Öneri: yalnız panelin gördüğü tur sonunda; sürükleme başlatmaz; her aşama zincirde en çok bir kez"
decided_at: 2026-12-20T21:03:39.696Z
---

**Bağlam:** [[SPEC-004]] "Otomatik başlatma": kart bir aşamaya gelince agent'ının kendiliğinden başlaması akıştaki aşama ayarına
bağlı (`work.auto`, varsayılan kapalı; senin cevabın, 2026-12-20). Bu kart o ayarın **nasıl** çalışacağını soruyor: hangi
taşımalar tetikler ve zincir nerede durur. Hesap, model ve izin modu zinciri başlatan oturumdan gelir; merge hiç otomatik değildir.

**Neden önemli:** otomatik başlatma insansız harcama demek ([[MD-008]]'in M9'da dışarıda bırakma gerekçesi). Kurallar gevşedikçe risk büyür.

**Bekleyen:** [[SPEC-004]] A2 (otomatik başlatma). A1 (akış sayfası, aşama agent'ı, `by_agent`) bunu beklemez.
