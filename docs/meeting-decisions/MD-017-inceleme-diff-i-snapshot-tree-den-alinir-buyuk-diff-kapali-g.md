---
title: İnceleme diff'i snapshot tree'den alınır, büyük diff kapalı gelir ama hiçbir zaman engellenmez
status: active
created: 2026-12-16
meeting: MTG-004
---

**Karar:**

- **Kaynak:** worktree'nin snapshot tree'si: geçici `GIT_INDEX_FILE` + `git add -A` + `git write-tree`, sonra `git diff --cached -M --numstat -z <merge-base>`. Gerçek index'e dokunmaz; untracked dahil, ignore'lu hariç; incelenen ile merge'de commit'lenecek tree aynıdır. `-z` şart (`é` içeren yollar). Önce `--numstat` listesi, patch dosya başına istenince. Bugünkü `server/git/diff.ts` ROOT'a sabit, untracked için `--no-index` kullanıyor; worktree cwd parametresi alır.
- **Eşikler** (ayar yok): dosya başına >1000 satır ya da >500 KB kapalı + "yine de aç"; sunucunun 512 KB `DIFF_LIMIT`'i sert kalır, kesilince "tamamı için `git diff`" kopyalanabilir komut; toplam >300 dosya ya da >20 000 satır → yalnız liste + sayılar, gövde tıklayınca; liste 1000 dosyada sayfalanır.
- **Satırlar:** binary, `-diff` işaretli (lock/generated: projenin `.gitattributes`'ı) ve silinen dosya yalnız satır ("binary · 120 KB → 130 KB", "silindi, N satır"); rename `eski → yeni`; "yalnız satır sonu" etiketi (EOL-only).
- **Ekran:** üstte özet ("12 dosya · +340 −90"); kapalı satır nedenini yazar ("Büyük dosya · 1 200 satır · Göster", düğme `aria-expanded`); liste modunda tek satır ("300'den fazla dosya var, yalnız liste gösteriliyor").
- **İnceleme ve merge hiçbir eşikte engellenmez**; dosya listesi her durumda tam görünür; panel donmaz.

**Gerekçe:** Eşikler GitHub (tek dosya 500 KB / 20 000 satır, ilk 400 satır otomatik) ve GitLab (200 KB patch, 1000 dosya) limitleriyle uyumlu; designer 400 satır / 100 dosya önerisini "sıradan değişiklik için fazla tıklama" diyerek geri çekti. qa'nın /tmp ölçümü (2200 dosyalık repo): 1000 satır / 10 dosya `add -A` + `write-tree` 0,04 sn, numstat 0,02 sn; 20 000 satır / 200 dosya 0,09 sn ve 0,03 sn, tam patch 0,04 sn (459 KB). Eşikler performans değil okunabilirlik içindir. Boyut: M–L; riskler: büyük ya da ignore'suz çalışma alanında `add -A` yavaşlığı, agent yazarken tutarsız snapshot, `-M --numstat -z` ayrıştırma.

**Dikkat (qa):** 2000 sil + 2000 ekle gibi büyük değişimde git rename tespitini atlar ve stderr'e `renameLimit` uyarısı yazar; panel bu uyarıyı hata saymamalı ya da `-c diff.renameLimit=` vermeli. Sınır testleri: 1000 / 1001 satır, 500 KB / 500 KB + 1 bayt.

**Etkilediği işler:** [[SPEC-003]] "İnceleme" (A2); `server/git/diff.ts`, `repo.ts`, `web` `DiffView`; şablona isteğe bağlı `.gitattributes` önerisi.
