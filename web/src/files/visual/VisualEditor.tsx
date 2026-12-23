import {editorViewCtx} from "@milkdown/kit/core";
import {useEffect, useId, useImperativeHandle, useRef, useState, type Ref} from "react";
import {useI18n} from "../../i18n/context";
import {visualBuilder} from "./builder";
import {CREPE_LOCALE, EDITOR_LABEL} from "./locale";
import {bodyParts, joinedBody} from "./markdown-syntax";
import "../../styles/preview.css"; // the note for media that cannot be shown
import "../../styles/visual-editor.css";

/**
 * A markdown body edited as it looks (Milkdown Crepe, docs/specs SPEC-005). Uncontrolled like CodeEditor:
 * it starts from `initial`, and a different document is a remount with a new `key`. Writing the markdown
 * takes up to 0.7 s on a long body, so a change only reports whether the document still differs from
 * `initial`; the text is asked for through the ref (on save, on leaving the editor). Loaded lazily (LazyEditor).
 */

export type VisualEditorHandle = {
  /** The body with the edits in it; `initial` itself, byte for byte, when there are none. */
  markdown: () => string;
};

export type VisualEditorProps = {
  path: string;
  initial: string;
  onDirty: (dirty: boolean) => void;
  ref: Ref<VisualEditorHandle>;
};

export const VisualEditor = ({path, initial, onDirty, ref}: VisualEditorProps) => {
  const {lang, t} = useI18n();
  const labelId = useId();
  const host = useRef<HTMLDivElement>(null);
  const shown = useRef<ReturnType<typeof visualBuilder> | null>(null);
  const latest = useRef({onDirty, t, lang});
  const [failure, setFailure] = useState<Error | null>(null);
  // The first document only: later ones arrive through a remount.
  const [doc] = useState(initial);
  useEffect(() => {
    latest.current = {onDirty, t, lang};
  });
  useEffect(() => {
    const root = host.current;
    if (root === null) {
      return undefined;
    }
    const builder = visualBuilder({
      root, path, markdown: bodyParts(doc).core, labelledBy: labelId, locale: CREPE_LOCALE[latest.current.lang],
      mediaOff: (what) => latest.current.t.mediaOff(what),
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
      const clean = view.state.doc;
      builder.on((listeners) => listeners.stateUpdated((_ctx, state, before) => {
        if (state.doc !== before.doc) {
          latest.current.onDirty(!state.doc.eq(clean));
        }
      }));
      shown.current = builder;
      builder.setLocale(CREPE_LOCALE[latest.current.lang]); // it may have changed since create()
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
  }, [doc, path, labelId]);
  useEffect(() => {
    shown.current?.setLocale(CREPE_LOCALE[lang]);
  }, [lang]);
  useImperativeHandle(ref, () => ({
    markdown: () => {
      // An image's caption reaches the document a second after the last key, or on blur.
      host.current?.querySelector(".caption-input:focus")?.dispatchEvent(new FocusEvent("blur"));
      return shown.current === null ? doc : joinedBody(bodyParts(doc), shown.current.getMarkdown());
    },
  }), [doc]);
  if (failure !== null) {
    throw failure; // to the error boundary around it (LazyVisualEditor)
  }
  return (
    <div className="visual-editor" ref={host} onInput={({target}) => {
      if (target instanceof HTMLElement && target.matches(".caption-input")) {
        onDirty(true); // the document hears of it a second later
      }
    }}>
      <span id={labelId} hidden>{EDITOR_LABEL[lang]}</span>
    </div>
  );
};
