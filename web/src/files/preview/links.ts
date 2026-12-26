/**
 * Where a link or image in a previewed markdown file points, resolved against the file's own
 * project-relative path. Pure. The panel routes on the URL hash, so "#section" links must scroll
 * inside the preview instead of navigating.
 */

export type LinkTarget =
  | {kind: "anchor"; id: string}
  | {kind: "route"; href: string} // a panel page ("#/card/SPEC-012", from a [[wiki-link]])
  | {kind: "file"; path: string}
  | {kind: "external"; href: string};

/** An image inside the text itself: what the editor holds until a save writes it as a file (MD-035). */
export const DATA_IMAGE = /^data:image\/(png|jpeg|webp|gif);base64,/i;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

// A "%" that starts no valid escape is a literal "%", as the browser itself reads it.
const decoded = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** Joins and collapses "." and ".." segments; a path climbing above the project keeps its ".." (the server refuses it). */
const normalized = (joined: string): string => joined.split("/").reduce<string[]>((parts, part) => {
  if (part === "" || part === ".") {
    return parts;
  }
  return part === ".." && parts.length > 0 && parts[parts.length - 1] !== ".." ? parts.slice(0, -1) : [...parts, part];
}, []).join("/");

export const linkTarget = (fromPath: string, href: string): LinkTarget => {
  if (href.startsWith("#/")) {
    return {kind: "route", href};
  }
  if (href.startsWith("#")) {
    return {kind: "anchor", id: decoded(href.slice(1))};
  }
  if (SCHEME.test(href) || href.startsWith("//")) {
    return {kind: "external", href};
  }
  const file = decoded(href.split("#")[0].split("?")[0]);
  const base = file.startsWith("/") ? "" : fromPath.split("/").slice(0, -1).join("/");
  return {kind: "file", path: normalized(`${base}/${file}`)};
};

/**
 * A media URL: http(s) or a `DATA_IMAGE` as written, a project file through the panel's /files route; null above the
 * project or for another scheme (card fields skip react-markdown's URL filter, and agents write them).
 */
export const imageSrc = (fromPath: string, src: string): string | null => {
  if (DATA_IMAGE.test(src)) {
    return src;
  }
  const target = linkTarget(fromPath, src);
  if (target.kind === "external") {
    return /^(https?:)?\/\//i.test(target.href) ? target.href : null;
  }
  return target.kind === "file" && !target.path.startsWith("..") ? `/files/${target.path.split("/").map(encodeURIComponent).join("/")}` : null;
};
