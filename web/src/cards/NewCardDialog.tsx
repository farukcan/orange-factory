import {useEffect, useRef, useState} from "react";
import {flushSync} from "react-dom";
import {slugify, type CardClass, type CardRef, type CardSchema, type ClassSettings} from "../../../shared/cards";
import {messageOf, postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {ModalFrame} from "../components/ModalFrame";
import {ErrorLine} from "../components/ui";
import {onSaveKey} from "../files/save-key";
import {useHeldEdits} from "../files/useHeldEdits";
import {useI18n} from "../i18n/context";
import {cardHref, navigate, useLeaveGuard} from "../router";
import {BodyEditor} from "./BodyEditor";
import {useCards} from "./CardsContext";
import {isReadOnly, takesNumbers} from "./field-value";
import {FieldInput} from "./FieldInput";
import {choicesFor, hasBadNumber, missingFields, newCardFields, sentFields, startValues} from "./new-card";

/**
 * A new card: its class's fields and the body, written in one request; the server picks the id and
 * file name, then the card opens. Once something was typed, closing asks first.
 * Over 100 lines: the form is one state, and splitting it would only pass that state around.
 */

type Props = {cls: CardClass; settings: ClassSettings; schema: CardSchema; onClose: () => void};

export const NewCardDialog = ({cls, settings, schema, onClose}: Props) => {
  const {t} = useI18n();
  const {index, refresh} = useCards();
  const fields = newCardFields(schema, settings.role);
  const [values, setValues] = useState(() => startValues(fields));
  const [body, setBody] = useState("");
  const {hold, settle} = useHeldEdits(body, setBody);
  const [touched, setTouched] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refusals, setRefusals] = useState(0); // Create pressed with a required field empty or a bad number
  const form = useRef<HTMLDivElement>(null);
  useLeaveGuard(touched ? t.newCardUnsaved : null);
  useEffect(() => {
    if (refusals > 0) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [refusals]);
  const missing = missingFields(fields, values);
  const title = String(values.title ?? "").trim();
  const close = (): void => (touched ? setAsking(true) : onClose());
  const create = async (): Promise<void> => {
    if (busy) {
      return; // ⌘S while the request runs
    }
    if (missing.length > 0 || hasBadNumber(fields, values)) {
      return setRefusals(refusals + 1);
    }
    setBusy(true);
    setError(null);
    try {
      const created = await postJson<CardRef>("/api/cards/new", {classPath: cls.path, title, fields: sentFields(fields, values), body: settle()});
      await refresh();
      flushSync(onClose); // takes the leave guard down before the page changes
      navigate(cardHref(created.id));
    } catch (failure) {
      setError(messageOf(failure));
      setBusy(false);
    }
  };
  const latest = useRef(create); // ⌘S in a field applies what was typed first, which draws the form anew
  useEffect(() => {
    latest.current = create;
  });
  const heading = t.newCardIn(settings.title);
  return (
    <>
      <ModalFrame label={heading} locked={busy} onClose={close}>
        <p className="dialog-head">{heading}</p>
        {/* onInput: a list or number box reports its value only when left, but it counts as typed at once. */}
        <div ref={form} className="dialog-body new-card" onInput={() => setTouched(true)}>
          <div className="field-grid" onKeyDown={(event) => onSaveKey(event, () => void latest.current())}>
            {fields.map(({name, property, required}) => {
              const notes = [...(required ? [t.fieldRequired] : []), ...(isReadOnly(property, values[name]) ? [t.editInRawLater] : [])];
              return (
                <FieldInput key={name} name={name} property={property} value={values[name]} choices={index === null ? null : choicesFor(name, cls, index)}
                  note={notes.length === 0 ? null : notes.join(" · ")} error={refusals > 0 && missing.includes(name) ? t.fieldEmpty : null}
                  errorRoom={(refusals > 0 && required) || takesNumbers(property) /* its error comes and goes before a refusal too */} readOnlyHint={t.editInRaw} onTyping={() => undefined /* onInput above */}
                  onChange={(value) => setValues((current) => ({...current, [name]: value}))} />
              );
            })}
          </div>
          <p className="mono-id">{cls.path}/{settings.prefix}-NNN{title === "" ? "" : `-${slugify(title)}`}.md</p>
          <BodyEditor path={`${cls.path}/${settings.prefix}-NNN.md`} docKey="new" text={body} eol={"\n"} place="new-card" merge={(_text, next) => next} onSave={() => void create()}
            held={{hold: (write) => { hold(write); if (write !== null) { setTouched(true); } }, settle}}
            onChange={(text) => { setBody(text); setTouched(true); }} />
        </div>
        <ErrorLine error={error} />
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={close} disabled={busy}>{t.cancel}</button>
          <button type="button" className="btn btn-primary" onClick={() => void create()} disabled={busy}>{busy ? t.working : t.create}</button>
        </div>
      </ModalFrame>
      {asking && (
        <Dialog title={t.unsavedTitle} confirmLabel={t.unsavedConfirm} destructive onConfirm={async () => onClose()} onClose={() => setAsking(false)}>
          <p>{t.newCardUnsaved}</p>
        </Dialog>
      )}
    </>
  );
};
