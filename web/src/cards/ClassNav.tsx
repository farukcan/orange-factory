import {NewButton} from "../components/NewButton";
import {Count} from "../components/ui";
import {useI18n} from "../i18n/context";
import {cardsHref, type Route} from "../router";
import {ClassIcon} from "./ClassIcon";
import {useCards} from "./CardsContext";

/** The sidebar's "Cards" section: every class found in the project, with its invalid (red), index.yaml `badge` (orange) and card counts, and a + for a new one. */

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
        const badge = cls.settings?.badge ?? null;
        const flagged = badge === null ? 0 : cards.filter((card) => badge.values.some((value) => value === card.data[badge.field])).length;
        return (
          <div key={cls.path} className="nav-row">
            <a href={cardsHref(cls.path, null)} className={cls.path === active ? "active" : ""} title={cls.path}
              aria-current={cls.path !== active ? undefined : route.page === "cards" ? "page" : "true"}>
              <span className="nav-class"><ClassIcon cls={cls} /><span className="as-written">{cls.settings?.title ?? cls.path}</span></span>
              <span className="row">
                {cls.error !== null && <Count className="badge bad" value="!" label={cls.error} />}
                {invalid > 0 && <Count className="badge bad" value={invalid} label={t.invalidCount(invalid)} />}
                {badge !== null && flagged > 0 && <Count className="count" value={flagged} label={t.badgeCount(flagged, badge.field, badge.values)} />}
                <Count className="mono-id" value={cards.length} label={t.cardCount(cards.length)} />
              </span>
            </a>
            {cls.settings !== null && cls.schema !== null && (
              <NewButton href={cardsHref(cls.path, route.page === "cards" && route.classPath === cls.path ? route.view : null)}
                label={cls.settings.role === "meeting" ? t.startMeeting : t.newCardOf(cls.settings.title)} />
            )}
          </div>
        );
      })}
    </nav>
  );
};
