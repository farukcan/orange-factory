import {useEffect, useId, useState} from "react";
import type {MermaidConfig} from "mermaid";
import {useI18n} from "../../i18n/context";
import {CodeBlock} from "./CodeBlock";

/**
 * A ```mermaid block drawn as a diagram. mermaid (~2 MB) is imported on the first diagram only, in
 * `strict` security mode (labels sanitised, no click handlers), themed to the panel's palette.
 * A diagram that does not parse shows its error and source instead.
 */

const CONFIG: MermaidConfig = {
  startOnLoad: false,
  securityLevel: "strict",
  suppressErrorRendering: true,
  theme: "base",
  fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
  themeVariables: {
    fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
    fontSize: "13px",
    background: "#f6f8f7",
    primaryColor: "#f6f8f7",
    primaryTextColor: "#0f0e12",
    primaryBorderColor: "#0f0e12",
    secondaryColor: "#e5e5e5",
    tertiaryColor: "#ffffff",
    lineColor: "#0f0e12",
    clusterBkg: "#e5e5e5",
    clusterBorder: "#0f0e12",
    edgeLabelBackground: "#f6f8f7",
    noteBkgColor: "#fab413",
    noteTextColor: "#0f0e12",
  },
};

// The import is cached by the module system; initialize() is idempotent.
const loadMermaid = async () => {
  const {default: mermaid} = await import("mermaid");
  mermaid.initialize(CONFIG);
  return mermaid;
};

type Drawn = {svg: string} | {error: string};

export const MermaidBlock = ({code}: {code: string}) => {
  const {t} = useI18n();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadMermaid().then((mermaid) => mermaid.render(id, code)).then(({svg}) => {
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
  }, [id, code]);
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
