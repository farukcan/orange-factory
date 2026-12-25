---
title: Agent kart işi başlatırsa sınır ne olsun?
status: decided
created: 2026-12-24
priority: normal
session: 713f5eda-ad8f-4e75-9c33-74f8fcc34fb9
meeting: MTG-008
options:
  - title: "Başlatabilir, ama başlattığı oturum başka iş başlatamaz ve otomatik zincir açmaz"
    pros: ["IDEA-014'teki isteğin karşılanır: agent'lar kart işini yeni oturumda başlatır", "Agent'ın agent'ı başlattığı sonsuz döngü olmaz"]
    cons: ["Tek bir agent art arda çok sayıda kart başlatabilir; sayı sınırı yok", "Agent'ın başlattığı işte QA kendiliğinden başlamaz, insan başlatır"]
  - title: "Başlatabilir, panelde aynı anda en çok 3 oturum çalışırken"
    pros: ["Aynı anda yapılan harcama sınırlı kalır", "Otomatik QA zinciri çalışmaya devam eder"]
    cons: ["Agent'lar sırayla durmadan birbirini başlatabilir, toplam harcama sınırsız", "Senin açtığın oturumlar da sınırı doldurur"]
  - title: "Agent isteği panelde senin onayını bekler"
    pros: ["Onaysız harcama hiç olmaz"]
    cons: ["Panel başında değilsen iş bekler", "Yeni bir onay ekranı gerekir"]
  - title: "Yalnız insan başlatır"
    pros: ["Ek iş yok, harcama hep senin elinde"]
    cons: ["IDEA-014'te yazdığın 'agent'lar işleri başlatabilsin' isteği yapılmamış olur"]
recommended: 1
decision: Başlatabilir, ama başlattığı oturum başka iş başlatamaz ve otomatik zincir açmaz
decided_at: 2026-12-24T22:02:46.892Z
---

**Bağlam:** [[IDEA-014]]'te `work start` komutuyla agent'ların da kart işini yeni oturumda başlatabilmesini istedin. Komut yapılacak ([[MD-032]]); soru, onu bir agent çalıştırınca ne olacağı.

**Neden önemli:** her başlatma hesabından harcar. Panel bugün her başlatmayı insan yapmış sayıyor ve otomatik zinciri sıfırdan kuruyor; sınır konmazsa [[HD-007]]'nin döngü koruması agent'lar arasında işlemez.

**Bilmen gereken:** hangi seçenek olursa olsun bu kazaya karşı bir frendir, güvenlik sınırı değildir. Panele erişebilen bir agent komutu kullanmadan da istek atabilir.

**Toplantı:** beş katılımcı da 1. seçeneği önerdi.

**Bekleyen:** yalnız [[JOB-117]]. Senin terminalden kullanacağın komut ([[JOB-116]]) beklemez; o zamana kadar agent çağrısı reddedilir.
