import {createHash, randomUUID} from "node:crypto";
import {link, mkdir, unlink, writeFile} from "node:fs/promises";
import path from "node:path";
import type {Nodes} from "mdast";
import {fromMarkdown} from "mdast-util-from-markdown";
import {MAX_ATTACHMENT_BYTES} from "../../shared/attachments.js";
import {splitMarkdown} from "../../shared/markdown.js";
import {resolveNew} from "./paths.js";

/**
 * The base64 images of a markdown text written as files in `assets/` beside it, their address replaced
 * by the relative path (MD-035). Everything else stays byte for byte.
 */

type ImageFile = {name: string; bytes: Buffer};
type Extracted = ImageFile & {start: number; end: number};

const DATA_URL = /^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/;
const MAX_PAYLOAD_LENGTH = Math.ceil(MAX_ATTACHMENT_BYTES / 3) * 4;

type ImageType = {extension: string; matches: (bytes: Buffer) => boolean};

const at = (bytes: Buffer, start: number, signature: string): boolean =>
  bytes.subarray(start, start + signature.length).equals(Buffer.from(signature, "latin1"));

const TYPES: Record<string, ImageType> = {
  png: {extension: "png", matches: (bytes) => at(bytes, 0, "\x89PNG\r\n\x1a\n")},
  jpeg: {extension: "jpg", matches: (bytes) => at(bytes, 0, "\xff\xd8\xff")},
  gif: {extension: "gif", matches: (bytes) => at(bytes, 0, "GIF87a") || at(bytes, 0, "GIF89a")},
  webp: {extension: "webp", matches: (bytes) => at(bytes, 0, "RIFF") && at(bytes, 8, "WEBP")},
};

/** The file a data: address holds, or null: another type, broken, over the limit, or not what it says it is. */
const imageFile = (url: string): ImageFile | null => {
  const match = DATA_URL.exec(url);
  if (match === null || match[2].length > MAX_PAYLOAD_LENGTH) {
    return null;
  }
  const [, type, data] = match;
  const bytes = Buffer.from(data, "base64");
  const {extension, matches} = TYPES[type];
  // Buffer skips what is not base64 instead of refusing it.
  if (bytes.length > MAX_ATTACHMENT_BYTES || bytes.toString("base64") !== data || !matches(bytes)) {
    return null;
  }
  return {name: `${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}.${extension}`, bytes};
};

/** Where each image to extract has its address in `body`, in document order. */
const imagesIn = (node: Nodes, body: string): Extracted[] => {
  if (node.type !== "image" && node.type !== "definition") {
    return "children" in node ? node.children.flatMap((child) => imagesIn(child, body)) : [];
  }
  const from = node.position?.start.offset;
  const to = node.position?.end.offset;
  const file = imageFile(node.url);
  if (file === null || from === undefined || to === undefined) {
    return [];
  }
  // The position is the whole node's: the address is its last occurrence in there, or left alone.
  const found = body.slice(from, to).lastIndexOf(node.url);
  return found < 0 ? [] : [{...file, start: from + found, end: from + found + node.url.length}];
};

/** Under a temporary name then linked: a failed write never leaves a cut file under the hash's name. */
const writeImage = async (folder: string, {name, bytes}: ImageFile): Promise<void> => {
  const target = await resolveNew(`${folder}/${name}`);
  const temporary = path.join(path.dirname(target.real), `.${name}.${randomUUID()}`);
  try {
    await writeFile(temporary, bytes, {flag: "wx"});
    // A file of that name has this content already: never written over.
    await link(temporary, target.real).catch((error: NodeJS.ErrnoException) => (error.code === "EEXIST" ? undefined : Promise.reject(error)));
  } finally {
    await unlink(temporary).catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? undefined : Promise.reject(error)));
  }
};

/** `text` of the markdown file `rel` with its images written out; throws, before the text is used, if one cannot be. */
export const extractImages = async (rel: string, text: string): Promise<string> => {
  if (!rel.toLowerCase().endsWith(".md") || !text.includes("data:image")) {
    return text;
  }
  // The parser drops a byte order mark, and with it its offsets would be off by one.
  const unmarked = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const {body} = splitMarkdown(unmarked);
  // shortcut: CommonMark only, so an image inside a GFM footnote stays base64; add the GFM extension if that shows up.
  const images = imagesIn(fromMarkdown(body), body);
  if (images.length === 0) {
    return text;
  }
  const folder = path.posix.join(path.posix.dirname(rel), "assets");
  await mkdir((await resolveNew(folder)).real, {recursive: true});
  await Promise.all(images.map((image) => writeImage(folder, image)));
  const rewritten = images.reduceRight((result, {name, start, end}) => `${result.slice(0, start)}assets/${name}${result.slice(end)}`, body);
  return text.slice(0, text.length - body.length) + rewritten;
};
