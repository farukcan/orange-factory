import {useI18n} from "../i18n/context";
import {THEME_CHOICES, useThemeChoice} from "../theme";

/** System / Light / Dark, fused like the language toggle. */
export const ThemeToggle = () => {
  const {t} = useI18n();
  const {choice, setChoice} = useThemeChoice();
  return (
    <span className="mode-toggle" role="group" aria-label={t.theme}>
      {THEME_CHOICES.map((option) => (
        <button key={option} type="button" className={option === choice ? "btn btn-ink" : "btn"} aria-pressed={option === choice}
          onClick={() => setChoice(option)}>{t.themes[option]}</button>
      ))}
    </span>
  );
};
