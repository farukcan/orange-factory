import {Component, lazy, Suspense, type ReactNode} from "react";
import {ErrorLine, Loading} from "../../components/ui";
import {useI18n} from "../../i18n/context";
import type {MarkdownPreviewProps} from "./MarkdownPreview";

/** The markdown preview, loaded on first use (react-markdown + highlight.js; mermaid later still). */

const MarkdownPreview = lazy(() => import("./MarkdownPreview").then((module) => ({default: module.MarkdownPreview})));

type BoundaryState = {error: string | null};

const PreviewError = ({message}: {message: string}) => <ErrorLine error={useI18n().t.previewFailed(message)} />;

/**
 * Keeps a preview failure (content the renderer chokes on, or a chunk gone after a rebuild) inside
 * the preview: without it React unmounts the whole panel, and the editor's unsaved text with it. A
 * class because React offers error boundaries only as classes. Switching to "Source" unmounts it,
 * so the next preview starts clean.
 */
export class PreviewBoundary extends Component<{children: ReactNode}, BoundaryState> {
  state: BoundaryState = {error: null};

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return {error: error instanceof Error ? error.message : String(error)};
  }

  render(): ReactNode {
    return this.state.error === null ? this.props.children : <PreviewError message={this.state.error} />;
  }
}

export const LazyPreview = (props: MarkdownPreviewProps) => (
  <PreviewBoundary>
    <Suspense fallback={<Loading />}>
      <MarkdownPreview {...props} />
    </Suspense>
  </PreviewBoundary>
);
