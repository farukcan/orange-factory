import {DynamicIcon, iconNames, type IconName} from "lucide-react/dynamic";
import type {CardClass} from "../../../shared/cards";
import {useI18n} from "../i18n/context";

/** A class's `icon`: an emoji as is, a Lucide icon by name, else its prefix (marked when the name is unknown). */

const EMOJI = /^\p{Extended_Pictographic}/u;
const NAMES = new Set<string>(iconNames);

const isIconName = (name: string): name is IconName => NAMES.has(name);

export const ClassIcon = ({cls}: {cls: CardClass}) => {
  const {t} = useI18n();
  const icon = cls.settings?.icon ?? null;
  const prefix = cls.settings?.prefix ?? "?";
  if (icon !== null && EMOJI.test(icon)) {
    return <span className="class-icon" aria-hidden>{icon}</span>;
  }
  if (icon !== null && isIconName(icon)) {
    return <DynamicIcon name={icon} size={14} className="class-icon" aria-hidden />;
  }
  return icon === null ? <span className="class-prefix">{prefix}</span>
    : <span className="class-prefix bad" title={t.unknownIcon(icon)}>{prefix}</span>;
};
