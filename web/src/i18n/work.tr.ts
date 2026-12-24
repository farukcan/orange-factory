import type {SessionTurn} from "../../../shared/sessions";
import type {WorkBlock} from "../../../shared/work";

/** Turkish strings of work started from a card: its worktree, its sessions and the turn badge (spread into tr.ts). */

const blocked: Record<WorkBlock, string> = {
  no_git: "Bu proje bir git deposu değil, worktree açılamaz.",
  not_main_folder: "Panel deponun ana klasöründe çalışmıyor (alt klasör ya da worktree); worktree açmak için paneli ana klasörde başlat.",
  detached_head: "Ana klasör bir branch'te değil (detached HEAD); worktree açmak için bir branch'e geç.",
  no_commit: "Depoda henüz commit yok; worktree ilk commit'ten sonra açılır.",
};

const turn: Record<SessionTurn["state"], string> = {done: "Tur bitti", stopped: "Durduruldu", error: "Hata ile bitti", unknown: "Bilinmiyor"};

export const workTr = {
  work: "İş",
  startWork: "Başlat",
  startWorkOn: (cardId: string) => `${cardId} üzerinde çalış`,
  workPrompt: (cardId: string, path: string) => `${cardId} kartındaki işi yap: ${path}`,
  byAgentPrompt: (field: string, to: string) => `İşin bitince kartın \`${field}\` alanını \`${to}\` yap.`,
  writeCard: "Agent'a yazdır",
  // Must not start with a slash: Claude Code would run it as a command and fail where the skill is not installed.
  writeCardPrompt: (classPath: string) => [
    `${classPath} sınıfında yeni bir kart aç ve yaz.`,
    `Önce ${classPath}/index.md dosyasını oku ve kurallarına uy; kuruluysa /of-card skill'ini izle.`,
    "Kartı projenin dilinde yaz. Önemli bir şey belirsizse bana sor.",
    "İstek: ",
  ].join("\n"),
  workPlace: "Nerede çalışsın",
  inWorktree: "Worktree'de (önerilen)",
  inMainFolder: "Ana klasörde",
  mainFolderWarning: "Değişiklikler doğrudan ana klasöre yazılır; ayrı inceleme ve geri alma yok.",
  workBlocked: blocked,
  worktreeNew: (branch: string, base: string) => `Yeni worktree: ${branch} ← ${base}. Son commit'ten başlar; ana klasördeki commit'lenmemiş değişiklikler gelmez.`,
  worktreeLeftBehind: "Commit'lenmemiş şu dosyalar worktree'ye gelmeyecek:",
  worktreeOpenGit: "Git sayfasını yeni sekmede aç",
  worktreeReused: (branch: string, base: string) => `Açık worktree kullanılır: ${branch} ← ${base}.`,
  worktreeSetup: "Kurulum komutu (bir kez çalışır)",
  worktreeHome: "~/.orange-factory klasörü ilk kez oluşturulur.",
  worktreeSandbox: "Bash, sandbox içinde çalışır: ana klasörde yalnız kartlara yazabilir. gh, docker, watchman ve commit imzalama çalışmaz.",
  worktreeOpening: "Worktree hazırlanıyor ve oturum açılıyor; kurulum komutu birkaç dakika sürebilir…",
  moveCard: (from: string, to: string) => `Oturum başlayınca kartı taşı: ${from} → ${to}`,
  moveStartTitle: (cardId: string, from: string, to: string) => `${cardId}: ${from} → ${to}`,
  moveAndStart: "Taşı ve çalıştır",
  moveOnly: "Sadece taşı",
  moveStartWorking: "Bu kartın worktree'sinde bir oturum çalışıyor: yenisi onun turu bitince ya da durdurulunca başlayabilir.",
  cardNotMoved: (error: string) => `Oturum başladı ama kartın statüsü yazılamadı: ${error}`,
  openSession: "Oturumu aç",
  openFolder: "Klasörü aç",
  toReview: "İncelemeye al",
  toReviewTitle: (from: string, to: string) => `Kartın statüsü: ${from} → ${to}`,
  turnLabel: (state: SessionTurn["state"], files: number | null) =>
    (state === "error" || files === null ? turn[state] : `${turn[state]} · ${files} dosya`),
  turnShort: (state: SessionTurn["state"], files: number | null) => (state === "error" || files === null ? turn[state] : `${turn[state]} · ${files}`),
  turnHint: "Agent seni bekliyor: tur bitti, iş bitti demek değil.",
  leftOpen: "Worktree hâlâ açık",
  leftOpenHint: "Worktree hâlâ açık: merge et ya da at.",
  readOnlyTerminal: "Bu oturum worktree'de bir terminalde açık: buradan mesaj gitmez. Terminalde kapatınca panelden devam ettirebilirsin.",
  readOnlyForeign: (path: string) => `Bu oturum panelin açmadığı bir worktree'de çalıştı (${path}): burada salt okunur.`,
  readOnlyGone: "Bu oturumun worktree'si artık yok: oturum salt okunur.",
  readingLimits: "Limitler okunuyor…",
};
