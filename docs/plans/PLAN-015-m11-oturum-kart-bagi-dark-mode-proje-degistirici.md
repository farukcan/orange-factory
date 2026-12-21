---
title: M11 · Oturum-kart bağı, dark mode, proje değiştirici
status: active
created: 2026-12-22
start: 2026-12-22
---

[[HD-009]] kararı: `docs/spec.md` §10'un dışarıda bıraktığı üç konu yapılacak.

**Neden şimdi:** çekirdek bitti (M0–M10). §10 bunları "hiç" diye değil, çekirdekten sonraya bırakmıştı. Hosted / çok
kullanıcılı kullanım ve şifre / auth kapsam dışı kalır.

Soru turunda verilen kararlar (insan, 2026-12-22), yapılış sırasıyla:

1. **Oturum-kart bağı** ([[JOB-063]]): kart id'sini anan her oturum kart sayfasında kendiliğinden listelenir. Mevcut oturum
   aramasından türetilir, hiçbir şey saklanmaz, şemaya alan eklenmez ([[MD-005]]). Bilinen bedel: id'yi yalnız anan oturumlar da girer.
2. **Dark mode** ([[JOB-064]]): Sistem / Açık / Koyu anahtarı.
3. **Çoklu proje** ([[JOB-065]]): her proje kendi panel sürecinde ve portunda kalır. Paneller proje adını ve portunu ortak bir
   kayda yazar; sidebar'daki dropdown'dan başka panelin URL'sine gidilir. Tek süreçte çok proje ve projeler arası ortak özet yok.

Kapanış: [[JOB-066]].

```mermaid
flowchart LR
  a["Panel A<br/>:4312"] -- "ad, kök, port" --> reg["~/.orange-factory/panels/"]
  b["Panel B<br/>:4785"] -- "ad, kök, port" --> reg
  reg --> drop["Panel A: sidebar dropdown"]
  drop -- "seç" --> url["http://127.0.0.1:4785"]
```

**Bitti tanımı:** üç işin doğrulama adımları geçmiş ve tarayıcıda denenmiş; typecheck, test, build ve `validate docs` temiz;
`docs/spec.md` §1, §4, §7 ve README güncel.
