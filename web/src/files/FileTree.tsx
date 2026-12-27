import {useState} from "react";
import type {FileEntry, FileKind} from "../../../shared/files";
import {SearchInput} from "../components/SearchInput";
import {bytes} from "../format";
import {useI18n} from "../i18n/context";

/** The project's folders that open and close, or a flat list of matches while a search is typed. */

type Dir = {dirs: string[]; files: FileEntry[]};
type Props = {entries: FileEntry[]; selected: string | null; onSelect: (path: string) => void};

const SEARCH_LIMIT = 300;
const MARK: Record<FileKind, string> = {text: "·", image: "▣", video: "▶", audio: "♪", binary: "◆"};

/** Folder ("" = project root) → its subfolders and files, for every folder on the way to each entry. */
const indexOf = (entries: FileEntry[]): Map<string, Dir> => {
  const index = new Map<string, Dir>();
  const dirOf = (dir: string): Dir => index.get(dir) ?? index.set(dir, {dirs: [], files: []}).get(dir) as Dir;
  for (const entry of entries) {
    const parts = entry.path.split("/");
    dirOf(parts.slice(0, -1).join("/")).files.push(entry);
    for (let depth = parts.length - 1; depth > 0; depth -= 1) {
      const siblings = dirOf(parts.slice(0, depth - 1).join("/")).dirs;
      const dir = parts.slice(0, depth).join("/");
      if (!siblings.includes(dir)) {
        siblings.push(dir);
      }
    }
  }
  return index;
};

/** Every folder above `path`, so a file opened from a link is visible in the tree. */
const ancestorsOf = (path: string | null): string[] =>
  path === null ? [] : path.split("/").slice(0, -1).map((_, index, parts) => parts.slice(0, index + 1).join("/"));

const FileRow = ({entry, depth, label, selected, onSelect}: {entry: FileEntry; depth: number; label: string; selected: boolean; onSelect: (path: string) => void}) => (
  <button type="button" className={`tree-row${selected ? " active" : ""}`} style={{paddingLeft: 8 + depth * 14}} onClick={() => onSelect(entry.path)} title={entry.path}>
    <span className="tree-mark">{MARK[entry.kind]}</span><span className="tree-name">{label}</span><span className="tree-size">{bytes(entry.bytes)}</span>
  </button>
);

type NodeProps = {dir: string; depth: number; index: Map<string, Dir>; open: Set<string>; toggle: (dir: string) => void} & Pick<Props, "selected" | "onSelect">;

/** The folders and files inside `dir`; an open subfolder lists its own below its row. */
const DirChildren = ({dir, depth, index, open, toggle, selected, onSelect}: NodeProps) => {
  const node = index.get(dir) ?? {dirs: [], files: []};
  return (
    <>
      {[...node.dirs].sort().map((child) => (
        <div key={child}>
          <button type="button" className="tree-row tree-dir" style={{paddingLeft: 8 + depth * 14}} onClick={() => toggle(child)}>
            <span className="tree-mark">{open.has(child) ? "▾" : "▸"}</span><span className="tree-name">{child.split("/").pop()}</span>
          </button>
          {open.has(child) && <DirChildren dir={child} depth={depth + 1} index={index} open={open} toggle={toggle} selected={selected} onSelect={onSelect} />}
        </div>
      ))}
      {node.files.map((entry) => (
        <FileRow key={entry.path} entry={entry} depth={depth} label={entry.path.split("/").pop() ?? entry.path} selected={entry.path === selected} onSelect={onSelect} />
      ))}
    </>
  );
};

export const FileTree = ({entries, selected, onSelect}: Props) => {
  const {t, lang} = useI18n();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set(ancestorsOf(selected)));
  // React's "adjust state on prop change" pattern: open the way to a file selected from outside.
  const [shownFor, setShownFor] = useState(selected);
  if (selected !== shownFor) {
    setShownFor(selected);
    setOpen((current) => new Set([...current, ...ancestorsOf(selected)]));
  }
  const toggle = (dir: string): void => setOpen((current) => {
    const next = new Set(current);
    return next.delete(dir) ? next : next.add(dir);
  });
  const needle = query.trim().toLocaleLowerCase(lang);
  const matches = entries.filter((entry) => entry.path.toLocaleLowerCase(lang).includes(needle));
  return (
    <div className="file-tree">
      <SearchInput placeholder={t.searchFiles(entries.length)} value={query} onChange={setQuery} />
      <div className="tree-scroll">
        {needle !== "" ? matches.slice(0, SEARCH_LIMIT).map((entry) => (
          <FileRow key={entry.path} entry={entry} depth={0} label={entry.path} selected={entry.path === selected} onSelect={onSelect} />
        )) : <DirChildren dir="" depth={0} index={indexOf(entries)} open={open} toggle={toggle} selected={selected} onSelect={onSelect} />}
        {needle !== "" && matches.length > SEARCH_LIMIT && <p className="muted">{t.searchLimited(SEARCH_LIMIT)}</p>}
      </div>
    </div>
  );
};
