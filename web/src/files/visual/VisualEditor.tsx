import {editorViewCtx} from "@milkdown/kit/core";
import type {Node} from "@milkdown/kit/prose/model";
import {useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type KeyboardEvent, type Ref} from "react";
import {useI18n, type Lang} from "../../i18n/context";
import {ErrorLine} from "../../components/ui";
import {bytes} from "../../format";
import {cardHref} from "../../router";
import {useNoStrayDrops} from "../../session/useAttachments";
import {MAX_ATTACHMENT_BYTES} from "../../../../shared/attachments";
import {hasTypedAddress, keepTypedAddresses, setTypedAddresses} from "./address-input";
import {visualBuilder} from "./builder";
import {cardLinksKey} from "./card-links";
import {CREPE_LOCALE, LABELS} from "./locale";
import {bodyParts, joinedBody} from "./markdown-syntax";
import {closeLeftLanguageList, handleFloatingKey, keepsListFocus} from "./toolbar-keys";
import "../../styles/preview.css"; // the note for media that cannot be shown
import "../../styles/preview-code.css"; // the mermaid diagrams
import "../../styles/visual-editor.css";

/**
 * A markdown body edited as it looks (Milkdown Crepe, docs/specs SPEC-005). Uncontrolled like CodeEditor:
 * it starts from `initial`, and a different document is a remount with a new `key`. Writing the markdown
 * takes up to 0.7 s on a long body, so a change only reports whether the document still differs from
 * `initial`, or from the text last taken through the ref (on save, on leaving the editor). Loaded lazily (LazyEditor).
 * Past 100 lines on purpose: the editor's setup, its clean document and `take` share one lifetime.
 */

export type VisualEditorHandle = {
  /** The body with the edits in it, from here on the clean one; `initial` itself, byte for byte, when there are none. */
  take: () => string;
};

export type VisualEditorProps = {
  path: string;
  initial: string;
  eol: string; // the file's line ending, for a body that has none
  onDirty: (dirty: boolean) => void;
  ref: Ref<VisualEditorHandle>;
};

/** Crepe's texts and the card links' hint, in `lang`; the code blocks take them only when drawn again. */
const setTexts = (builder: ReturnType<typeof visualBuilder>, lang: Lang): void => {
  const view = builder.editor.ctx.get(editorViewCtx);
  keepTypedAddresses(view.dom, () => {
    builder.setLocale(CREPE_LOCALE[lang]);
    view.setProps({nodeViews: {...view.props.nodeViews}});
  });
  view.dispatch(view.state.tr.setMeta(cardLinksKey, true));
  const toolbar = view.dom.parentElement?.querySelector(".milkdown-toolbar");
  toolbar?.setAttribute("role", "toolbar");
  toolbar?.setAttribute("aria-label", LABELS[lang].toolbar);
  toolbar?.setAttribute("aria-keyshortcuts", "Alt+F10");
};

