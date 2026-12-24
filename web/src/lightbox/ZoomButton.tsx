import {useState, type ReactNode} from "react";
import {createPortal} from "react-dom";
import {useI18n} from "../i18n/context";
import {ImageViewer, labelOf, type Picture} from "./ImageViewer";

/** A thumbnail (`children`) that opens `pictures[index]` in the viewer; ← → there go through `pictures`. */

type Props = {pictures: Picture[]; index: number; children: ReactNode};

export const ZoomButton = ({pictures, index, children}: Props) => {
  const {t} = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="zoom" aria-label={t.zoomImage(labelOf(pictures[index]))} onClick={(event) => {
        event.currentTarget.focus(); // Safari does not focus a clicked button, and closing returns to the focused one
        setOpen(true);
      }}>
        {children}
      </button>
      {/* Portalled: a markdown image sits in a <p>, where a <dialog> may not. */}
      {open && createPortal(<ImageViewer pictures={pictures} start={index} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
};
