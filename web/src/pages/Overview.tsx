import {byRecent, CardLink, Updated} from "../cards/cells";
import {useCards} from "../cards/CardsContext";
import {InitBanner} from "../catalog/InitBanner";
import {Loading, PageHead} from "../components/ui";
import {OverviewDecisions} from "../decisions/OverviewDecisions";
import {StartMeetingButton} from "../decisions/StartMeeting";
import {useI18n} from "../i18n/context";
import {cardsHref} from "../router";
import {OverviewSessions} from "./OverviewSessions";

/** The landing page: decisions and sessions that need the person, then card problems, then what changed lately. */

const RECENT = 12;

export const Overview = () => {
  const {t} = useI18n();
  const {index} = useCards();

  const broken = index?.classes.filter((cls) => cls.error !== null) ?? [];
  const invalid = index?.cards.filter((card) => card.errors.length > 0) ?? [];
  const recent = [...index?.cards ?? []].sort(byRecent).slice(0, RECENT);
  return (
    <>
      <PageHead label={t.navOverview} title={t.overviewTitle} actions={<StartMeetingButton classPath={null} creating={false} />} />
      <InitBanner />
      <OverviewDecisions />
      <OverviewSessions />
      {index === null && <Loading />}
      {index?.classes.length === 0 && <div className="empty"><span><a href="#/init">{t.noClassesHint}</a></span></div>}
      {broken.length > 0 && (
        <section className="panel-section">
          <p className="label">{t.brokenClasses(broken.length)}</p>
          {broken.map((cls) => (
            <a key={cls.path} className="card-link" href={cardsHref(cls.path, null)}>
              <span className="mono-id">{cls.path}/</span><span className="bad-text">{cls.error}</span>
            </a>
          ))}
        </section>
      )}
      {invalid.length > 0 && (
        <section className="panel-section">
          <p className="label">{t.invalidCards(invalid.length)}</p>
          {invalid.map((card) => (
            <div key={card.path} className="overview-row">
              <CardLink card={card} />
              <ul className="error-list">{card.errors.map((error) => <li key={error}>{error}</li>)}</ul>
            </div>
          ))}
        </section>
      )}
      {recent.length > 0 && (
        <section className="panel-section">
          <p className="label">{t.recentCards}</p>
          {recent.map((card) => (
            <div key={card.path} className="spread"><CardLink card={card} /><Updated card={card} /></div>
          ))}
        </section>
      )}
    </>
  );
};
