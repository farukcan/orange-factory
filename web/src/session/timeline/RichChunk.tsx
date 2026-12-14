import {useMemo} from "react";
import Markdown, {type Components} from "react-markdown";
import remarkGfm from "remark-gfm";
import {CodeBlock} from "../../files/preview/CodeBlock";
import {FencedBlock} from "../../files/preview/MarkdownPreview";
import "../../styles/preview.css";
import "../../styles/preview-code.css";

/** The timeline's heavy renderers, one chunk loaded on first use (Rich.tsx): markdown and highlighted code. */

const WEB_LINK = /^https?:\/\//;

const COMPONENTS: Components = {
  pre: FencedBlock,
  // Claude links web pages and repo paths; only web pages open (in a new tab), paths stay text.
  a: ({href, children}) => (href !== undefined && WEB_LINK.test(href)
    ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : <span className="md-link-off">{children}</span>),
  img: ({alt}) => <span className="md-link-off">[{alt}]</span>,
  table: ({children}) => <div className="md-table"><table>{children}</table></div>,
};

export const ChatMarkdown = ({text}: {text: string}) => {
  // Parsed once per text: the live view re-renders the timeline every time a line arrives.
  const rendered = useMemo(() => <Markdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>{text}</Markdown>, [text]);
  return <div className="md-body tl-md">{rendered}</div>;
};

export {CodeBlock};
