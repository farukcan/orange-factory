import {useEffect, useState} from "react";
import {createPortal} from "react-dom";
import {ModalFrame} from "../components/ModalFrame";
import {useI18n} from "../i18n/context";
import {shortcutFor} from "./single-key";

/**
 * The single-key shortcuts and the list of all of them, with the switch that turns the single keys off
 * (WCAG 2.1.4), kept in this browser. Mounted once, by the sidebar. The button opens the list with the switch off too.
 */

const STORAGE_KEY = "orange-factory.single-keys";

export const Shortcuts = () => {
  const {t} = useI18n();
  const [enabled, setEnabled] = useState(() => localStorage.getItem(STORAGE_KEY) !== "off");
  const [listed, setListed] = useState(false);
  useEffect(() => {
    if (!enabled) {
      return;
    }
    const onKey = (event: KeyboardEvent): void => {
      const shortcut = shortcutFor(event, document.querySelector("dialog[open]") !== null);
      if (shortcut === "list") {
        event.preventDefault();
        setListed(true);
      } else if (shortcut === "search") {
        const box = document.querySelector<HTMLInputElement>('main input[type="search"]');
        if (box !== null) {
          event.preventDefault();
          box.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [enabled]);
  const toggle = (next: boolean): void => {
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    setEnabled(next);
  };
  const rows: [string, string][] = [
    ["/", t.shortcutSearch],
    ["?", t.shortcutList],
    ["⌘S / Ctrl+S", t.shortcutSave],
    ["⌘Enter / Ctrl+Enter", t.shortcutSend],
    ["Alt+← / Alt+→", t.shortcutMoveCard],
  ];
  return (
    <>
      <button type="button" className="btn" aria-haspopup="dialog" onClick={() => setListed(true)}>{t.shortcuts}</button>
      {/* In the body: the closed narrow-screen menu hides the sidebar, and a hidden modal would freeze the page. */}
      {listed && createPortal(
        <ModalFrame label={t.shortcuts} locked={false} onClose={() => setListed(false)}>
          <p className="dialog-head">{t.shortcuts}</p>
          <div className="dialog-body">
            <div className="table-scroll">
              <table className="table">
                <tbody>
                  {rows.map(([keys, what]) => (
                    <tr key={keys}><th scope="row"><kbd>{keys}</kbd></th><td>{what}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label><input type="checkbox" checked={enabled} onChange={(event) => toggle(event.target.checked)} /> {t.singleKeys}</label>
          </div>
          <div className="dialog-actions">
            <button type="button" className="btn" onClick={() => setListed(false)}>{t.close}</button>
          </div>
        </ModalFrame>,
        document.body,
      )}
    </>
  );
};
