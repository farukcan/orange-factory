import {lazy, Suspense} from "react";
import {Loading} from "../components/ui";
import type {CodeEditorProps} from "./CodeEditor";

/** The code editor in its own bundle: Monaco is fetched the first time an editor is shown. */

const CodeEditor = lazy(() => import("./CodeEditor").then((module) => ({default: module.CodeEditor})));

export const LazyEditor = (props: CodeEditorProps) => (
  <Suspense fallback={<Loading />}>
    <CodeEditor {...props} />
  </Suspense>
);
