import {createContext, useContext, useEffect, useState, type ReactNode} from "react";
import {messageOf, postJson} from "../api";
import {en} from "./en";
import {tr, type Dict} from "./tr";

/** The UI language: chosen in the sidebar, kept in this browser; first visit follows the browser's language.
 * The server is told, for the first message of `work start`. */

export type Lang = "tr" | "en";

export const LANGS: Lang[] = ["tr", "en"];
const DICTS: Record<Lang, Dict> = {tr, en};
const STORAGE_KEY = "orange-factory.lang";

type I18n = {lang: Lang; t: Dict; setLang: (lang: Lang) => void};

const I18nContext = createContext<I18n | null>(null);

const initialLang = (): Lang => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "tr" || saved === "en") {
    return saved;
  }
  return navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en";
};

export const I18nProvider = ({children}: {children: ReactNode}) => {
  const [lang, setLangState] = useState<Lang>(initialLang);
  // <html lang> drives CSS uppercasing: Turkish "i" becomes "İ" only under lang="tr".
  useEffect(() => {
    document.documentElement.lang = lang;
    postJson("/api/language", {language: lang}).catch((failure: unknown) =>
      console.warn("the server was not told the panel's language", {lang, error: messageOf(failure)}));
  }, [lang]);
  const setLang = (next: Lang): void => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  };
  return <I18nContext.Provider value={{lang, t: DICTS[lang], setLang}}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18n => {
  const value = useContext(I18nContext);
  if (value === null) {
    throw new Error("useI18n used outside <I18nProvider>");
  }
  return value;
};
