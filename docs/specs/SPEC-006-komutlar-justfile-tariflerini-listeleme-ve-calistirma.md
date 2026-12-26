---
title: "Komutlar: justfile tariflerini listeleme ve çalıştırma"
status: approved
created: 2026-12-24
feature: FEAT-013
---

[[FEAT-013]]'ün tasarımı. Dayanak: [[HD-015]]: komutlar düğmeyle çalışır, çıktı canlı akar, durdurulur; parametreliler modalda parametre alır. İnsan onayı: [[HD-016]] (2026-12-24). Plan: [[PLAN-018]].

```mermaid
flowchart LR
  file["justfile (proje kökü)"] -- "just --dump (JSON)" --> list["Komutlar sayfası"]
  list -- "parametresiz: Çalıştır" --> run["Panel: just süreci"]
  list -- "parametreli" --> modal["Parametre modalı"] --> run
  run -- "SSE" --> out["Canlı çıktı · Durdur"]
```

## Tarifleri okuma

- `just --dump --dump-format json`. Kendi justfile çözümleyicimiz yok.
- Yalnız proje kökündeki justfile. `just` normalde üst klasörlere de bakar; başka projenin komutları görünmesin diye dosya yolu açıkça verilir.
- `private` tarifler gizlenir; açıklama (`doc`) ve grup gösterilir. Modül tarifleri ilk sürümde yok.
- Dosya değişince liste yenilenir (var olan `files` olayı).

## Sayfa

| Durum | Görünen |
|---|---|
| Tarif var | Ad, açıklama, Çalıştır; çalışıyorsa Durdur ve çıktı |
| justfile yok | "Bu projede justfile yok", kısa örnek ve kopyala düğmesi |
| `just` kurulu değil | Bunu söyler, kurulum sayfasına link verir |
| justfile hatalı | `just`'ın hata metni |

## Çalıştırma

- Yalnız ana klasörde. Worktree'de çalıştırma kapsam dışı.
- İstemci yalnız tarif adını ve parametre değerlerini yollar. Sunucu tarifi o anki dump'ta arar; bulamazsa 404.
- `just` shell'siz başlatılır, değerler ayrı argüman olarak gider. Argüman sayısı tarife göre denetlenir: fazla argümanı `just` ikinci bir tarif adı sayabilir.
- Aynı tarif aynı anda bir kez çalışır (409). Farklı tarifler birlikte çalışabilir.
- Süre sınırı yok: `run` bilerek uzun sürer.
- **Durdur:** bütün süreç grubuna SIGTERM, 5 saniye sonra hâlâ yaşıyorsa SIGKILL. Panel kapanınca çalışanlar da durur (örnek: `server/work/setup.ts`).
- Çıktının son 200 KB'ı bellekte tutulur; sayfa yenilenince çıktı ve durum geri gelir, panel kapanınca gider. Çıkış kodu gösterilir.
- Girdi kapalıdır: soru soran komut panelde cevaplanamaz.
- **Temizle** ([[JOB-133]]): biten çalıştırmanın çıkış kodunun yanındaki düğme, onay sormadan çıkış kodunu ve çıktıyı server belleğinden siler; satır hiç çalışmamış gibi görünür, açık olan bütün sekmelerde de kalkar. Çalışan ya da durdurulan tarifte düğme yoktur, istek 409 alır.

## Parametre modalı

- Alan adı, zorunluysa işareti; metin varsayılanı dolu gelir. Varsayılanı ifade olan alan boş kalabilir ve "just hesaplar" der.
- Tekli parametre bir alan; `*` ve `+` parametrelerde her satır bir argüman, `+` için en az bir satır.
- Argümanlar sırayla gider: ifade varsayılanlı alan boşken ondan sonraki dolu olamaz, form bunu söyler.
- `[arg(long)]` gibi bayraklı parametresi olan tarif listelenir ama ilk sürümde çalıştırılamaz, nedeni yazar.
- `[confirm]` olan tarif, justfile'daki soruyu gösteren onay ister; onaylanınca `--yes` ile çalışır. `--yes` bağımlı tariflerin onayını da verdiği için modal onların sorularını da gösterir ([[AD-020]]).

## Güvenlik

- Komutlar insanın kullanıcısıyla, sandbox olmadan çalışır; terminalde `just` yazmakla aynı yetki.
- **Parametre değeri shell'e girer.** `{{param}}` tarifin metnine yazılır: `a; echo X` değeri ikinci komutu da çalıştırır. Denendi (just 1.59). Panel bunu düzeltemez, modal değerlerin komuta olduğu gibi girdiğini söyler.
- Başka web sitesi istek atamaz (`requestGuard`, `server/http.ts`). Origin'siz yerel istemci ise geçer: panelin portuna erişebilen bir agent tarif çalıştırabilir. Risk kabul edildi, çalıştırma ek koruma olmadan yayına çıkar: [[HD-018]].
- **Port ölçümü** ([[JOB-101]], 2026-12-25, macOS, worktree oturumunun sandbox'ından gerçek panele `GET /api/project`):

| `allowLocalBinding` | Sonuç |
|---|---|
| açık (bu projenin ayarı) | **Erişiyor:** 200, panelin cevabı geldi |
| kapalı | Canlı denenmedi: oturum kendi sandbox'ını değiştiremez, iç içe sandbox da açılmıyor. Kesmesi beklenir: `sandbox-runtime` 0.0.84 kaynağında localhost'a çıkış kuralı bu ayara bağlı (Claude Code'un içindeki sürüm farklı olabilir). Kalan yol olan sandbox proxy'si, izin açıkken denendi: aynı isteği 403 ile kesti |

## Kabul

1. Sayfa kökteki justfile'ın gizli olmayan tariflerini açıklamalarıyla listeler; üst klasördeki justfile görünmez.
2. Parametresiz tarif tek tıkla çalışır, çıktı bitmeden akmaya başlar, sonunda çıkış kodu görünür.
3. Parametreli tarif modal açar; zorunlu alan boşken çalışmaz; boşluk ve tırnak içeren değer tek argüman olarak gider.
4. `[confirm]` olan tarif onaysız çalışmaz.
5. Durdur, tarifin başlattığı alt süreçleri de bitirir; panel kapanınca geride süreç kalmaz.
6. Çalışan tarif ikinci kez başlatılamaz; sayfa yenilenince çıktısı durur.
7. Dump'ta olmayan ad ve fazla argüman reddedilir.
8. justfile yok, `just` yok ve bozuk justfile durumları ayrı ayrı anlatılır.

## Yapım sırası

1. [[JOB-101]]: portun sandbox'tan erişilebilirliğini ölç; tarifleri okuyan server kodu ve liste sayfası.
2. [[JOB-102]]: çalıştırma, canlı çıktı, durdurma, panel kapanınca temizlik.
3. [[JOB-103]]: parametre modalı ve `[confirm]`.

## Denenenler (just 1.59, 2026-12-24)

Dump tarif, açıklama, grup, parametre, varsayılan, `private` ve `[confirm]` metnini veriyor; justfile'daki backtick atamasını çalıştırmıyor. Eski `just` sürümlerinin çıktısı denenmedi.
