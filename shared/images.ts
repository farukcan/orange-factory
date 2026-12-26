/** The image types the panel keeps as files (MD-035), known by their first bytes: a file name or a MIME type can lie. */

export type ImageType = "png" | "jpeg" | "gif" | "webp";

const SIGNATURES: Record<ImageType, [offset: number, signature: string][][]> = {
  png: [[[0, "\x89PNG\r\n\x1a\n"]]],
  jpeg: [[[0, "\xff\xd8\xff"]]],
  gif: [[[0, "GIF87a"]], [[0, "GIF89a"]]],
  webp: [[[0, "RIFF"], [8, "WEBP"]]],
};

/** How many of a file's first bytes `imageTypeOf` reads. */
export const IMAGE_HEAD_BYTES = 12;

export const imageTypeOf = (bytes: Uint8Array): ImageType | null =>
  (Object.keys(SIGNATURES) as ImageType[]).find((type) => SIGNATURES[type].some((parts) =>
    parts.every(([offset, signature]) => [...signature].every((char, index) => bytes[offset + index] === char.charCodeAt(0))))) ?? null;
