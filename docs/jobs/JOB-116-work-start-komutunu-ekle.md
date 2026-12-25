---
title: work start komutunu ekle
status: done
created: 2026-12-24
plan: PLAN-019
story: STORY-014
---

Kurallar: [[MD-032]]. [[JOB-113]]'ten sonra: model kuralını kullanır ve aynı dosyaya (`auto-start.ts`) dokunur.

## Yapılacaklar

1. Sunucuda eksik ayarları dolduran küçük bir route: agent aşamadan, model [[MD-031]]'den, kalanı dialog'un varsayılanlarından. Sonra var olan `startWork`'ü çağırır; dialog'un isteği değişmez.
2. İlk mesajı üreten kod bugün iki yerde (`auto-start.ts` ve web metinleri). Bu komut sunucudakini kullansın, üçüncü kopya açma.
3. `cli.ts`'e `work start <KART> [--account <klasör>]`. `work`, `main-folder.ts`'teki ortak komut listesine de girmeli; yoksa worktree'de yanlış kök aranır.
4. `panels.ts`: projenin kendi panelini bulan arama (`runningPanels` onu bilerek dışlıyor).
5. Çağıran bir agent ise (`CLAUDECODE` ortam değişkeni) açık bir hatayla dur; [[JOB-117]] bunu karara göre açar.
6. README ve `docs/spec.md`.

## Kabul ölçütleri

[[STORY-014]]'ün ölçütleri. Ayrıca:

- [x] Aynı kart için art arda iki komut iki oturum açmaz.
- [x] Worktree uzun sürede hazırlanıyorsa komut erken vazgeçip ikinci denemeye yol açmaz.

**Doğrulama:** panel yok, iki panel, çok hesap, `cardError` ve çift istek için test; gerçek panelde bir kez dene.

## Yapıldı

- `work start` → `POST /api/work/<KART>/start-default` (`server/work/start-default.ts`) → var olan `startWork`. İlk mesaj `auto-start.ts`'teki `promptFor`'dan gelir; İngilizcedir, Türkçe dialog'unki Türkçedir.
- Yanıt süre sınırı olmadan `node:http` ile beklenir; `fetch` 5 dakikada vazgeçiyor.
- Açık panelin yanında sorulamayan ikinci bir kayıt varsa komut durur: bir panel ötekinin oturumlarını bilmez.
- Kart taşınamazsa exit 0: [[AD-021]].
- Aşamanın agent'ı projede yoksa oturum, dialog'daki gibi, agent'sız ve uyarısız başlar.
- **Denendi:** derlenmiş CLI ve gerçek panel süreciyle, geçici projede, sahte `claude` ile. `worktree.setup` 315 sn sürerken ilk komut 316 sn bekleyip session id'yi yazdı, 20. saniyedeki ikinci komut reddedildi. Komutlar bir worktree'den çalıştırıldı.
- **Denenmedi:** gerçek `claude` ile oturum açmak.
- **Testler:** tip kontrolü temiz, 890 testin 889'u geçti. Kalan `cards-api.test.ts` dosya izleme testi sandbox'ta `EMFILE` ile düşüyor, değişiklikten önce de düşüyordu.

- panel: todo → doing · work.start · 2026-12-25 02:50

## QA: kaldı

**Sorun: tek panel açıkken komut "2 panels are open" deyip exit 1 veriyor.** Panel kayıt dosyasının adında eskiden port yoktu (`<proje>.json`, [[JOB-065]] öncesi), şimdi var (`<proje>-<port>.json`). Eski dosya silinmediği için aynı port iki kez sayılıyor. npm'deki 0.1.4 bu kaydı hiç yazmıyor; sorun, JOB-065 öncesi main'i çalıştırmış makinelerde çıkar. Bu makinede çıkar: `~/.orange-factory/panels/` içinde bu projenin iki kaydı da 4786 portunu gösteriyor.

- **Yeniden üretme:** `~/.orange-factory/panels/` içindeki `<proje>-<port>.json`'u `<proje>.json` adıyla kopyala, tek panel açıkken `work start JOB-NNN` çalıştır.
- **Olan:** `2 panels are open for … (ports 63087, 63087); close all but one`, exit 1. Kapatılacak ikinci panel yok.
- **Olması gereken:** aynı port tek panel sayılır, oturum başlar.
- **Yer:** `server/panels.ts`, `ownPanels`: kayıtlar porta göre tekilleştirilmeli.
- **Test:** `test/work-start-command.test.ts`, "counts one panel once…". Düzeltilene kadar bilerek kırmızı.

**Ölçütler** ([[STORY-014]]):

- Geçti: worktree'de başlatma ve session id, hesap listesi, panel kapalı / iki panel / ulaşılamıyor ayrımı, taşınamayan kart, art arda ve aynı anda iki komut.
- Agent, model, izin modu, effort ve statü dialog'la aynı. "Son oturumun agent'ı" yolunun testi yoktu, eklendi ve geçti.
- İlk mesaj Türkçe panelde dialog'unkiyle aynı değil: komutunki İngilizce. Bu işin 2. maddesi bunu istediği için hata saymadım, ama story'nin "aynıdır" ölçütüyle çelişiyor; story'ye istisna yazılmalı.
- Agent'ın komutu kullanması [[JOB-117]]'nin işi; şimdilik açık hatayla reddediliyor.

**Çalıştırılan:** tip kontrolü temiz. Bütün testlerde QA eklerinden önce 890'ın 889'u geçti; düşen, sandbox'ta `EMFILE` alan dosya izleme testi. 315 saniyelik bekleme denemesini tekrarlamadım, gerçek `claude` ile de denemedim.

- panel: review → doing · work.send_back · 2026-12-25 03:21

## QA sonrası düzeltme

- `ownPanels` kayıtları porta göre tekilleştirir; eski adlı kayıt dosyası ikinci panel sayılmaz. QA'nın kırmızı testi geçti.
- Bu makinenin gerçek kayıtlarıyla bakıldı (iki dosya, ikisi de 4786): tek panel bulundu. Gerçek panelde iş başlatılmadı.
- Tip kontrolü temiz, 892 testin 891'i geçti; düşen yine sandbox'taki `EMFILE` testi.
- Açık: ilk mesajın dili için [[STORY-014]]'e istisna yazılmadı, ölçütü değiştirmek insanın kararı.

## QA: geçti (2. tur)

Önceki turun hatası düzeldi: aynı portu gösteren eski ve yeni adlı iki kayıt tek panel sayılıyor.

- **Uçtan uca denendi:** derlenmiş CLI ve ayrı panel süreciyle, geçici projede, sahte `claude` ile. İki kayıt dosyası varken komut oturumu açtı, yalnız session id'yi stdout'a yazdı, kart `doing` oldu.
- Aynı kart için ikinci komut, agent çağrısı ve kapalı panel ayrı ayrı mesajla exit 1 verdi.
- **Testler:** tip kontrolü temiz, 892 testin 891'i geçti. Düşen, sandbox'ta `EMFILE` alan `cards-api.test.ts` dosya izleme testi.
- **Denenmedi:** gerçek `claude` ile oturum açmak. 315 saniyelik bekleme bu turda da tekrarlanmadı.
- **Açık, bu işi bekletmez:** ilk mesajın dili [[STORY-014]]'ün ölçütüyle çelişiyor. [[HD-019]] panelin dilini seçti; işi [[JOB-124]] yapar.

- panel: review → done · work.merge · 2026-12-25 14:27
