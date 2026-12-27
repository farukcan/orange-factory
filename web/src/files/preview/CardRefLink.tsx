import {useEffect, useId, useRef, useState, type ReactNode, type RefObject} from "react";
import {createPortal} from "react-dom";
import {CardBody} from "../../cards/CardBody";
import {useCards} from "../../cards/CardsContext";
import {valueText} from "../../cards/cells";
import {useI18n} from "../../i18n/context";
import {peekPlace, type PeekPlace} from "./peek-place";

/**
 * A link to a card that shows the card after a short hover, or on keyboard focus (MD-044). Esc, leaving, scrolling
 * and following the link close it; touch never opens it. The pointer may move onto the preview to scroll it.
 */

const OPEN_MS = 400;
const CLOSE_MS = 200; // time to cross the gap between the link and the preview

type Props = {id: string | undefined; href: string; cardId: string; root: RefObject<HTMLDivElement | null>; children: ReactNode};
type PeekProps = {id: string; cardId: string; place: PeekPlace; onEnter: () => void; onLeave: () => void; onClose: () => void};

const CardPeek = ({id, cardId, place, onEnter, onLeave, onClose}: PeekProps) => {
  const {t} = useI18n();
  const {index} = useCards();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    // The top layer: over a dialog too, and cut by no scrolling parent.
    box.current?.togglePopover(true);
    const listeners = new AbortController();
    const options = {capture: true, signal: listeners.signal};
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        // Only the preview: not the dialog or menu around the link.
        event.preventDefault();
        event.stopPropagation();
        close.current();
      }
    }, options);
    window.addEventListener("scroll", ({target}) => {
      if (target !== box.current) {
        close.current();
      }
    }, options);
    return () => listeners.abort();
  }, []);
  const card = index?.cards.find((candidate) => candidate.id === cardId);
  const status = valueText(card?.data.status, t.yes, t.no);
  return (
    // tabIndex: browsers make a scrolling box without focusable content a Tab stop.
    <div ref={box} popover="manual" tabIndex={-1} className="card-peek" style={place} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <div id={id} className="card-peek-head">
        {card === undefined ? <span>{index === null ? t.loading : t.cardNotFound(cardId)}</span> : (
          <>
            <span className="row"><span className="mono-id">{card.id}</span>{status !== "" && <span className="badge">{status}</span>}</span>
            <strong>{card.title ?? card.slug}</strong>
          </>
        )}
      </div>
      {/* Inert: a glance, whose own links open no further previews and take no Tab stop. */}
      {card !== undefined && <div inert><CardBody card={card} /></div>}
    </div>
  );
};

export const CardRefLink = ({id, href, cardId, root, children}: Props) => {
  const peekId = useId();
  const link = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [place, setPlace] = useState<PeekPlace | null>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const keep = (): void => window.clearTimeout(timer.current);
  const after = (ms: number, action: () => void): void => {
    keep();
    timer.current = window.setTimeout(action, ms);
  };
  const open = (): void => {
    // The first line's box: a link that wraps has one per line.
    const line = link.current?.getClientRects()[0];
    if (line !== undefined) {
      setPlace(peekPlace(line, {width: window.innerWidth, height: window.innerHeight}));
    }
  };
  const close = (): void => {
    keep();
    setPlace(null);
  };
  const leave = (): void => after(CLOSE_MS, close);
  return (
    <>
      <a ref={link} id={id} className="md-link" href={href} aria-describedby={place === null ? undefined : peekId}
        onPointerEnter={({pointerType}) => { if (pointerType !== "touch") { after(OPEN_MS, open); } }} onPointerLeave={leave}
        onFocus={({currentTarget}) => { if (currentTarget.matches(":focus-visible")) { after(OPEN_MS, open); } }} onBlur={close}
        onClick={close}>{children}</a>
      {place !== null && root.current !== null && createPortal(
        <CardPeek id={peekId} cardId={cardId} place={place} onEnter={keep} onLeave={leave} onClose={close} />, root.current)}
    </>
  );
};
