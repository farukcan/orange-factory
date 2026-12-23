---
title: Yeni kart dialog'unu şemaya özgü forma çevir
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[JOB-068]] ve [[JOB-070]]'ten sonra. Kurallar [[MD-025]].

## Yapılacaklar

1. `CardForm.tsx`'in gövde bölümünü (Kaynak / Önizleme anahtarı + editör) ortak bileşene ayır; kart detayı aynı çalışsın.
2. `NewCardDialog.tsx`: başlık, zorunlu alanlar, isteğe bağlı alanlar, gövde. Alanlar `FieldInput` ile; ilişki alanı kart seçici (`choicesFor` bugün `CardDetail.tsx`'te). Gövde Kaynak modunda açılır.
3. Zorunlu alanlar yazıyla işaretli; eksikse hata alanın altında, odak ilk hatalı alanda.
4. Dolu form Esc, İptal ya da arka plan tıklamasıyla sormadan kapanmasın (`ModalFrame.tsx` bugün hemen kapatıyor; diğer dialog'lar etkilenmesin).
5. Geniş dialog; dar ekranda tam ekran, düğmeler hep görünür.
6. `docs/spec.md`'nin ilgili bölümünü güncelle.

**Doğrulama:** alan seçimi (rollü / rolsüz sınıf) ve eksik alan kontrolü için saf fonksiyon testi; [[STORY-007]] ölçütleri tarayıcıda. Monaco menülerinin `<dialog>` içinde kırpılmadığına özellikle bakılır (denenmedi).

## Sonuç

6 madde yapıldı. Gövde ortak bileşeni `BodyEditor.tsx`, formun saf kuralları `new-card.ts`.

- Ek olarak: isteğe bağlı alan `null` gelirse karta yazılmaz ([[AD-003]]). Dolu formda sayfadan ayrılmak da sorar (önizlemedeki link formu siliyordu).
- Monaco: uzun öneri listesi dialog'da kırpılmasın diye `CodeEditor`'da `fixedOverflowWidgets` açıldı (bütün editörleri etkiler).
  Öneri listesi, sağ tık menüsü ve F1 kutusu kırpılmıyor; bunları kapatan Esc formu kapatmıyor.
- `ModalFrame`: içindeki dialog'un (büyütülen görsel) Esc'i dıştakine ulaşmasın diye süzülüyor.

**Doğrulama:** typecheck ve build temiz, 224 testin 222'si geçti. Kalan ikisi (`port`, `cards-api` dosya izleme) sandbox'ta değişiklikten önce de kalıyordu.
[[STORY-007]] ölçütleri tarayıcıda (Playwright) denendi: rollü ve rolsüz sınıflar, eksik alan ve odak, Esc / Vazgeç / arka plan, server hatası, 390px, koyu tema, kart detayı.
Sandbox port açtırmadığı için derlenmiş arayüz taklit API ile sunuldu; formun gönderdiği istek ayrıca gerçek server koduna verildi, kart geçerli yazıldı.

**Denenmedi:** çalışan panelde tek akışta oluşturma, toplantı başlatma (`createCard` testleri geçiyor).

**Bilinen sınır:** sayı kutusuna sayı olmayan metin yazılırsa değer sessizce yok sayılır (`FieldInput`, eskiden de böyleydi);
yeni formda `max_rounds` "abc" ise kart default 3 ile oluşur.

**QA: geçti** (2026-12-23). [[STORY-007]] ölçütleri ve [[MD-025]] denetlendi; engelleyen sorun yok, kod değişmedi.
- Typecheck ve build temiz, testler 222/224. Kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`): merge'den önce sandbox dışında `npm test` çalıştırılmalı.
- Tarayıcıda derlenmiş arayüz, taklit API ile: JOB, AD, MD, HD, MTG ve her alan tipini içeren deneme sınıfında alanlar, default'lar, hata ve odak;
  temiz form sormadan, dolu form (başlık, seçim, liste, gövde) sorarak kapanıyor; 500 ve bağlantı hatasında girilenler duruyor, tekrar deneme
  çalışıyor; yavaş istekte arka arkaya ⌘S tek istek gönderiyor; 390x700, 390x420 ve 1280x420'de düğmeler görünür; kart detayı aynı çalışıyor.
- Formun gönderdiği biçimde istekler gerçek server koduna verildi: JOB ve deneme kartı geçerli, HD yalnız `options` hatasıyla yazıldı. `card new` (JOB, MTG, HD) çalışıyor.
- Açılan işler, üçü de merge'i engellemez: [[JOB-073]] sayı kutusundaki geçersiz metin, [[JOB-074]] çok satırlı başlık, [[JOB-075]] kaçan tıklama.
- Bilinen: gövdeye yazdıktan sonra 50 ms geçmeden Esc / arka plan sormadan kapatabiliyor. Yalnız otomasyon hızında oldu; tuş arası 60 ms'de olmadı.
- Denenmedi: gerçek panelde uçtan uca akış ve toplantı başlatma (oturum açmak gerekiyor).

**QA, main merge'inden sonra: geçti** (2026-12-23, `17bbf63`). [[JOB-069]]'un `+` düğmesi formu artık adresle (`?new=1`) açıyor; bu kesişim denetlendi, yeni sorun yok, kod değişmedi.
- Typecheck ve build temiz, testler 226/228; kalan ikisi aynı sandbox hataları.
- Tarayıcıda (derlenmiş arayüz, taklit API): `+` ile açılan formda Esc / Vazgeç, dolu formda tarayıcının Geri tuşu, 500 sonrası tekrar deneme,
  oluşturunca karta geçiş ve Geri'nin formu yeniden açmaması, dolu formdan başka sınıfın formuna geçiş (eski değer taşınmıyor), 390px.
  Toplantılar'da `+` toplantı başlatmayı, sayfadaki düğme kart formunu açıyor.
- Formun gönderdiği JOB ve HD istekleri gerçek server koduna verildi: JOB geçerli, HD yalnız `options` hatasıyla yazıldı.

- panel: todo → doing · work.start · 2026-12-23 18:18
- panel: doing → review · work.review · 2026-12-23 18:27
- panel: review → doing · work.send_back · 2026-12-23 18:39
- panel: doing → review · work.review · 2026-12-23 18:40
- panel: review → done · work.merge · 2026-12-23 18:43
