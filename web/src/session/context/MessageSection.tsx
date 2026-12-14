import type {MessageBreakdown} from "../../../../shared/context";
import {useI18n} from "../../i18n/context";
import type {Dict} from "../../i18n/tr";
import {COLOR} from "./context-categories";
import {singleRow, TokenList, type TokenRow} from "./TokenList";

/**
 * What the conversation itself holds, from the CLI's local estimate: by message type, by
 * attachment type, and by tool, each tool split into its calls and the results they returned.
 */

// A tool's call is what the model wrote, its result what came back: the result is the conversation's colour.
const CALL_COLOR = COLOR.system;
const RESULT_COLOR = COLOR.messages;

const typeRows = (breakdown: MessageBreakdown, names: Dict["ctxTypes"]): TokenRow[] => [
  singleRow("toolResults", names.toolResults, null, breakdown.toolResultTokens, COLOR.messages),
  singleRow("toolCalls", names.toolCalls, null, breakdown.toolCallTokens, COLOR.messages),
  singleRow("attachments", names.attachments, null, breakdown.attachmentTokens, COLOR.messages),
  singleRow("assistant", names.assistant, null, breakdown.assistantMessageTokens, COLOR.messages),
  singleRow("user", names.user, null, breakdown.userMessageTokens, COLOR.messages),
  singleRow("redirected", names.redirected, null, breakdown.redirectedContextTokens, COLOR.messages),
  singleRow("unattributed", names.unattributed, null, breakdown.unattributedTokens, COLOR.messages),
];

const toolRows = (breakdown: MessageBreakdown, t: Dict): TokenRow[] => breakdown.toolCallsByType.map((tool) => ({
  key: tool.name, label: tool.name, note: null,
  parts: [{label: t.ctxCall, tokens: tool.callTokens, color: CALL_COLOR}, {label: t.ctxResult, tokens: tool.resultTokens, color: RESULT_COLOR}],
}));

export const MessageSection = ({breakdown}: {breakdown: MessageBreakdown | undefined}) => {
  const {t} = useI18n();
  if (breakdown === undefined) {
    return <p className="muted">{t.ctxNoBreakdown}</p>;
  }
  return (
    <>
      <p className="muted">{t.ctxEstimate}</p>
      <div className="ctx-cols">
        <div className="ctx-block">
          <p className="label">{t.ctxByType}</p>
          <TokenList rows={typeRows(breakdown, t.ctxTypes)} limit={8} />
        </div>
        <div className="ctx-block">
          <p className="label">{t.ctxByAttachment}</p>
          <TokenList rows={breakdown.attachmentsByType.map((item) => singleRow(item.name, item.name, null, item.tokens, COLOR.messages))} limit={8} />
        </div>
      </div>
      <div className="ctx-block">
        <p className="label ctx-legend">
          {t.ctxByTool}
          <span><span className="swatch" style={{background: CALL_COLOR}} />{t.ctxCall}</span>
          <span><span className="swatch" style={{background: RESULT_COLOR}} />{t.ctxResult}</span>
        </p>
        <TokenList rows={toolRows(breakdown, t)} limit={10} />
      </div>
    </>
  );
};
