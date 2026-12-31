import {useState} from "react";
import type {ViewKind} from "../../../shared/cards";
import {useCards} from "../cards/CardsContext";
import {NewCardDialog} from "../cards/NewCardDialog";
import {CardTable} from "../cards/views/CardTable";
import {Kanban} from "../cards/views/Kanban";
import {Timeline} from "../cards/views/Timeline";
import {TreeList} from "../cards/views/TreeList";
import {Empty, ErrorLine, Loading, PageHead} from "../components/ui";
import {StartMeetingButton} from "../decisions/StartMeeting";
import {useI18n} from "../i18n/context";
import type {Dict} from "../i18n/tr";
import {cardsHref, navigate, sessionHref, useCreateDialog} from "../router";
import {StartDialog} from "../session/StartDialog";

/** One card class: its cards in the views index.yaml enables, and new cards, by form or by an agent. A broken class lists its cards plainly. */

const viewLabel = (view: ViewKind, t: Dict): string =>
  ({table: t.viewTable, kanban: t.viewKanban, tree: t.viewTree, timeline: t.viewTimeline})[view];

export const CardClassPage = ({classPath, view, creating}: {classPath: string; view: ViewKind | null; creating: boolean}) => {
  const {t} = useI18n();
  const {index} = useCards();
  const cls = index?.classes.find((candidate) => candidate.path === classPath);
  const isMeeting = cls?.settings?.role === "meeting"; // `new` starts a meeting there: a card made by hand has no moderator
  const newCard = useCreateDialog(creating && !isMeeting);
  const [writing, setWriting] = useState(false);
  if (index === null) {
    return <Loading />;
  }
  if (cls === undefined) {
    return <Empty text={t.classMissing(classPath)} />;
  }
  const cards = index.cards.filter((card) => card.classPath === cls.path);
  const {settings, schema} = cls;
  if (settings === null || schema === null) {
    return (
      <>
        <PageHead label={null} title={<span className="as-written">{cls.path}</span>} actions={null} />
        <ErrorLine error={t.classBroken(cls.error ?? "")} />
        <TreeList cards={cards} />
      </>
    );
  }
  const shown = view !== null && settings.views.includes(view) ? view : settings.defaultView;
  const toggle = settings.views.length < 2 ? null : (
    <span className="mode-toggle" role="group" aria-label={t.viewLabel}>
      {settings.views.map((kind) => (
        <a key={kind} className={kind === shown ? "btn btn-ink" : "btn"} aria-current={kind === shown} href={cardsHref(cls.path, kind)}>{viewLabel(kind, t)}</a>
      ))}
    </span>
  );
  return (
    <>
      <PageHead label={<span className="as-written">{settings.prefix} / {cls.path}</span>} title={<span className="as-written">{settings.title}</span>}
        actions={<>{toggle}{isMeeting && <StartMeetingButton classPath={cls.path} creating={creating} />}
          {settings.role === null && <button type="button" className="btn" onClick={() => setWriting(true)}>{t.writeCard}</button>}
          <button type="button" className={isMeeting ? "btn" : "btn btn-primary"} onClick={newCard.show}>{t.newCard}</button></>} />
      {cards.length === 0 ? <Empty text={t.noCards} />
        : shown === "table" ? <CardTable cards={cards} schema={schema} />
          : shown === "kanban" ? <Kanban key={cls.path} cls={cls} cards={cards} schema={schema} field={settings.kanban?.field ?? ""} />
            : shown === "tree" ? <TreeList cards={cards} />
              : <Timeline cards={cards} start={settings.timeline?.start ?? ""} end={settings.timeline?.end ?? null} />}
      {newCard.open && <NewCardDialog cls={cls} settings={settings} schema={schema} onClose={newCard.close} />}
      {writing && (
        <StartDialog title={`${t.writeCard} · ${settings.title}`} titleAsWritten resumeId={null} account={{kind: "pick", exclude: null}} initialPrompt={t.writeCardPrompt(cls.path)} initialFiles={[]}
          onStarted={(id) => navigate(sessionHref(id))} onClose={() => setWriting(false)} />
      )}
    </>
  );
};
