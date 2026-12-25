---
title: Worktree oturumu ekleri yalnız Read izin kuralıyla okur
status: active
created: 2026-12-25
session: 0395a8db-ff3a-4c55-b40b-031b73c9965c
agent: developer
---

[[JOB-118]]'de alındı, [[JOB-119]] uygular.

**Karar:** worktree oturumunun `--settings`'ine (`worktreeSettings`) `permissions.allow: ["Read(/<ana klasörün mutlak yolu>/.orange-factory/cache/attachments/**)"]` eklenir. Mutlak yol kuralda çift `/` ile başlar: `Read(//Users/…)`.

Kuralın yolu için iki şart ([[JOB-118]] QA):

- Yalnız `[` ve `]` `\` ile kaçırılır. Kaçırılmazsa `[v2]` glob karakter sınıfı sayılır; `* ? ( )` de kaçırılırsa `st * ?` adlı klasörde kural tutmaz.
- Hem mantıksal yol hem `realpath` için kural yazılır (aynıysa tek kural). `cache` symlink ise tek başına biri yetmez. Klasör yoksa `realpath` hata verir: oturum açılmadan önce klasör kurulmalı.

Sınır: ters eğik çizgili yolda ham kural da `\\` ile kaçırılmışı da tutmuyor; bu yol desteklenmiyor.

**Neden:** `manual` modda ana klasördeki ek için izin soruluyor. `--add-dir` de sormadan okutuyor, ama klasörü Bash sandbox'ının yazılabilir listesine ekliyor. `Read` kuralı eklemiyor.

**Geri alma:** kuralı `server/hooks/worktree-settings.ts`'ten çıkarmak yeter; o zaman `manual` modda her ek için izin sorulur.
