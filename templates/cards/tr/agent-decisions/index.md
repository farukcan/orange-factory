# Agent kararları (AD)

Tek agent'ın kendi alanında aldığı, kolayca geri alınabilen kararlar. Agent karar verir, kaydeder ve beklemeden
devam eder. Kayıt, sonradan "bu neden böyle?" sorusunun cevabıdır.

## Ne zaman AD

- Bir kütüphanenin küçük bir API'sini seçmek, bir dosyanın yapısı, isimlendirme, test yaklaşımı.
- Başka agent'ın işine dokunmayan ve bir saatten kısa sürede geri alınabilecek her şey.
- Bundan büyüğü MD (toplantı) ya da HD (insan) olur.

## Yazım kuralları

- Başlık kararın kendisi: "Tarih formatı için Intl kullanıldı".
- `session`: oturum id'si, `agent`: agent adı (ana oturumsa `main`).
- Gövde: karar, gerekçe, nasıl geri alınır.
- Geri alınırsa `status: reverted`, yerine yenisi geçerse `superseded`.
- Yeni kart: `npx -y github:farukcan/orange-factory card new {{dir}}/agent-decisions "<başlık>"`.
