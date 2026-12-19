# İşler (JOB)

Yapılacak somut işler: bir agent ya da insanın tek oturumda bitirebileceği boyutta.

## Yazım kuralları

- Başlık fiille başlar: "SSE kanalını ekle".
- Başlarken `doing`, takılınca `blocked` (gövdeye nedenini yaz), insanın incelemesini bekliyorsa `review`, bitince `done`.
- Gövde: yapılacaklar ve doğrulama adımı.
- Yeni kart: `{{cli}} card new {{dir}}/jobs "<başlık>"` (id ve dosya adını o verir).
