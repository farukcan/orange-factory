import {useEffect, useId, useState} from "react";
import type {MermaidConfig} from "mermaid";
import {useI18n} from "../../i18n/context";
import {cssColor, useTheme, type Theme} from "../../theme";
import {CodeBlock} from "./CodeBlock";
import {darkVariables} from "./mermaid-dark";

/**
 * A ```mermaid block drawn as a diagram. mermaid (~2 MB) is imported on the first diagram only, in
 * `strict` security mode (labels sanitised, no click handlers), themed to the panel's palette (redrawn when the theme changes).
 * A diagram that does not parse shows its error and source instead.
 */

const FONT = "'IBM Plex Mono', ui-monospace, monospace";

// The panel's colour tokens of the theme on screen: mermaid wants literal values, not var().
const config = (theme: Theme): MermaidConfig => ({
  startOnLoad: false,
  securityLevel: "strict",
  suppressErrorRendering: true,
  theme: "base",
  fontFamily: FONT,
  themeVariables: {
    darkMode: theme === "dark",
    fontFamily: FONT,
    fontSize: "13px",
    background: cssColor("--cell"),
    primaryColor: cssColor("--cell"),
    primaryTextColor: cssColor("--ink"),
    primaryBorderColor: cssColor("--ink"),
    secondaryColor: cssColor("--alu"),
    tertiaryColor: cssColor("--sheet"),
    lineColor: cssColor("--ink"),
    clusterBkg: cssColor("--alu"),
    clusterBorder: cssColor("--ink"),
    edgeLabelBackground: cssColor("--cell"),
    noteBkgColor: cssColor("--yellow"),
    noteTextColor: cssColor("--on-bright"),
    ...(theme === "dark" ? darkVariables() : {}),
  },
});

// The import is cached by the module system; initialize() is idempotent.
const loadMermaid = async (theme: Theme) => {
  const {default: mermaid} = await import("mermaid");
  mermaid.initialize(config(theme));
  return mermaid;
};

type Drawn = {svg: string} | {error: string};

export const MermaidBlock = ({code}: {code: string}) => {
  const {t} = useI18n();
  const theme = useTheme();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadMermaid(theme).then((mermaid) => mermaid.render(id, code)).then(({svg}) => {
      if (!cancelled) {
        setDrawn({svg});
      }
    }, (failure: unknown) => {
      if (!cancelled) {
        setDrawn({error: failure instanceof Error ? failure.message : String(failure)});
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id, code, theme]);
  if (drawn !== null && "error" in drawn) {
    return (
      <div className="md-mermaid-failed">
        <p className="error-line">{t.mermaidFailed(drawn.error)}</p>
        <CodeBlock code={code} lang="mermaid" />
      </div>
    );
  }
  return (
    <figure className="md-mermaid">
      {/* mermaid's strict mode sanitises the SVG it returns. */}
      {drawn === null ? <p className="muted">{t.mermaidDrawing}</p> : <div className="md-mermaid-svg" dangerouslySetInnerHTML={{__html: drawn.svg}} />}
      <details>
        <summary>{t.mermaidSource}</summary>
        <CodeBlock code={code} lang="mermaid" />
      </details>
    </figure>
  );
};
