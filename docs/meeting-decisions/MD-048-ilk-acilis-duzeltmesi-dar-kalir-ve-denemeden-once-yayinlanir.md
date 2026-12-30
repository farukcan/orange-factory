---
title: İlk açılış düzeltmesi dar kalır ve denemeden önce yayınlanır
status: active
created: 2026-12-27
meeting: MTG-012
---

**Karar:** ilk açılışta bilinen eksikler tek küçük işte düzeltilir: git reposu ve ilk commit yönlendirmesi, `claude` kurulu değilken anlaşılır mesaj, boş durum metnindeki bozuk yönlendirme. Düzeltme yayınlanır, uçtan uca deneme o sürümle yapılır. Genel bakış'a "sıradaki adım" eklenmez; deneme gerektirirse yeni iş olur.

**Neden:** boş klasörde worktree açılmıyor (`server/work/base.ts`: `no_git`, `no_commit`), bunu README ve `of-init` söylemiyor. Bilinen engele takılmak yeni bilgi vermez.

**Oylama ve itirazlar:** kapsam 3-0. Sıra 2-1: designer önce deneme istedi, gerçek pürüz listesi oradan çıksın diye.

**Etkilediği işler:** [[JOB-178]], [[JOB-179]].
