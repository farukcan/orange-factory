import {useEffect, useState, useSyncExternalStore} from "react";

/**
 * The panel's theme: System / Light / Dark, chosen in the sidebar and kept in this browser (per panel:
 * each port is its own origin). `<html data-theme>` is the theme on screen; index.html sets it before
 * the first paint by the same rule. Past CSS, Monaco and mermaid follow that attribute.
 */

export type Theme = "light" | "dark";
export type ThemeChoice = "system" | Theme;

export const THEME_CHOICES: ThemeChoice[] = ["system", "light", "dark"];
const STORAGE_KEY = "orange-factory.theme";

export const themeChoice = (stored: string | null): ThemeChoice => stored === "light" || stored === "dark" ? stored : "system";

export const resolveTheme = (choice: ThemeChoice, systemDark: boolean): Theme =>
  choice !== "system" ? choice : systemDark ? "dark" : "light";

export const currentTheme = (): Theme => document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export const subscribeTheme = (listener: () => void): (() => void) => {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {attributeFilter: ["data-theme"]});
  return () => observer.disconnect();
};

export const useTheme = (): Theme => useSyncExternalStore(subscribeTheme, currentTheme);

/** A colour token of styles/theme.css as shown now, for what cannot take var(). */
export const cssColor = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** The choice and its effect on the page; used by the sidebar, which is always mounted. */
export const useThemeChoice = (): {choice: ThemeChoice; setChoice: (choice: ThemeChoice) => void} => {
  const [choice, setState] = useState<ThemeChoice>(() => themeChoice(localStorage.getItem(STORAGE_KEY)));
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const apply = (): void => {
      document.documentElement.dataset.theme = resolveTheme(choice, system.matches);
    };
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [choice]);
  const setChoice = (next: ThemeChoice): void => {
    localStorage.setItem(STORAGE_KEY, next);
    setState(next);
  };
  return {choice, setChoice};
};
