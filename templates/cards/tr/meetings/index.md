# Toplantılar (MTG)

Bir gündem üzerine agent'ların turlarla konuştuğu toplantılar. Moderatör `of-meeting` skill'iyle çalışan bir
Claude oturumudur; katılımcıları subagent olarak çağırır, tutanağı bu karta yazar, kararları
meeting-decisions (MD) ve gerekiyorsa human-decisions (HD) kartlarına açar.

## Yazım kuralları

- Gövde gündemle başlar; moderatör altına tutanağı (tur tur), sonra sonucu ve açılan kararların `[[ID]]`
  linklerini ekler.
- `participants`: `.claude/agents` içindeki agent adları. `max_rounds`: en fazla tur, uzlaşınca daha erken biter.
- `status`: planned → running (moderatör başlayınca) → done; yarıda kalırsa cancelled.
- Panelden "Toplantı başlat" kartı açar ve moderatörü başlatır. Elle: kartı açıp `/of-meeting MTG-NNN`.
- Yeni kart: `npx -y github:farukcan/orange-factory card new {{dir}}/meetings "<başlık>"`.
