import {useEffect, useState} from "react";
import type {Card} from "../../../shared/cards";
import {postJson} from "../api";
import {CardDetail, type DeletedCard} from "../cards/CardDetail";
import {useCards} from "../cards/CardsContext";
import {Dialog} from "../components/Dialog";
import {Empty, Loading} from "../components/ui";
import {RolePanel} from "../decisions/RolePanel";
import {useI18n} from "../i18n/context";

/**
 * One card by id. After a delete it offers the undo until the user leaves. While its edits are
 * pending it stays on the file they belong to, even if the file moved or went away on disk.
 */

const Deleted = ({deleted, onUndone}: {deleted: DeletedCard; onUndone: () => void}) => {
  const {t} = useI18n();
  const {refresh} = useCards();
  const [undoing, setUndoing] = useState(false);
  return (
    <>
      <div className="notice spread">
        <span>{t.cardDeleted(deleted.path, deleted.backupId)}</span>
        <button type="button" className="btn" onClick={() => setUndoing(true)}>{t.undo}</button>
      </div>
      {undoing && (
        <Dialog title={t.undo} confirmLabel={t.undoDelete} destructive={false} onClose={() => setUndoing(false)} onConfirm={async () => {
          await postJson("/api/files/undelete", {path: deleted.path, backupId: deleted.backupId});
          await refresh();
          onUndone();
        }}>
          <p>{t.undoDeleteBody(deleted.path)}</p>
        </Dialog>
      )}
    </>
  );
};

export const CardPage = ({id}: {id: string}) => {
  const {t} = useI18n();
  const {index} = useCards();
  const [deleted, setDeleted] = useState<DeletedCard | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pinned, setPinned] = useState<Card | null>(null);
  // Ids are unique only by convention (spec §3.3): with a clash the first file in path order opens.
  const found = index?.cards.find((candidate) => candidate.id === id) ?? null;
  useEffect(() => {
    if (!dirty) {
      setPinned(found);
    }
  }, [dirty, found]);
  if (deleted !== null) {
    return <Deleted deleted={deleted} onUndone={() => setDeleted(null)} />;
  }
  if (index === null) {
    return <Loading />;
  }
  const card = dirty ? pinned : found;
  const cls = index.classes.find((candidate) => candidate.path === card?.classPath);
  return card === null || cls === undefined ? <Empty text={t.cardMissing(id)} /> : (
    <>
      <RolePanel card={card} index={index} />
      <CardDetail key={card.path} card={card} cls={cls} index={index} movedAway={found?.path !== card.path}
        onDirtyChange={setDirty} onDeleted={setDeleted} />
    </>
  );
};
