import {Plus} from "lucide-react";
import {navigate, newHref} from "../router";

/** The sidebar's +: goes to the page and has it open its own create dialog, so a refused leave opens nothing (docs/spec.md §7). */
// shortcut: pressed on its own page it leaves two equal history entries (Back needs two presses); fine while that is rare.
export const NewButton = ({href, label}: {href: string; label: string}) => (
  <button type="button" className="nav-new" aria-label={label} title={label} onClick={() => navigate(newHref(href))}><Plus size={14} aria-hidden="true" /></button>
);
