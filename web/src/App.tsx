import {useMemo, useRef} from "react";
import type {ProjectInfo} from "../../shared/api";
import {usePolled} from "./api";
import {AgentSkillPage} from "./agents/AgentSkillPage";
import {AgentSkillsPage} from "./agents/AgentSkillsPage";
import {CardsProvider, useCards} from "./cards/CardsContext";
import {InitPage} from "./catalog/InitPage";
import {Sidebar} from "./components/Sidebar";
import {Empty, ErrorLine} from "./components/ui";
import {pendingHumanDecisions} from "./decisions/cards";
import {DecisionsPage} from "./decisions/DecisionsPage";
import {FlowPage} from "./flow/FlowPage";
import {NoticesProvider} from "./decisions/NoticesContext";
import {useI18n} from "./i18n/context";
import {pageTitle} from "./page-title";
import {CardClassPage} from "./pages/CardClassPage";
import {CardPage} from "./pages/CardPage";
import {AccountsPage} from "./pages/AccountLimits";
import {CommandsPage} from "./pages/CommandsPage";
import {GitPage} from "./pages/GitPage";
import {Overview} from "./pages/Overview";
import {ProjectFiles} from "./pages/ProjectFiles";
import {ReviewPage} from "./pages/ReviewPage";
import {SessionPage} from "./pages/SessionPage";
import {SessionsPage} from "./pages/SessionsPage";
import {Usage} from "./pages/Usage";
import {useRoute, type Route} from "./router";
import {SessionsProvider, useSessions} from "./session/SessionsContext";
import {useAttention} from "./session/useAttention";

/**
 * Shell: sidebar + the routed page, all sharing the live card index and the polled session list. Past 100
 * lines on purpose: one switch case per route keeps the route → page table in one place.
 */

const PageFor = ({route}: {route: Route}) => {
  const {t} = useI18n();
  switch (route.page) {
    case "overview":
      return <Overview />;
    case "init":
      return <InitPage />;
    case "agents":
      return <AgentSkillsPage creating={route.creating} />;
    case "agent":
      return <AgentSkillPage key={route.path} path={route.path} />;
    case "decisions":
      return <DecisionsPage />;
    case "sessions":
      return <SessionsPage creating={route.creating} />;
    case "session":
      return <SessionPage key={route.id} sessionId={route.id} focus={route.focus} />;
    case "files":
      return <ProjectFiles />;
    case "git":
      return <GitPage />;
    case "usage":
      return <Usage />;
    case "accounts":
      return <AccountsPage />;
    case "cards":
      return <CardClassPage key={route.classPath} classPath={route.classPath} view={route.view} creating={route.creating} />;
    case "card":
      return <CardPage key={route.id} id={route.id} />;
    case "review":
      return <ReviewPage key={route.id} id={route.id} />;
    case "flow":
      return <FlowPage classPath={route.classPath} />;
    case "commands":
      return <CommandsPage />;
    case "missing":
      return <Empty text={t.pageMissing(route.hash)} />;
  }
};

const LiveErrors = () => {
  const {t} = useI18n();
  const {error, watchError} = useCards();
  return (
    <>
      <ErrorLine error={error} />
      <ErrorLine error={watchError === null ? null : t.watchStopped(watchError)} />
    </>
  );
};

/** Tab title, and browser notifications for what waits on the person (session/useAttention.ts). */
const Attention = ({route, project}: {route: Route; project: string | null}) => {
  const {t} = useI18n();
  const {sessions, permissions} = useSessions();
  const {index} = useCards();
  const decisions = useMemo(() => (index === null ? null : pendingHumanDecisions(index)), [index]);
  useAttention(sessions.data, permissions.data, decisions, pageTitle(route, t, index?.classes ?? [], sessions.data ?? [], project));
  return null;
};

export const App = () => {
  const route = useRoute();
  const project = usePolled<ProjectInfo>("/api/project", 0);
  const main = useRef<HTMLElement>(null);
  const {t} = useI18n();
  return (
    <CardsProvider>
      <SessionsProvider>
        <NoticesProvider>
          <Attention route={route} project={project.data?.name ?? null} />
          <div className="app">
            {/* A button, not href="#main": the hash is the route. */}
            <button type="button" className="btn skip-link" onClick={() => main.current?.focus()}>{t.skipToContent}</button>
            <Sidebar route={route} project={project.data} />
            <main className="main" ref={main} tabIndex={-1}>
              <ErrorLine error={project.error} />
              <LiveErrors />
              <PageFor route={route} />
            </main>
          </div>
        </NoticesProvider>
      </SessionsProvider>
    </CardsProvider>
  );
};
