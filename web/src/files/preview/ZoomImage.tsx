import {createContext, useContext, useState} from "react";
import {createPortal} from "react-dom";
import {ModalFrame} from "../../components/ModalFrame";
import {useI18n} from "../../i18n/context";

/**
 * An image that opens large in a modal on click (name, "open in a new tab"; Esc or the backdrop close it).
 * Inside a markdown link it stays a plain image, so the link keeps the click.
 */

export const InsideLink = createContext(false);

type Props = {url: string; alt: string; name: string};

export const ZoomImage = ({url, alt, name}: Props) => {
  const {t} = useI18n();
  const inLink = useContext(InsideLink);
  const [open, setOpen] = useState(false);
  if (inLink) {
    return <img className="media" src={url} alt={alt} />;
  }
  const label = alt === "" ? name : alt;
  return (
    <>
      <button type="button" className="zoom" aria-label={t.zoomImage(label)} onClick={() => setOpen(true)}>
        <img className="media" src={url} alt={alt} />
      </button>
      {/* Portalled: a markdown image sits in a <p>, where a <dialog> may not. */}
      {open && createPortal(
        <ModalFrame label={label} locked={false} onClose={() => setOpen(false)}>
          <div className="lightbox">
            <img src={url} alt={alt} />
            <div className="dialog-actions">
              <span className="mono-id lightbox-name">{name}</span>
              <a className="btn" href={url} target="_blank" rel="noreferrer">{t.openInNewTab}</a>
              <button type="button" className="btn" onClick={() => setOpen(false)}>{t.close}</button>
            </div>
          </div>
        </ModalFrame>, document.body)}
    </>
  );
};
