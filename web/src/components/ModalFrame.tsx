import {useLayoutEffect, useRef, type MouseEvent, type ReactNode} from "react";

/**
 * A native modal <dialog>: while open the browser makes the rest of the page inert, so Tab stays
 * inside and no key reaches an editor behind it. Esc and a backdrop click ask the parent to close
 * it; while `locked` (an action is running) both are ignored, so the action's error still has a
 * dialog to appear in. Shown in a layout effect, so it never paints once as a closed, in-flow box.
 */

type Props = {label: string; locked: boolean; onClose: () => void; children: ReactNode};

// A backdrop press targets the dialog itself, and so does one on its scrollbar: only a point
// outside the dialog's box is the backdrop.
const onBackdrop = (event: MouseEvent<HTMLDialogElement>): boolean => {
  const box = event.currentTarget.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  return event.target === event.currentTarget && outside;
};

export const ModalFrame = ({label, locked, onClose, children}: Props) => {
  const frame = useRef<HTMLDialogElement>(null);
  const unmounting = useRef(false);
  const pressedBackdrop = useRef(false);
  // Runs once: a title that changes while open (polled data) must not close and reopen it.
  useLayoutEffect(() => {
    const dialog = frame.current;
    if (dialog === null) {
      throw new Error("ModalFrame: the <dialog> element is not mounted");
    }
    unmounting.current = false;
    dialog.showModal();
    return () => {
      unmounting.current = true;
      dialog.close();
    };
  }, []);
  const request = (): void => {
    if (!locked) {
      onClose();
    }
  };
  return (
    <dialog ref={frame} className="dialog" aria-label={label}
      onCancel={(event) => {
        // Esc: React decides; the browser must not hide a dialog React still renders.
        // A dialog opened inside this one (an enlarged image) bubbles its Esc here: not ours.
        if (event.target === event.currentTarget) {
          event.preventDefault();
          request();
        }
      }}
      onClose={(event) => {
        // A repeated Esc may be uncancelable (Chrome's close watcher), so the browser closed it
        // itself: show it again and pass the request on. Our own close (unmount), or a queued one
        // from StrictMode's re-run after the dialog is open again, is not that.
        if (!unmounting.current && !event.currentTarget.open) {
          event.currentTarget.showModal();
          request();
        }
      }}
      // Both press and release on the backdrop: a text selection dragged out of a field closes nothing.
      onPointerDown={(event) => {
        pressedBackdrop.current = onBackdrop(event);
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && onBackdrop(event)) {
          request();
        }
      }}>
      {children}
    </dialog>
  );
};
