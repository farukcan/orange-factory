import {useEffect, useMemo, useRef, type ReactNode, type RefObject} from "react";
import Markdown, {defaultUrlTransform, type Components, type ExtraProps, type UrlTransform} from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import {useI18n} from "../../i18n/context";
import {parseRoute} from "../../router";
import {CardRefLink} from "./CardRefLink";
import {CodeBlock} from "./CodeBlock";
import {FileRefLink} from "./FileRefLink";
import {isMarkdown, splitMarkdown} from "../../../../shared/markdown";
import {remarkFootnoteIndent} from "../footnote-indent";
import {FrontmatterCard} from "./FrontmatterCard";
import {remarkHtmlImages} from "./htmlImages";
import {DATA_IMAGE, linkTarget} from "./links";
import {MediaView} from "./MediaView";
import {MermaidBlock} from "./MermaidBlock";
import {remarkWikiLinks} from "./wikiLinks";
import {InsideLink} from "./ZoomImage";
import "../../styles/preview.css";
import "../../styles/preview-code.css";

/**
 * A markdown file rendered: frontmatter as a card, then GitHub-flavoured markdown (tables, task
 * lists, strikethrough, footnotes, autolinks) with highlighted code and mermaid diagrams. Raw HTML
 * is not rendered (shown as text) except `<img>`, so a file cannot run script in the panel. Links to other files
 * open them in the panel's file browser; "#section" links scroll within the preview; [[CARD-ID]]
 * links open the card. Card links, and links to markdown files that open, show a preview on hover (PeekLink).
 */

export type MarkdownPreviewProps = {path: string; text: string; onOpen: ((path: string) => void) | null};
// Heading ids are prefixed so a heading such as "Root" cannot collide with the panel's own ids.
const SLUG_PREFIX = "md-";
// react-markdown drops every data: address; an image not saved yet is one.
const urlTransform: UrlTransform = (url, key, node) => (key === "src" && node.tagName === "img" && DATA_IMAGE.test(url) ? url : defaultUrlTransform(url));
type Opener = RefObject<((path: string) => void) | null>;
type HastElement = NonNullable<ExtraProps["node"]>;

/** The text of a hast node and its descendants (a code element holds plain text nodes). */
const textOf = (node: HastElement | HastElement["children"][number] | undefined): string =>
  node === undefined ? "" : node.type === "text" ? node.value : "children" in node ? node.children.map(textOf).join("") : "";

/** A fenced block: a mermaid diagram, or highlighted code. */
export const FencedBlock = ({node}: ExtraProps) => {
  const code = node?.children.find((child) => child.type === "element" && child.tagName === "code");
  const classes = code?.type === "element" ? code.properties.className : undefined;
  const lang = Array.isArray(classes) ? classes.map(String).find((name) => name.startsWith("language-"))?.slice(9) ?? null : null;
  const source = textOf(code).replace(/\n$/, "");
  return lang === "mermaid" ? <MermaidBlock code={source} /> : <CodeBlock code={source} lang={lang} />;
};

type LinkProps = {path: string; href: string; id: string | undefined; root: RefObject<HTMLDivElement | null>; opener: Opener; canOpen: boolean; children: ReactNode};

// `id` carries a footnote reference's anchor ("user-content-fnref-1"), which the ↩ back-link targets.
const Link = ({path, href, id, root, opener, canOpen, children}: LinkProps) => {
  const {t} = useI18n();
  // react-markdown empties unsafe hrefs (javascript:, data:): left as text, not a link to the folder.
  if (href === "") {
    return <span id={id}>{children}</span>;
  }
  const target = linkTarget(path, href);
  if (target.kind === "route") {
    const route = parseRoute(target.href);
    return route.page === "card" ? <CardRefLink id={id} href={target.href} cardId={route.id} root={root}>{children}</CardRefLink>
      : <a id={id} className="md-link" href={target.href}>{children}</a>;
  }
  if (target.kind === "external") {
    return <a id={id} href={target.href} target="_blank" rel="noreferrer">{children}</a>;
  }
  if (target.kind === "anchor") {
    // Headings carry SLUG_PREFIX; footnote ids arrive already prefixed ("user-content-fn-1").
    const scroll = (): void => (root.current?.querySelector(`#${CSS.escape(SLUG_PREFIX + target.id)}`)
      ?? root.current?.querySelector(`#${CSS.escape(target.id)}`))?.scrollIntoView({behavior: "smooth", block: "start"});
    return <button type="button" id={id} className="md-link" onClick={scroll}>{children}</button>;
  }
  if (!canOpen) {
    return <span id={id} className="md-link-off" title={t.linkOnlyInBrowser(target.path)}>{children}</span>;
  }
  const open = (): void => opener.current?.(target.path);
  return isMarkdown(target.path) ? <FileRefLink id={id} path={target.path} root={root} onOpen={open}>{children}</FileRefLink>
    : <button type="button" id={id} className="md-link" title={target.path} onClick={open}>{children}</button>;
};

export const MarkdownPreview = ({path, text, onOpen}: MarkdownPreviewProps) => {
  const root = useRef<HTMLDivElement>(null);
  // The opener changes every parent render; read through a ref so the components below stay stable.
  const opener: Opener = useRef(onOpen);
  useEffect(() => {
    opener.current = onOpen;
  });
  const canOpen = onOpen !== null;
  const {frontmatter, body} = useMemo(() => splitMarkdown(text), [text]);
  const components = useMemo((): Components => ({
    a: ({href, id, children}) => <InsideLink.Provider value><Link path={path} href={href ?? ""} id={id} root={root} opener={opener} canOpen={canOpen}>{children}</Link></InsideLink.Provider>,
    pre: FencedBlock,
    img: ({src, alt}) => (typeof src === "string" ? <MediaView fromPath={path} src={src} alt={alt ?? ""} /> : null),
    table: ({children}) => <div className="md-table"><table>{children}</table></div>,
  }), [path, canOpen]);
  // Parsing a long doc is the expensive part: kept while the text is unchanged, so re-renders
  // redraw neither the markdown nor the mermaid diagrams in it.
  const rendered = useMemo(() => (
    <Markdown remarkPlugins={[remarkGfm, remarkFootnoteIndent, remarkWikiLinks, remarkHtmlImages]} rehypePlugins={[[rehypeSlug, {prefix: SLUG_PREFIX}]]} components={components} urlTransform={urlTransform}>{body}</Markdown>
  ), [body, components]);
  return (
    <div className="md-preview" ref={root}>
      {frontmatter.kind !== "none" && <FrontmatterCard frontmatter={frontmatter} />}
      <article className="md-body">{rendered}</article>
    </div>
  );
};
