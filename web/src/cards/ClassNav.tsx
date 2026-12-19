import {useI18n} from "../i18n/context";
import {cardsHref, type Route} from "../router";
import {ClassIcon} from "./ClassIcon";
import {useCards} from "./CardsContext";

/** The sidebar's "Cards" section: every class found in the project, with its card and invalid counts. */

const activeClass = (route: Route, cardClass: (id: string) => string | null): string | null =>
  route.page === "cards" ? route.classPath : route.page === "card" || route.page === "review" ? cardClass(route.id) : null;

export const ClassNav = ({route}: {route: Route}) => {
  const {t} = useI18n();
  const {index, error} = useCards();
  if (index === null) {
    return error === null ? null : <p className="nav-note bad">{t.cardsUnavailable}</p>;
  }
  const active = activeClass(route, (id) => index.cards.find((card) => card.id === id)?.classPath ?? null);
  return (
    <nav className="nav" aria-label={t.navCards}>
      <p className="nav-section">{t.navCards}</p>
      {index.classes.length === 0 && <p className="nav-note">{t.noClasses}</p>}
      {index.classes.map((cls) => {
        const cards = index.cards.filter((card) => card.classPath === cls.path);
        const invalid = cards.filter((card) => card.errors.length > 0).length;
        return (
          <a key={cls.path} href={cardsHref(cls.path, null)} className={cls.path === active ? "active" : ""} title={cls.path}>
            <span className="nav-class"><ClassIcon cls={cls} /><span>{cls.settings?.title ?? cls.path}</span></span>
            <span className="row">
              {cls.error !== null && <span className="badge bad" title={cls.error}>!</span>}
              {invalid > 0 && <span className="badge bad" title={t.invalidCount(invalid)}>{invalid}</span>}
              <span className="mono-id">{cards.length}</span>
            </span>
          </a>
        );
      })}
    </nav>
  );
};
