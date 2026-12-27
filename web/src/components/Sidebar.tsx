import {CircleUser, Coins, Folder, GitBranch, LayoutDashboard, Play, Scale, Sparkles, SquareTerminal, Workflow, type LucideIcon} from "lucide-react";
import {useRef, useState} from "react";
import type {ProjectInfo} from "../../../shared/api";
import {useCards} from "../cards/CardsContext";
import {ClassNav} from "../cards/ClassNav";
import {pendingHumanDecisions} from "../decisions/cards";
import {shortId} from "../format";
import {LANGS, useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";
import {sessionHref, type Route} from "../router";
import {Shortcuts} from "../shortcuts/Shortcuts";
import {liveSessions, useSessions} from "../session/SessionsContext";
import {GitCount} from "./GitCount";
import {NewButton} from "./NewButton";
import {ProjectSwitcher} from "./ProjectSwitcher";
import {SessionCounts} from "./SessionCounts";
import {ThemeToggle} from "./ThemeToggle";
import {Count} from "./ui";

/**
 * Fixed navigation column (above the page on a narrow screen): brand and project (with the other running panels), pages (each with an icon; Decisions carries the count of pending
 * human decisions, Sessions those of running and idle live sessions and of open permission prompts, Git that of uncommitted files),
 * card classes (a page or class with a create dialog has a + for it), the sessions working now, language, theme and notification switches, keyboard shortcuts.
 * On a narrow screen only the brand shows, with a "Menu" button that opens the rest; a link, a + or Esc closes it.
 */

// `lang`: a name that stays English in every language, so a Turkish uppercase does not print "GİT".
type Item = {href: string; icon: LucideIcon; label: (t: Dict) => string; pages: Route["page"][]; lang: "en" | undefined; create: ((t: Dict) => string) | null};

const ITEMS: Item[] = [
  {href: "#/", icon: LayoutDashboard, label: (t) => t.navOverview, pages: ["overview"], lang: undefined, create: null},
  {href: "#/decisions", icon: Scale, label: (t) => t.navDecisions, pages: ["decisions"], lang: undefined, create: null},
  {href: "#/sessions", icon: SquareTerminal, label: (t) => t.navSessions, pages: ["sessions", "session"], lang: undefined, create: (t) => t.newSession},
  {href: "#/agents", icon: Sparkles, label: (t) => t.navAgentSkills, pages: ["agents", "agent", "init"], lang: "en", create: (t) => t.newAgentSkill},
  {href: "#/files", icon: Folder, label: (t) => t.navFiles, pages: ["files"], lang: undefined, create: null},
  {href: "#/git", icon: GitBranch, label: (t) => t.navGit, pages: ["git"], lang: "en", create: null},
  {href: "#/usage", icon: Coins, label: (t) => t.navUsage, pages: ["usage"], lang: undefined, create: null},
  {href: "#/accounts", icon: CircleUser, label: (t) => t.navAccounts, pages: ["accounts"], lang: undefined, create: null},
  {href: "#/flow", icon: Workflow, label: (t) => t.navFlow, pages: ["flow"], lang: undefined, create: null},
  {href: "#/commands", icon: Play, label: (t) => t.navCommands, pages: ["commands"], lang: undefined, create: null},
];

const LiveList = ({route}: {route: Route}) => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const live = liveSessions(sessions.data ?? []);
  const waiting = new Set((permissions.data ?? []).map((request) => request.sessionId));
  return (
    <div className="sidebar-foot">
      <p className="label">{t.liveSessions(live.length)}</p>
      <ul className="live-list">
        {live.map((session) => (
          <li key={session.sessionId}>
            <a href={sessionHref(session.sessionId)} title={session.title ?? session.sessionId}
              className={route.page === "session" && route.id === session.sessionId ? "active" : ""}
              aria-current={route.page === "session" && route.id === session.sessionId ? "page" : undefined}>
              <span className={`live-dot ${waiting.has(session.sessionId) ? "live-waiting" : `live-${session.liveness}`}`} aria-hidden="true" />
              <span className="sr-only">{waiting.has(session.sessionId) ? t.permissionRequest : t.liveness[session.liveness]}: </span>
              <span>{session.title ?? shortId(session.sessionId)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const Sidebar = ({route, project}: {route: Route; project: ProjectInfo | null}) => {
  const {lang, t, setLang} = useI18n();
  const {index} = useCards();
  const pending = index === null ? 0 : pendingHumanDecisions(index).length;
  const [notifications, setNotifications] = useState(typeof Notification === "undefined" ? "denied" : Notification.permission);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  // The focused link gets hidden with the menu, so the focus goes to the button.
  const close = (): void => {
    setOpen(false);
    toggle.current?.focus();
  };
  return (
    <aside className={open ? "sidebar open" : "sidebar"}
      onClick={(event) => { if (open && (event.target as Element).closest('a[href^="#"], .nav-new')) { close(); } }}
      onKeyDown={(event) => { if (open && event.key === "Escape" && !(event.target as Element).closest("dialog")) { close(); } }}>
      <div className="brand">
        <p className="brand-mark"><span>OF</span><span>Orange Factory</span></p>
        <p className="label" lang="en">{t.brandLabel}</p>
        {project !== null && <ProjectSwitcher project={project} />}
        <button ref={toggle} type="button" className="btn menu-toggle" aria-expanded={open}
          // Safari does not focus a clicked button, and Esc is heard only from inside the sidebar.
          onClick={() => { setOpen(!open); toggle.current?.focus(); }}>
          {t.menu}
          {!open && (
            <span className="nav menu-counts">
              {pending > 0 && <Count className="count" value={pending} label={t.decisionsWaiting(pending)} />}
              <SessionCounts />
            </span>
          )}
        </button>
      </div>
      <nav className="nav">
        {ITEMS.map((item) => (
          <div key={item.href} className="nav-row">
            <a href={item.href} className={item.pages.includes(route.page) ? "active" : ""}
              aria-current={!item.pages.includes(route.page) ? undefined : route.page === item.pages[0] ? "page" : "true"}>
              <span className="nav-class" lang={item.lang}><item.icon size={14} className="class-icon" aria-hidden="true" /><span>{item.label(t)}</span></span>
              {item.href === "#/decisions" && pending > 0 && <Count className="count" value={pending} label={t.decisionsWaiting(pending)} />}
              {item.href === "#/sessions" && <SessionCounts />}
              {item.href === "#/git" && <GitCount />}
            </a>
            {item.create !== null && <NewButton href={item.href} label={item.create(t)} />}
          </div>
        ))}
      </nav>
      <ClassNav route={route} />
      <LiveList route={route} />
      <div className="sidebar-foot">
        {notifications === "default" && (
          <button type="button" className="btn" onClick={() => void Notification.requestPermission().then(setNotifications)}>{t.enableNotifications}</button>
        )}
        <span className="mode-toggle" role="group" aria-label={t.language}>
          {LANGS.map((code) => (
            <button key={code} type="button" className={code === lang ? "btn btn-ink" : "btn"} aria-pressed={code === lang}
              onClick={() => setLang(code)}>{code}</button>
          ))}
        </span>
        <ThemeToggle />
        <Shortcuts />
      </div>
    </aside>
  );
};
