import {lazy, Suspense} from "react";
import {Loading} from "../components/ui";
import type {CodeEditorProps} from "./CodeEditor";
import type {DiffEditorProps} from "./DiffEditor";

/** The code and diff editors in their own bundle: Monaco is fetched the first time one is shown. */

const CodeEditor = lazy(() => import("./CodeEditor").then((module) => ({default: module.CodeEditor})));
const DiffEditor = lazy(() => import("./DiffEditor").then((module) => ({default: module.DiffEditor})));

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
