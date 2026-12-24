import {useState} from "react";
import type {StartedMeeting, StartMeetingRequest} from "../../../shared/decisions";
import type {AgentOption} from "../../../shared/sessions";
import {postJson, usePolled} from "../api";
import {useCards} from "../cards/CardsContext";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import {cardHref, navigate, useCreateDialog} from "../router";
import {useSessionFields} from "../session/SessionFields";

/**
 * "Start a meeting" (meetings class page and overview): title, agenda, participant agents, rounds and
 * the moderator's session settings. The server writes the card and starts the moderator; the page
 * then opens the card, where the meeting runs live. Nothing is shown while no class has role meeting.
 */

const DEFAULT_ROUNDS = 3;

const StartMeetingDialog = ({classPath, onClose}: {classPath: string; onClose: () => void}) => {
  const {t} = useI18n();
  const [title, setTitle] = useState("");
  const [agenda, setAgenda] = useState("");
  const [participants, setParticipants] = useState<string[]>([]);
  const [maxRounds, setMaxRounds] = useState(DEFAULT_ROUNDS);
  const agents = usePolled<AgentOption[]>("/api/agents", 0);
  const fields = useSessionFields({kind: "pick", exclude: null}, null);
  const toggle = (name: string): void =>
    setParticipants((list) => (list.includes(name) ? list.filter((item) => item !== name) : [...list, name]));
  const start = async (): Promise<void> => {
    const body: StartMeetingRequest = {classPath, title: title.trim(), agenda: agenda.trim(), participants, maxRounds, session: fields.settings()};
    navigate(cardHref((await postJson<StartedMeeting>("/api/meetings", body)).id));
  };
  return (
    <Dialog title={t.startMeeting} confirmLabel={t.start} destructive={false} onConfirm={start} onClose={onClose}>
      <label className="label" htmlFor="meeting-title">{t.meetingTitle}</label>
      <input id="meeting-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} />
      <label className="label" htmlFor="meeting-agenda">{t.meetingAgenda}</label>
      <textarea id="meeting-agenda" rows={5} value={agenda} onChange={(event) => setAgenda(event.target.value)} />
      <fieldset className="meeting-agents">
        <legend className="label">{t.meetingParticipants}</legend>
        {agents.data?.length === 0 && <p className="muted">{t.noAgentsForMeeting}</p>}
        {(agents.data ?? []).map(({name}) => (
          <label key={name} className="row"><input type="checkbox" checked={participants.includes(name)} onChange={() => toggle(name)} /> {name}</label>
        ))}
      </fieldset>
      {agents.error !== null && <p className="error-line">{agents.error}</p>}
      <label className="label" htmlFor="meeting-rounds">{t.meetingMaxRounds}</label>
      <input id="meeting-rounds" type="number" min={1} max={10} value={maxRounds} onChange={(event) => setMaxRounds(Number(event.target.value))} />
      {fields.view}
    </Dialog>
  );
};

/** `classPath`: the meeting class to start in; null takes the first one (overview). `creating`: the route asks for the dialog. */
export const StartMeetingButton = ({classPath, creating}: {classPath: string | null; creating: boolean}) => {
  const {t} = useI18n();
  const {index} = useCards();
  const dialog = useCreateDialog(creating);
  const target = classPath ?? index?.classes.find((candidate) => candidate.settings?.role === "meeting")?.path;
  if (target === undefined) {
    return null;
  }
  return (
    <>
      <button type="button" className="btn btn-primary" onClick={dialog.show}>{t.startMeeting}</button>
      {dialog.open && <StartMeetingDialog classPath={target} onClose={dialog.close} />}
    </>
  );
};
