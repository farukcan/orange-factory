# Toplantı kararları (MD)

Birden çok agent'ı ilgilendiren, önemli ama insan gerektirmeyen kararlar. Sadece toplantıda (`of-meeting`)
alınır ve hemen geçerlidir. İnsan panelden itiraz edebilir: kart `contested` olur, `contest_note` yazılır ve
toplantının moderatör oturumuna mesaj gider.

## Ne zaman MD

- Birden çok rolün (ör. architect + developer + qa) işini etkileyen teknik yön, ortak kurallar.
- Sürecin, iş bölümünün ya da önceliklerin değişmesi.
- Geri alınabilir ama tek agent'ın alanını aşan kararlar.

## Yazım kuralları

- Başlık kararın kendisi: "API sürümleri URL'de tutulacak".
- `meeting`: kararı veren toplantı. Gövde: karar, gerekçe, katılımcıların itirazları, etkilediği işler.
- Daha sonra değişen karar silinmez: `status: superseded` yapılır, yeni kart eskisine `[[MD-…]]` ile bağlanır.
- Yeni kart: `npx -y github:farukcan/orange-factory card new {{dir}}/meeting-decisions "<başlık>"`.
