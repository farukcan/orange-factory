import {useState} from "react";
import {createPortal} from "react-dom";
import {shortId} from "../../format";
import {useI18n} from "../../i18n/context";
import {ContextModal} from "./ContextModal";

/**
 * The status line's way into the context analysis of the timeline shown: the session's main
 * conversation, or the subagent picked (`agentId`). The modal is portalled to <body>: in place it
 * would sit inside the status line's <p> (invalid nesting) and inherit the status line's type size.
 */

type Props = {sessionId: string; agentId: string | null; agentType: string | null};

const target = ({sessionId, agentId, agentType}: Props): {url: string; title: string} => (agentId === null
  ? {url: `/api/sessions/${sessionId}/context`, title: shortId(sessionId)}
  : {url: `/api/sessions/${sessionId}/subagents/${agentId}/context`, title: `${agentType ?? "subagent"} · ${shortId(agentId)}`});

export const ContextButton = (props: Props) => {
  const {t} = useI18n();
  const [open, setOpen] = useState(false);
  const {url, title} = target(props);
  return (
    <>
      <button type="button" className="btn sl-ctx" onClick={() => setOpen(true)}>{t.ctxOpen}</button>
      {open && createPortal(<ContextModal url={url} title={title} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
};
