import {lazy, Suspense} from "react";
import {PreviewBoundary} from "../../files/preview/LazyPreview";

/** Markdown and highlighted code in the timeline, shown as plain text until their chunk loads. */

const LazyMarkdown = lazy(() => import("./RichChunk").then((module) => ({default: module.ChatMarkdown})));
const LazyCode = lazy(() => import("./RichChunk").then((module) => ({default: module.CodeBlock})));

export const RichText = ({text}: {text: string}) => (
  <PreviewBoundary>
    <Suspense fallback={<pre className="tl-plain">{text}</pre>}><LazyMarkdown text={text} /></Suspense>
  </PreviewBoundary>
);

export const RichCode = ({code, lang}: {code: string; lang: string | null}) => (
  <PreviewBoundary>
    <Suspense fallback={<pre className="tl-plain">{code}</pre>}><LazyCode code={code} lang={lang} /></Suspense>
  </PreviewBoundary>
);
