import type {ProjectInfo} from "../../shared/api";
import {usePolled} from "./api";
import {Sidebar} from "./components/Sidebar";
import {ErrorLine} from "./components/ui";
import {ProjectFiles} from "./pages/ProjectFiles";
import {useRoute, type Route} from "./router";

/** Shell: sidebar + the routed page. */

const pageFor = (route: Route) => {
  switch (route.page) {
    case "files":
      return <ProjectFiles />;
  }
};

export const App = () => {
  const route = useRoute();
  const project = usePolled<ProjectInfo>("/api/project", 0);
  return (
    <div className="app">
      <Sidebar route={route} project={project.data} />
      <main className="main">
        <ErrorLine error={project.error} />
        {pageFor(route)}
      </main>
    </div>
  );
};
