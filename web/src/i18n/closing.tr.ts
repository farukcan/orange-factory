import type {Closing} from "../../../shared/closing";

/** Turkish strings of ending a card's work: merge, discard, conflicts and finishing what was cut off (spread into tr.ts). */

const closing: Record<Closing, string> = {merge: "Merge", discard: "Discard"};

export const closingTr = {
  closing,
  closeWork: "Bitir",
  closeFinish: (action: Closing) => `${closing[action]}'${action === "merge" ? "i" : "ı"} tamamla`,
  closeUnfinished: (action: Closing) => `${closing[action]} yarım kaldı: panel ortasında kapanmış ya da son adımlar hata vermiş. Kaldığı yerden tamamlanır.`,
  closeHint: (base: string) => `Merge: ${base} üstüne tek commit. Discard: branch silinir, iş gizli bir ref'te kalır. İkisi de önce onay ister.`,
  closeWorking: "Bir oturum çalışıyor: turun bitmesini bekle ya da oturumu durdur.",
  closeOtherUnfinished: "Yarım kalan işlem önce tamamlanmalı.",
  closeOtherBranch: (branch: string) => `Worktree şu an ${branch} branch'inde değil: merge ve discard için önce ona dön.`,
  closeMainElsewhere: (main: string | null, base: string) => `Ana klasör ${main ?? "hiçbir branch"}'te: merge için orada ${base} branch'ine geç.`,
  closeConflicts: "Conflict çözülmeden merge olmaz.",
  mergeTitle: (branch: string, base: string) => `Merge: ${branch} → ${base}`,
  mergeMessage: "Commit mesajı",
  mergeEffect: (base: string) => `${base} üstüne tek commit olur, sonra worktree ve branch silinir. Push yapılmaz. Geri almak için: git revert.`,
  mergeNothing: "Branch'te değişiklik yok: commit oluşmaz, yalnız worktree ve branch silinir.",
  mergeSecured: (base: string) => `Commit ${base} üstünde. Kalan: kartın statüsü, worktree'nin ve branch'in silinmesi.`,
  mergeInTheWay: "Ana klasörde bu dosyalarda commit'lenmemiş değişiklik var ve branch de onları değiştiriyor. Önce onları commit'le ya da geri al; yoksa git merge'i reddeder, hiçbir şey değişmez.",
  closeUncommitted: (files: number) => `Commit'lenmemiş ${files} dosya ya da klasör de commit'lenir`,
  closeIgnored: (files: number) => `Ignore'lu ${files} dosya ya da klasör worktree ile silinir; hiçbir commit'te kalmaz`,
  closeMore: (files: number) => `… ve ${files} tane daha`,
  closeStopsSession: "Worktree'de boşta bekleyen oturum kapatılır; sohbeti salt okunur kalır.",
  closeCardMoves: (from: string, to: string) => `Kartın statüsü: ${from} → ${to}`,
  closeCardStays: "Kartın statüsü değişmez: sınıfının akışında bu statü için bir geçiş yok.",
  discardTitle: (branch: string) => `Discard: ${branch}`,
  discardEffect: "Worktree ve branch silinir, ana klasör değişmez. İşin kopyası gizli bir ref'te kalır; panelde listelenmez. Geri getirmek için:",
  discardSecured: "İşin kopyası gizli ref'te. Kalan: kartın statüsü, worktree'nin ve branch'in silinmesi. Geri getirmek için:",
  conflictTitle: (files: number) => `Conflict: ${files} dosya`,
  conflictHint: (base: string) =>
    `${base} worktree'ye alınırken çıktı; ana klasör değişmedi. Aşağıdaki notla bir oturuma çözdür, ya da worktree klasöründe kendin çözüp "git add" yap. Sonra yine Merge.`,
  conflictNote: (base: string, files: string[]) =>
    `${base} bu worktree'ye merge edilirken conflict çıktı. Her dosyada iki tarafın işini de koruyarak çöz, testleri çalıştır, sonra "git add" ve "git commit" ile merge'i bitir.\n\n${files.map((file) => `- ${file}`).join("\n")}`,
};
