import {useEffect, useId, useState} from "react";
import {useI18n} from "../../i18n/context";
import {useTheme} from "../../theme";
import {CodeBlock} from "./CodeBlock";
import {drawMermaid, type Drawn} from "./mermaid-draw";

/**
 * A ```mermaid block drawn as a diagram, redrawn when the theme changes. A diagram that does not parse
 * shows its error and source instead.
 */

export const MermaidBlock = ({code}: {code: string}) => {
  const {t} = useI18n();
  const theme = useTheme();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  useEffect(() => {
    let cancelled = false;
    void drawMermaid(id, code, theme).then((next) => {
      if (!cancelled) {
        setDrawn(next);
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
