import type {ContextReport} from "../../../../shared/context";
import {usePolled} from "../../api";
import {ModalFrame} from "../../components/ModalFrame";
import {Chip, ErrorLine, Loading, SectionTitle} from "../../components/ui";
import {time} from "../../format";
import {useI18n} from "../../i18n/context";
import {modelLabel} from "../status-format";
import {LoadSection} from "./LoadSection";
import {MessageSection} from "./MessageSection";
import {ReplySection} from "./ReplySection";
import {WindowSection} from "./WindowSection";
import "../../styles/context.css";

/**
 * A context window (a session's or a subagent's, read from `url`) as `/context` reports it,
 * measured when the modal opens and again on refresh: the window, the conversation, what every
 * request carries, and the last reply.
 */

const SOURCE_CHIP: Record<ContextReport["source"], string | null> = {live: null, transcript: "transcript", subagent: "subagent transcript"};

const ContextBody = ({report}: {report: ContextReport}) => {
  const {t} = useI18n();
  const chip = SOURCE_CHIP[report.source];
  return (
    <>
      <div className="ctx-meta">
        {chip === null ? <Chip tone="live">{t.ctxLive}</Chip> : <Chip tone="neutral">{chip}</Chip>}
        <span>✦ {modelLabel(report.usage.model)}</span>
        <span className="muted">{t.ctxMeasured(time(report.checkedAt, t.locale))}</span>
      </div>
      <p className="muted">{t.ctxSourceNote[report.source]}</p>
      <SectionTitle letter="A" title={t.ctxSections.window} />
      <WindowSection usage={report.usage} />
      <SectionTitle letter="B" title={t.ctxSections.conversation} />
      <MessageSection breakdown={report.usage.messageBreakdown} />
      <SectionTitle letter="C" title={t.ctxSections.load} />
      <LoadSection usage={report.usage} />
      <SectionTitle letter="D" title={t.ctxSections.reply} />
      <ReplySection usage={report.usage} />
    </>
  );
};

export const ContextModal = ({url, title, onClose}: {url: string; title: string; onClose: () => void}) => {
  const {t} = useI18n();
  const report = usePolled<ContextReport>(url, 0);
  return (
    <ModalFrame label={t.ctxTitle} locked={false} onClose={onClose}>
      <p className="dialog-head">{t.ctxTitle} · <span className="as-written">{title}</span></p>
      <div className="dialog-body ctx-modal">
        <ErrorLine error={report.error} />
        {report.data === null ? report.error === null && <Loading /> : <ContextBody report={report.data} />}
      </div>
      <div className="dialog-actions">
        <button type="button" className="btn" onClick={report.reload}>{t.refresh}</button>
        <button type="button" className="btn btn-ink" onClick={onClose}>{t.close}</button>
      </div>
    </ModalFrame>
  );
};
