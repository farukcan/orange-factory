# İşler (JOB)

Yapılacak somut işler: bir agent ya da insanın tek oturumda bitirebileceği boyutta.

## Yazım kuralları

- Başlık fiille başlar: "SSE kanalını ekle".
- Başlarken `doing`, takılınca `blocked` (gövdeye nedenini yaz), insanın incelemesini bekliyorsa `review`, bitince `done`.
- Gövde: yapılacaklar ve doğrulama adımı.
- Yeni kart: `npx -y orange-factory@0.1.3 card new docs/jobs "<başlık>"` (id ve dosya adını o verir).