export const VisualEditor = ({path, initial, eol, onDirty, ref}: VisualEditorProps) => {
  const {lang, t} = useI18n();
  const labelId = useId();
  const host = useRef<HTMLDivElement>(null);
  const shown = useRef<{builder: ReturnType<typeof visualBuilder>; clean: Node} | null>(null);
  const latest = useRef({onDirty, t, lang});
  const [failure, setFailure] = useState<Error | null>(null);
  // `count` tells one report from the next, so that the same words are announced again.
  const [report, setReport] = useState<{count: number; added: number; refused: string[]}>({count: 0, added: 0, refused: []});
  useNoStrayDrops(); // a file dropped beside the editor would open in the tab and take the draft with it
  // The first document only: later ones arrive through a remount.
  const [doc] = useState(initial);
  const [parts] = useState(() => bodyParts(initial, eol));
  useEffect(() => {
    latest.current = {onDirty, t, lang};
  });
  useEffect(() => {
    const root = host.current;
    if (root === null) {
      return undefined;
    }
    const builder = visualBuilder({
      root, path, markdown: parts.core, labelledBy: labelId, locale: CREPE_LOCALE[latest.current.lang],
      mediaOff: (what) => latest.current.t.mediaOff(what),
      mermaidFailed: (message) => latest.current.t.mermaidFailed(message),
      menuLabel: () => LABELS[latest.current.lang].menu,
      cardLinks: {
        hint: () => latest.current.t.cardRefHint,
        // As a link would, not navigate(): that closes a `?new=1` form before the leave guard asks.
        onOpen: (id) => {
          window.location.hash = cardHref(id);
        },
      },
      images: {
        choose: () => latest.current.t.chooseImage,
        unnamed: () => latest.current.t.screenshot,
        refused: (name, why) => (why === "size" ? latest.current.t.imageTooBig(name, bytes(MAX_ATTACHMENT_BYTES)) : latest.current.t.imageWrongType(name)),
        report: (added, refused) => setReport(({count}) => ({count: count + 1, added, refused})),
      },
    });
    let live = true;
    const start = async (): Promise<void> => {
      await builder.create();
      if (!live) {
        return;
      }
      const view = builder.editor.ctx.get(editorViewCtx);
      // Milkdown adds an empty last paragraph with the first transaction, whatever it is: have it now, so
      // that a click does not count as a change.
      view.dispatch(view.state.tr.setMeta("addToHistory", false));
      shown.current = {builder, clean: view.state.doc};
      builder.on((listeners) => listeners.stateUpdated((_ctx, state, before) => {
        if (shown.current !== null && state.doc !== before.doc) {
          latest.current.onDirty(!state.doc.eq(shown.current.clean) || hasTypedAddress(root));
        }
      }));
      setTexts(builder, latest.current.lang); // it may have changed since create()
    };
    start().catch((error: unknown) => {
      if (live) {
        setFailure(error instanceof Error ? error : new Error(String(error)));
      }
    });
    return () => {
      live = false;
      shown.current = null;
      void builder.destroy();
    };
  }, [parts, path, labelId]);
  useEffect(() => {
    if (shown.current !== null) {
      setTexts(shown.current.builder, lang);
    }
  }, [lang]);
  useImperativeHandle(ref, () => ({
    take: () => {
      // An image's caption reaches the document a second after the last key, or on blur.
      host.current?.querySelector(".caption-input:focus")?.dispatchEvent(new FocusEvent("blur"));
      if (shown.current === null || host.current === null) {
        return doc;
      }
      setTypedAddresses(host.current);
      const {builder} = shown.current;
      const body = joinedBody(parts, builder.getMarkdown());
      shown.current = {builder, clean: builder.editor.ctx.get(editorViewCtx).state.doc};
      return body;
    },
  }), [doc, parts]);
  if (failure !== null) {
    throw failure; // to the error boundary around it (LazyVisualEditor)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const view = shown.current?.builder.editor.ctx.get(editorViewCtx);
    if (view !== undefined && event.target instanceof Element && handleFloatingKey(event, event.target, event.currentTarget, view)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  // Shown before the language of a code block, and so read with it (visual-editor.css).
  const style = {"--code-language": JSON.stringify(`${LABELS[lang].codeLanguage}: `)} as CSSProperties;
  return (
    <div className="visual-editor" ref={host} style={style} onKeyDown={onKeyDown} onMouseDown={(event) => {
      if (event.target instanceof Element && keepsListFocus(event.target)) {
        event.preventDefault();
      }
    }} onBlur={({target, relatedTarget}) => {
      closeLeftLanguageList(target, relatedTarget);
    }} onInput={({target, currentTarget}) => {
      if (target instanceof HTMLElement && target.matches(".caption-input")) {
        onDirty(true); // the document hears of it a second later
      } else if (target instanceof HTMLElement && target.matches(".image-edit .link-input-area") && shown.current !== null) {
        const {builder, clean} = shown.current; // the document hears of it on Enter, the button or `take`
        onDirty(hasTypedAddress(currentTarget) || !builder.editor.ctx.get(editorViewCtx).state.doc.eq(clean));
      }
    }}>
      <span id={labelId} hidden>{LABELS[lang].editor}</span>
      <p className="sr-only" aria-live="polite"><span key={report.count}>{report.added > 0 ? t.imagesAdded(report.added) : ""}</span></p>
      {report.refused.length > 0 && (
        <div className="image-refused" key={report.count}>
          {report.refused.map((reason, index) => <ErrorLine key={index} error={reason} />)}
        </div>
      )}
    </div>
  );
};
