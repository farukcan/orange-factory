---
title: Sayı ve liste kutusunda yazılanı kutudan çıkmadan da kaydedilmemiş say
status: done
created: 2026-12-24
plan: PLAN-016
story: STORY-008
---

[[JOB-088]] QA'inde bulundu. Kutu davranışı eskidir (`FieldInput.tsx` `OnBlur`: değer ancak kutudan çıkınca uygulanır); [[JOB-088]] ile Dosyalar'a da geldi.

**Adımlar:** Dosyalar, Editör modu, `age: 5` alanı olan `.md`. `age` kutusunun sonuna `9` yaz, kutudan çıkma. Dosyayı dışarıdan değiştir.

**Olan:** yazarken "kaydedilmemiş" çıkmaz, Kaydet kapalı kalır. Dosya diskte değişince yeni hali sessizce yüklenir, yazılan `59` kaybolur, uyarı çıkmaz. Sayfa yenilenince de ayrılma sorusu çıkmaması beklenir (denenmedi).

**Olması gereken:** metin alanlarında olduğu gibi: yazınca "kaydedilmemiş" sayılır, disk değişirse yazılan kalır ve kaydederken çakışma uyarısı çıkar.

Çalışan yollar: ⌘S, Enter, Tab, mod düğmesi ve Kaydet'e tıklama değeri kaydediyor.

**Doğrulama:** yukarıdaki adımlar sayı ve liste kutusunda; kart detayının Form sekmesinde de.

- panel: todo → doing · work.start · 2026-12-25 01:07

**Yapıldı** (commit'lenmedi, Merge commit'ler): sayı ve liste kutusu, içinde uygulanmamış metin olduğunu yazıldığı anda bildirir (`onTyping`, `web/src/cards/OnBlur.tsx`); dosya o an "kaydedilmemiş" sayılır (`useFileEditor.ts`). Yazılan geri alınınca yeniden temiz sayılır. `docs/spec.md` güncellendi.

**Seçim:** değer yine kutudan çıkınca uygulanır. Her tuşta uygulansaydı kutu boşaltılıp yeniden doldurulunca YAML yorumu, alan sırası ve liste biçimi bozulabilirdi.

**Doğrulandı** (gerçek tarayıcı, geçici proje; sayı ve liste kutusu, hem Dosyalar'da hem kart detayının Form sekmesinde):
- Kutudan çıkmadan yazınca Kaydet açılır. Disk değişince yazılan kalır, Kaydet çakışma uyarısı verir. Hiçbir şey yazılmamış kontrol sekmeleri diskteki yeni hâli aldı.
- Kart detayında (sayı kutusu) yazılanı silince Kaydet kapanır, sayfa yenilenirken ayrılma sorusu istenir (`beforeunload` olayıyla denendi).
- Dosyalar'da ⌘S, kart detayında Kaydet'e tek tık sayıyı kaydeder.
- Typecheck temiz, testler 845/846; kalan `cards-api.test.ts` dosya izleme testi (sandbox, EMFILE).

**Denenmedi:** canlı dosya izleme (sandbox'ta EMFILE). Yenileme, sunucu yeniden başlatılıp SSE yeniden bağlanınca tetiklendi; ikisi de aynı `refresh`'i çağırır. Merge'den önce sandbox dışında `npm test`.

**QA: geçti** (2026-12-25). Diff incelendi; build alınıp gerçek tarayıcıda, geçici projede denendi.

- **Kabul adımları**, sayı ve liste kutusu, Dosyalar ve kart detayının Form sekmesi (4 birleşim): yazınca Kaydet açılır. Disk değişince yazılan kalır, Kaydet çakışma uyarısı verir, diskteki dosya ezilmez. Kontrol: dokunulmamış kutu aynı bildirimle diskteki yeni değeri aldı.
- **Geri alma** (4 birleşim): yazılan silinince temiz sayılır ve bekleyen disk sürümü yüklenir.
- **Kenar durumlar**, sayı kutusunda iki yerde: panel içinde sayfadan ayrılma sorusu, "Geri al" düğmesi, yazarken mod/sekme değiştirip kaydetme, boşaltma, `abc`, aynı değere çıkan metin (`5.0`), kayıt ya da yenileme sürerken yazma. Hepsi doğru. Sayfayı yenilerken tarayıcının gerçek ayrılma sorusu da çıktı.
- Typecheck temiz. `cards-api.test.ts` dosya izleme testi sandbox'ta her koşuda kalıyor (EMFILE).

**Eksik kalan:** kenar durumlar liste kutusunda ayrıca koşulmadı (aynı `OnBlur` kodu). Disk bildirimi test proxy'sinden gönderildi, gerçek dosya izleyici sandbox'ta çalışmıyor. "Kaydedilmemiş" sayılmanın kendisi (`useFileEditor`) otomatik testte yok, projede DOM test ortamı yok; `OnBlur`'un bildirimi testli.

**Not:** `merge.test.ts` "changes nothing when the main folder is elsewhere…" testi tam koşularda ara sıra kaldı, tek başına geçti. Bu diff o koda dokunmuyor; nedeni araştırılmadı. Merge'den önce sandbox dışında `npm test`.

- panel: review → done · work.merge · 2026-12-25 01:29
