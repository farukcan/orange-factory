/** Files a person attaches to a message (MD-033): saved by the panel, named in the message by their path. */

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENTS = 5;

/** `data`: the file's bytes in base64, since the panel only takes JSON writes (its CSRF guard). */
export type AttachmentUpload = {name: string; data: string};
/** `path`: absolute, in the main folder: a worktree session reads it there too. */
export type SavedAttachment = {path: string};

/** The message as the agent gets it: the text, if any, then the path of each attached file. */
export const messageWithFiles = (text: string, paths: string[]): string =>
  [text.trim(), ...(paths.length === 0 ? [] : [["Attached files:", ...paths.map((path) => `- ${path}`)].join("\n")])]
    .filter((part) => part !== "").join("\n\n");
