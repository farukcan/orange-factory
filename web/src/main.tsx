import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {App} from "./App";
import {I18nProvider} from "./i18n/context";
import "@fontsource/ibm-plex-mono/300.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles/theme.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/files.css";
import "./styles/cards.css";
import "./styles/work.css";
import "./styles/git.css";
import "./styles/review.css";
import "./styles/usage.css";
import "./styles/decisions.css";
import "./styles/catalog.css";
import "./styles/commands.css";

const root = document.getElementById("root");
if (root === null) {
  throw new Error("index.html has no #root element");
}
createRoot(root).render(<StrictMode><I18nProvider><App /></I18nProvider></StrictMode>);
