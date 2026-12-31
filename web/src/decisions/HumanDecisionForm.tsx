import {Fragment, useState, type ReactNode} from "react";
import type {Card} from "../../../shared/cards";
import type {DecisionNotice} from "../../../shared/decisions";
import {messageOf, postJson} from "../api";
import {Chip, ErrorLine} from "../components/ui";
import {MediaGallery} from "../files/preview/MediaView";
import {useI18n} from "../i18n/context";
import {cardHref} from "../router";
import {fieldText, optionsOf} from "./cards";
import {useNotices} from "./NoticesContext";

/**
 * A pending human decision answered in place: one of the agent's options (its recommendation
 * marked, nothing chosen for the human) or the human's own answer, with an optional note. Each option shows
 * its media. `primary`: it is the only form on its page; `children` go under the title (the card's context where the card itself is not on screen).
 */

const OWN = -1;

export const HumanDecisionForm = ({card, primary, children}: {card: Card; primary: boolean; children: ReactNode}) => {
  const {t} = useI18n();
  const {add} = useNotices();
  const options = optionsOf(card);
  const recommended = typeof card.data.recommended === "number" ? card.data.recommended - 1 : null;
  const [choice, setChoice] = useState<number | null>(null);
  const [own, setOwn] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const decision = choice === OWN ? own.trim() : choice === null ? "" : options[choice]?.title ?? "";
  const priority = fieldText(card.data.priority);
  const decide = (): void => {
    setBusy(true);
    postJson<DecisionNotice>("/api/decisions/decide", {id: card.id, decision, note: note.trim()}).then(
      (notice) => add({cardId: card.id, notice}),
      (failure: unknown) => { setError(messageOf(failure)); setBusy(false); });
  };
  return (
    <section className="decision-card" aria-label={card.id}>
      <p className="spread">
        <a className="mono-id" href={cardHref(card.id)}>{card.id}</a>
        {priority !== "" && <Chip tone={priority === "high" ? "waiting" : "neutral"}>{t.priority[priority] ?? priority}</Chip>}
      </p>
      <h3>{card.title ?? card.slug}</h3>
      {children}
      {options.length === 0 && <p className="muted">{t.noOptions}</p>}
      {options.map((option, index) => (
        <Fragment key={option.title}>
          <label className={`decision-option${choice === index ? " chosen" : ""}`}>
            <input type="radio" name={card.id} checked={choice === index} onChange={() => setChoice(index)} />
            <span>
              <strong>{option.title}</strong> {index === recommended && <span className="tl-tag">{t.recommended}</span>}
              <span className="decision-points">
                {option.pros.map((point) => <span key={`+${point}`}><span className="label">{t.pros}</span> {point}</span>)}
                {option.cons.map((point) => <span key={`-${point}`}><span className="label">{t.cons}</span> {point}</span>)}
              </span>
            </span>
          </label>
          {/* After the label, not in it: a zoomable image is a button, which a label may not hold. */}
          {option.media.length > 0 && <div className="decision-media"><MediaGallery sources={option.media} /></div>}
        </Fragment>
      ))}
      <label className={`decision-option${choice === OWN ? " chosen" : ""}`}>
        <input type="radio" name={card.id} checked={choice === OWN} onChange={() => setChoice(OWN)} />
        <span><strong>{t.ownAnswer}</strong></span>
      </label>
      {choice === OWN && <textarea className="textarea" placeholder={t.ownAnswerPlaceholder} value={own} onChange={(event) => setOwn(event.target.value)} />}
      <input type="text" aria-label={t.decisionNote} placeholder={t.decisionNote} value={note} onChange={(event) => setNote(event.target.value)} />
      <div className="row">
        <button type="button" className={primary ? "btn btn-primary" : "btn"} disabled={busy || decision === ""} onClick={decide}>{t.decide}</button>
      </div>
      <ErrorLine error={error} />
    </section>
  );
};
