import type {ProjectInfo} from "../../../shared/api";
import type {Dict} from "../i18n/tr";
import {ClassNav} from "../cards/ClassNav";
import {LANGS, useI18n} from "../i18n/context";
import type {Route} from "../router";

/** Fixed navigation column: brand and project, numbered pages, card classes, language switch. */

type Item = {href: string; label: (t: Dict) => string; pages: Route["page"][]};

const ITEMS: Item[] = [
  {href: "#/", label: (t) => t.navOverview, pages: ["overview"]},
  {href: "#/files", label: (t) => t.navFiles, pages: ["files"]},
];

type Props = {route: Route; project: ProjectInfo | null};

export const Sidebar = ({route, project}: Props) => {
  const {lang, t, setLang} = useI18n();
  return (
    <aside className="sidebar">
      <div className="brand">
        <p className="brand-mark"><span>OF</span><span>Orange Factory</span></p>
        <p className="label" lang="en">{t.brandLabel}</p>
        {project !== null && <p className="brand-project" title={project.root}>{project.name}</p>}
      </div>
      <nav className="nav">
        {ITEMS.map((item, index) => (
          <a key={item.href} href={item.href} className={item.pages.includes(route.page) ? "active" : ""}>
            <span>{String(index + 1).padStart(2, "0")} / {item.label(t)}</span>
          </a>
        ))}
      </nav>
      <ClassNav route={route} />
      <div className="sidebar-foot">
        <span className="mode-toggle" role="group" aria-label={t.language}>
          {LANGS.map((code) => (
            <button key={code} type="button" className={code === lang ? "btn btn-ink" : "btn"} aria-pressed={code === lang}
              onClick={() => setLang(code)}>{code}</button>
          ))}
        </span>
      </div>
    </aside>
  );
};
