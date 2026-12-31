import type {FlowMove} from "../../../shared/cards";

/** Turkish strings of the flow page: a class's stages, the agent of each and the moves between them (spread into tr.ts). */

const moves: Record<FlowMove, string> = {
  start: "Başlat", review: "İncelemeye", send_back: "Geri gönder", merge: "Merge", discard: "Discard", by_agent: "Agent bitirince",
};

export const flowTr = {
  navFlow: "Akış",
  flowHelp: "Akış açıklaması",
  flowIntro: "Satır bir aşama. Geçiş sütunları: kart o aşamadayken olay olunca gideceği aşama. Agent: o aşamada oturumun başladığı agent; otomatik: panelin karttan başlattığı worktree oturumunun turu hatasız bitip kart o aşamaya geçince agent kendiliğinden başlar; kartı kanban'da elle taşıyınca panel sorar.",
  flowNone: "Akışı düzenlenebilen sınıf yok: rolü olmayan ve kanban ya da work alanı bir enum olan sınıflar burada görünür.",
  flowMoves: moves,
  flowStage: "Aşama",
  flowCards: "Kart",
  flowInitial: "Başlangıç",
  flowAuto: "Otomatik",
  flowNoMove: "—",
  flowUp: (stage: string) => `${stage} yukarı`,
  flowDown: (stage: string) => `${stage} aşağı`,
  flowRemove: "Sil",
  flowHasCards: (count: number) => `Bu aşamada ${count} kart var: önce kartları taşı.`,
  flowIsInitial: "Yeni kartlar bu aşamada başlıyor: önce başka bir aşamayı başlangıç seç.",
  flowMissingAgent: (name: string) => `${name} (bulunamadı)`,
  flowAutoNeedsAgent: "Önce bir agent seç",
  flowNewStage: "yeni aşama",
  flowAddStage: "Aşama ekle",
  flowSave: "Kaydet",
  flowSaved: "Kaydedildi.",
  flowUnsaved: (classPath: string) => `${classPath} akışındaki kaydedilmemiş değişiklikler kaybolacak.`,
};
