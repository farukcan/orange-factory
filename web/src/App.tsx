import type {ProjectInfo} from "../../shared/api";
import {usePolled} from "./api";
import {CardsProvider, useCards} from "./cards/CardsContext";
import {Sidebar} from "./components/Sidebar";
import {Empty, ErrorLine} from "./components/ui";
import {useI18n} from "./i18n/context";
import {CardClassPage} from "./pages/CardClassPage";
import {CardPage} from "./pages/CardPage";
import {AccountsPage} from "./pages/AccountLimits";
import {GitPage} from "./pages/GitPage";
import {Overview} from "./pages/Overview";
import {ProjectFiles} from "./pages/ProjectFiles";
import {SessionPage} from "./pages/SessionPage";
import {SessionsPage} from "./pages/SessionsPage";
import {Usage} from "./pages/Usage";
import {useRoute, type Route} from "./router";
import {SessionsProvider} from "./session/SessionsContext";

/** Shell: sidebar + the routed page, all sharing the live card index and the polled session list. */

const PageFor = ({route}: {route: Route}) => {
  const {t} = useI18n();
  switch (route.page) {
    case "overview":
      return <Overview />;
    case "sessions":
      return <SessionsPage />;
    case "session":
      return <SessionPage key={route.id} sessionId={route.id} />;
    case "files":
      return <ProjectFiles />;
    case "git":
      return <GitPage />;
    case "usage":
      return <Usage />;
    case "accounts":
      return <AccountsPage />;
    case "cards":
      return <CardClassPage key={route.classPath} classPath={route.classPath} view={route.view} />;
    case "card":
      return <CardPage key={route.id} id={route.id} />;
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

export const App = () => {
  const route = useRoute();
  const project = usePolled<ProjectInfo>("/api/project", 0);
  return (
    <CardsProvider>
      <SessionsProvider>
        <div className="app">
          <Sidebar route={route} project={project.data} />
          <main className="main">
            <ErrorLine error={project.error} />
            <LiveErrors />
            <PageFor route={route} />
          </main>
        </div>
      </SessionsProvider>
    </CardsProvider>
  );
};
