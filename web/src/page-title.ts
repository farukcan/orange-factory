import type {CardClass} from "../../shared/cards";
import type {SessionSummary} from "../../shared/sessions";
import {shortId} from "./format";
import type {Dict} from "./i18n/tr";
import type {Route} from "./router";

/** The browser tab title: "page · project", so tabs of two projects tell apart. A card or session page is named by its id or name. */

const pageName = (route: Route, t: Dict, classes: CardClass[], sessions: SessionSummary[]): string | null => {
  switch (route.page) {
    case "overview": return t.navOverview;
    case "init": return t.initTitle;
    case "decisions": return t.navDecisions;
    case "sessions": return t.navSessions;
    case "session": return sessions.find((session) => session.sessionId === route.id)?.title ?? t.sessionLabel(shortId(route.id));
    case "agents": return t.navAgentSkills;
    // A skill is named by its folder, an agent by its file.
    case "agent": return route.path.replace(/\/SKILL\.md$/, "").split("/").at(-1)?.replace(/\.md$/, "") ?? route.path;
    case "files": return t.navFiles;
    case "git": return t.navGit;
    case "usage": return t.navUsage;
    case "accounts": return t.navAccounts;
    case "flow": return t.navFlow;
    case "commands": return t.navCommands;
    case "cards": return classes.find((cls) => cls.path === route.classPath)?.settings?.title ?? route.classPath;
    case "card": return route.id;
    case "review": return `${t.review} ${route.id}`;
    case "missing": return null;
  }
};

export const pageTitle = (route: Route, t: Dict, classes: CardClass[], sessions: SessionSummary[], project: string | null): string =>
  [pageName(route, t, classes, sessions), project ?? "Orange Factory"].filter((part) => part !== null).join(" · ");
