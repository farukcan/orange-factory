import type {CrepeLocale} from "@milkdown/crepe/builder";
import type {Lang} from "../../i18n/context";

/**
 * Crepe's own texts in the panel's languages. Here rather than in i18n/, so they load with the editor's
 * chunk. English is Crepe's default; the features left out (AI, MDX, LaTeX) need no Turkish.
 */

type Unused = `ai.${string}` | `mdx.${string}` | "format.inlineMath" | "block.mathBlock" | "slashMenu.math";

const TR: Omit<CrepeLocale, Extract<keyof CrepeLocale, Unused>> = {
  "common.confirm": "Tamam",
  "placeholder.text": "Yaz ya da / ile blok ekle",
  "format.bold": "Kalın",
  "format.italic": "İtalik",
  "format.strikethrough": "Üstü çizili",
  "format.inlineCode": "Satır içi kod",
  "format.link": "Link",
  "block.paragraph": "Paragraf",
  "block.heading1": "Başlık 1",
  "block.heading2": "Başlık 2",
  "block.heading3": "Başlık 3",
  "block.heading4": "Başlık 4",
  "block.heading5": "Başlık 5",
  "block.heading6": "Başlık 6",
  "block.quote": "Alıntı",
  "block.divider": "Ayraç",
  "block.bulletList": "Madde listesi",
  "block.orderedList": "Numaralı liste",
  "block.taskList": "Görev listesi",
  "block.image": "Görsel",
  "block.table": "Tablo",
  "block.codeBlock": "Kod bloğu",
  "slashMenu.textGroup": "Metin",
  "slashMenu.listGroup": "Liste",
  "slashMenu.advancedGroup": "Gelişmiş",
  "slashMenu.componentGroup": "Bileşenler",
  "slashMenu.text": "Metin",
  "slashMenu.bulletList": "Madde listesi",
  "slashMenu.orderedList": "Numaralı liste",
  "slashMenu.taskList": "Görev listesi",
  "slashMenu.codeBlock": "Kod",
  "blockHandle.add": "Blok ekle",
  "link.placeholder": "Link yapıştır…",
  "link.copy": "Linki kopyala",
  "link.edit": "Linki düzenle",
  "link.remove": "Linki kaldır",
  "image.upload": "Yükle",
  "image.uploadFile": "Dosya yükle",
  "image.pasteLink": "Görselin yolu ya da linki",
  "image.caption": "Görsel açıklaması",
  "code.searchLanguage": "Dil ara",
  "code.noResult": "Sonuç yok",
  "code.noLanguage": "Metin",
  "code.copy": "Kopyala",
  "code.edit": "Düzenle",
  "code.hide": "Gizle",
  "code.preview": "Önizleme",
  "code.previewLoading": "Yükleniyor…",
  "table.addRow": "Satır ekle",
  "table.addColumn": "Sütun ekle",
  "table.deleteRow": "Satırı sil",
  "table.deleteColumn": "Sütunu sil",
  "table.alignLeft": "Sütunu sola hizala",
  "table.alignCenter": "Sütunu ortala",
  "table.alignRight": "Sütunu sağa hizala",
};

const EN: Partial<CrepeLocale> = {
  "placeholder.text": "Write, or type / to add a block",
  "image.pasteLink": "Image path or link", // there is no upload to be the other choice
};

export const CREPE_LOCALE: Record<Lang, Partial<CrepeLocale>> = {tr: TR, en: EN};

/** Names Crepe has no text for. */
export const LABELS: Record<Lang, {editor: string; menu: string; toolbar: string; codeLanguage: string}> = {
  tr: {editor: "Görsel metin editörü", menu: "Blok ekle", toolbar: "Biçimlendirme", codeLanguage: "Dil"},
  en: {editor: "Visual text editor", menu: "Add block", toolbar: "Formatting", codeLanguage: "Language"},
};
