import {lazy, Suspense} from "react";
import {Loading} from "../components/ui";
import type {CodeEditorProps} from "./CodeEditor";
import type {DiffEditorProps} from "./DiffEditor";
import {PreviewBoundary} from "./preview/LazyPreview";
import type {VisualEditorProps} from "./visual/VisualEditor";

/**
 * The editors in bundles of their own: Monaco is fetched the first time a code or diff editor is shown,
 * Milkdown the first time the visual one is.
 */

const CodeEditor = lazy(() => import("./CodeEditor").then((module) => ({default: module.CodeEditor})));
const DiffEditor = lazy(() => import("./DiffEditor").then((module) => ({default: module.DiffEditor})));
const VisualEditor = lazy(() => import("./visual/VisualEditor").then((module) => ({default: module.VisualEditor})));

export const LazyEditor = (props: CodeEditorProps) => (
  <Suspense fallback={<Loading />}>
    <CodeEditor {...props} />
  </Suspense>
);

export const LazyDiffEditor = (props: DiffEditorProps) => (
  <Suspense fallback={<Loading />}>
    <DiffEditor {...props} />
  </Suspense>
);

/** In a boundary: a body Milkdown cannot open must not take the panel, and the unsaved text in it, down. */
export const LazyVisualEditor = (props: VisualEditorProps) => (
  <PreviewBoundary>
    <Suspense fallback={<Loading />}>
      <VisualEditor {...props} />
    </Suspense>
  </PreviewBoundary>
);
