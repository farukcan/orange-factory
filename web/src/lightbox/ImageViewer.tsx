import {useRef, useState} from "react";
import {ModalFrame} from "../components/ModalFrame";
import {percent} from "../format";
import {useI18n} from "../i18n/context";
import {useZoom} from "./useZoom";
import "../styles/lightbox.css";

/**
 * An image large in a modal: zoom, pan, and ← → through the pictures it was shown with. The controls
 * sit outside the stage: its pointer capture would swallow their clicks.
 */

/** `name` is what the viewer prints; an empty `alt` falls back to it. */
export type Picture = {url: string; alt: string; name: string};

export const labelOf = (picture: Picture): string => (picture.alt === "" ? picture.name : picture.alt);

type Props = {pictures: Picture[]; start: number; onClose: () => void};

export const ImageViewer = ({pictures, start, onClose}: Props) => {
  const {t} = useI18n();
  // The group as it was on opening: live data may shorten the list behind the viewer.
  const [group] = useState(pictures);
  const [index, setIndex] = useState(start);
  const stage = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const step = (delta: number): void => {
    setIndex((index + delta + group.length) % group.length);
    zoom.fit();
  };
  const zoom = useZoom(stage, image, step);
  const {view} = zoom;
  const picture = group[index];
  return (
    <ModalFrame label={labelOf(picture)} locked={false} onClose={onClose}>
      <div className="lightbox">
        <div ref={stage} className={view === null ? "lb-stage" : "lb-stage lb-zoomed"} {...zoom.pointer}>
          {/* Keyed: a new picture must not be measured by the size of the one before it. */}
          <img key={index} ref={image} src={picture.url} alt={labelOf(picture)} draggable={false}
            onLoad={({currentTarget: loaded}) => {
              // An SVG with only a viewBox is laid out at another size than the natural one zoom measures by.
              loaded.width = loaded.naturalWidth;
              loaded.height = loaded.naturalHeight;
            }}
            style={view === null ? undefined : {transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`}} />
        </div>
        <div className="dialog-actions">
          <span className="mono-id lb-name" title={picture.name}>{picture.name}</span>
          {group.length > 1 && (
            <span className="mode-toggle">
              <span className="lb-readout" role="status">{index + 1} / {group.length}</span>
              <button type="button" className="btn" onClick={() => step(-1)} aria-label={t.previousImage} title={t.previousImage}>←</button>
              <button type="button" className="btn" onClick={() => step(1)} aria-label={t.nextImage} title={t.nextImage}>→</button>
            </span>
          )}
          <span className="mode-toggle">
            <span className="lb-readout">{view !== null && percent(view.scale * 100, 0, t.locale)}</span>
            <button type="button" className="btn" onClick={zoom.zoomOut} aria-label={t.zoomOut} title={t.zoomOut}>−</button>
            <button type="button" className="btn" onClick={zoom.zoomIn} aria-label={t.zoomIn} title={t.zoomIn}>+</button>
            <button type="button" className="btn" onClick={zoom.fit} aria-pressed={view === null}>{t.zoomFit}</button>
            <button type="button" className="btn" onClick={zoom.actualSize} aria-label={t.zoomActual} title={t.zoomActual}>1:1</button>
          </span>
          <a className="btn" href={picture.url} target="_blank" rel="noreferrer">{t.openInNewTab}</a>
          <button type="button" className="btn" onClick={onClose}>{t.close}</button>
        </div>
      </div>
    </ModalFrame>
  );
};
