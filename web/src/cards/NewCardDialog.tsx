import {useState} from "react";
import {slugify, type CardClass, type CardRef} from "../../../shared/cards";
import {postJson} from "../api";
import {Dialog} from "../components/Dialog";
import {useI18n} from "../i18n/context";
import {cardHref} from "../router";
import {useCards} from "./CardsContext";

/** A new card from a title: the server picks the id and file name, then the card opens. */

export const NewCardDialog = ({cls, onClose}: {cls: CardClass; onClose: () => void}) => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [title, setTitle] = useState("");
  const create = async (): Promise<void> => {
    if (title.trim() === "") {
      throw new Error(t.titleRequired);
    }
    const created = await postJson<CardRef>("/api/cards/new", {classPath: cls.path, title, fields: {}, body: ""});
    await refresh();
    window.location.hash = cardHref(created.id);
  };
  return (
    <Dialog title={t.newCardIn(cls.settings?.title ?? cls.path)} confirmLabel={t.create} destructive={false} onConfirm={create} onClose={onClose}>
      <label className="field">
        <span className="label" lang="en">title</span>
        <input type="text" value={title} autoFocus onChange={(event) => setTitle(event.target.value)} />
      </label>
      <p className="mono-id">{cls.path}/{cls.settings?.prefix}-NNN{title.trim() === "" ? "" : `-${slugify(title)}`}.md</p>
    </Dialog>
  );
};
