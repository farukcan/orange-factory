import {useContext} from "react";
import {useI18n} from "../../i18n/context";
import {SubagentLinksContext} from "../subagent-links";
import {toolHead} from "./describe";
import type {Call} from "./items";
import {ImageStrip, numbered, Output} from "./parts";
import {toolBody} from "./ToolBody";

/**
 * One tool call: a head line (state, tool, what it acted on) that opens onto its arguments and
 * output. Pictures it returned (screenshots, image reads) stay visible under the head. A failed
 * call opens by itself, so its error is read without a click. An Agent call offers to open the
 * subagent it started.
 */

const AGENT_TOOLS = new Set(["Agent", "Task"]);

export const ToolCard = ({call}: {call: Call}) => {
  const {t} = useI18n();
  const {tool, result} = call;
  const head = toolHead(tool.tool, tool.input, t.tool);
  const state = result === null ? "running" : result.isError ? "error" : "done";
  const body = toolBody(head.name, tool.input);
  const output = result !== null && result.text.trim() !== "" ? result.text : null;
  const opens = body !== null || output !== null;
  const links = useContext(SubagentLinksContext);
  const agentId = links !== null && AGENT_TOOLS.has(tool.tool) ? links.agentFor(tool.id) : null;
  return (
    <div className={`tl-tool tl-${state}`}>
      <details open={state === "error"}>
        {/* Nothing to open: the click must not unfold an empty card. */}
        <summary className={opens ? "" : "tl-static"} onClick={opens ? undefined : (event) => event.preventDefault()}>
          <span className="tl-dot" title={t.toolState[state]} />
          <span className="tl-tag" title={tool.tool}>
            {head.server !== null && <span className="tl-server">{head.server}·</span>}{head.name}
          </span>
          <span className="tl-title">{head.title}</span>
          {head.meta !== "" && <span className="tl-meta">{head.meta}</span>}
          {agentId !== null && links !== null && (
            // Inside the summary: the click must open the subagent, not fold the card.
            <button type="button" className="tl-open" onClick={(event) => { event.preventDefault(); links.open(agentId); }}>
              {t.openSubagent}
            </button>
          )}
          {state !== "done" && <span className={`tl-state tl-state-${state}`}>{t.toolState[state]}</span>}
        </summary>
        {opens && (
          <div className="tl-tool-body">
            {body}
            {output !== null && <Output text={output} error={state === "error"} />}
          </div>
        )}
      </details>
      {result !== null && result.images.length > 0 && <ImageStrip shots={numbered(result.images, head.title)} />}
    </div>
  );
};
