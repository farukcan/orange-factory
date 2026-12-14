import {useState} from "react";
import type {QueuedMessage} from "../../../shared/sessions";
import {messageOf, postJson} from "../api";
import {ErrorLine} from "../components/ui";
import {time} from "../format";
import {useI18n} from "../i18n/context";

/**
 * Messages waiting for a terminal session's hook. Each can be taken back until the session picks
 * it up; one that arrives as it is taken back gets a conflict, shown here.
 */

export const QueueList = ({sessionId, queue}: {sessionId: string; queue: QueuedMessage[]}) => {
  const {t} = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  if (queue.length === 0) {
    return error === null ? null : <ErrorLine error={error} />;
  }
  const cancel = (id: string): void => {
    setError(null);
    setCancelling(id);
    postJson<{cancelled: boolean}>(`/api/sessions/${sessionId}/queue/${id}/cancel`, {})
      .catch((failure: unknown) => setError(messageOf(failure)))
      .finally(() => setCancelling(null));
  };
  return (
    <div className="queue">
      {queue.map((message) => (
        <div key={message.id} className="queue-item">
          <span className="chip">{t.queued(time(message.queuedAt, t.locale))}</span>
          <p className="queue-text">{message.text}</p>
          <button type="button" className="btn" disabled={cancelling === message.id} onClick={() => cancel(message.id)}>{t.takeBack}</button>
        </div>
      ))}
      <ErrorLine error={error} />
    </div>
  );
};
