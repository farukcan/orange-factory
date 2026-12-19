---
title: "Kanban'daki ayrı review sütunu kararı şablonun work: haritasıyla karşılanır"
status: active
created: 2026-12-16
meeting: MTG-004
---

**Karar:** [[HD-003]] sonrası insan kararı "Kanban'da ayrı `review` sütunu" şöyle yorumlanır: Orange Factory şablonundaki ilgili sınıf şemalarına `review` statüsü eklenir ve şablonun `index.yaml`'ı `work:` haritasında bunu kullanır ([[MD-015]]); böylece şablonla kurulan projelerde kanban'da `review` sütunu olur ve panel oturum turu bitince kartı oraya taşır. Haritası olmayan (ya da kaldıran) proje panelin statü yazmamasını seçmiş olur. "`done` yalnız merge ile" kuralı yalnız `work.merge` olan sınıfta geçerlidir.

**Neden MD, HD değil:** HD ölçütü geri alması pahalı karar ya da insanın kararını değiştirmek. Burada şablon YAML'ını değiştirmek dakikalar sürer ve şablonlu projede davranış SPEC-003'te kararlaştırılanla aynı. product-manager Tur 1'de HD önerdi, Tur 2'de geri çekti; designer, developer, qa, architect ve researcher MD dedi.

**İnsana bildirim:** insan itiraz ederse bu kart `contested` olur ve HD açılır.

**Etkilediği işler:** [[SPEC-003]] "İnceleme" ve "İnsan kararları"; şablon `docs/jobs`, `docs/stories` (kurulu projeler şablon güncellemesiyle alır).
