import type {Card} from "../../../../shared/cards";
import {useI18n} from "../../i18n/context";
import {CardLink, Updated} from "../cells";

/** Cards under their group folders, root first; a group's depth is its indent. */

export const TreeList = ({cards}: {cards: Card[]}) => {
  const {t} = useI18n();
  const groups = [...new Set(cards.map((card) => card.group))].sort();
  return (
    <div className="card-view tree-list">
      {groups.map((group) => {
        const depth = group === "" ? 0 : group.split("/").length;
        return (
          <section key={group} style={{paddingLeft: `${depth * 18}px`}}>
            <p className="tree-group">{group === "" ? t.groupRoot : `${group.split("/").pop()}/`}</p>
            {cards.filter((card) => card.group === group).sort((a, b) => a.id.localeCompare(b.id, t.locale, {numeric: true})).map((card) => (
              <div key={card.path} className="spread tree-card"><CardLink card={card} /><Updated card={card} /></div>
            ))}
          </section>
        );
      })}
    </div>
  );
};
