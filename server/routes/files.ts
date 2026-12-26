import {Hono, type Context} from "hono";
import {z} from "zod";
import {CONTENT_SEARCH_MIN, type ContentQuery, type CreateFileRequest, type DeleteFileRequest, type RestoreFileRequest, type SaveFileRequest,
  type UndeleteFileRequest} from "../../shared/files.js";
import {listHistory, readBackup} from "../files/history.js";
import {resolveAllowed} from "../files/paths.js";
import {deleteFile, undeleteFile} from "../files/remove.js";
import {searchContent} from "../files/search.js";
import {createFile, restoreFile, saveEdited, saveFile, type SaveOutcome} from "../files/save.js";
import {listTree} from "../files/tree.js";
import {readFileView} from "../files/view.js";
import {fail, parseBody} from "../http.js";

/** Project files: the tree, a content search, a file's content, guarded saves, and backups to go back to. */

const saveSchema: z.ZodType<SaveFileRequest> = z.object({
  path: z.string().min(1), text: z.string(), baseVersion: z.string().min(1),
});

const restoreSchema: z.ZodType<RestoreFileRequest> = z.object({
  path: z.string().min(1), backupId: z.string().min(1), baseVersion: z.string().min(1),
});

const createSchema: z.ZodType<CreateFileRequest> = z.object({path: z.string().min(1), text: z.string()});

const deleteSchema: z.ZodType<DeleteFileRequest> = z.object({path: z.string().min(1), baseVersion: z.string().min(1)});

const undeleteSchema: z.ZodType<UndeleteFileRequest> = z.object({path: z.string().min(1), backupId: z.string().min(1)});

const query = (c: Context, name: string): string => {
  const value = c.req.query(name);
  return value === undefined || value === "" ? fail(400, `query parameter "${name}" is required`) : value;
};

const FLAG = z.enum(["0", "1"]);

// Not trimmed: a leading or trailing space is part of what is searched.
const searchSchema = z.object({q: z.string().min(CONTENT_SEARCH_MIN).max(200), case: FLAG, word: FLAG, regex: FLAG});

const contentQuery = (c: Context): ContentQuery => {
  const result = searchSchema.safeParse(c.req.query());
  if (!result.success) {
    return fail(400, result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "));
  }
  const {q, case: caseSensitive, word, regex} = result.data;
  return {text: q, caseSensitive: caseSensitive === "1", wholeWord: word === "1", regex: regex === "1"};
};

const respond = (c: Context, outcome: SaveOutcome): Response =>
  ("conflict" in outcome ? c.json(outcome.conflict, 409) : c.json(outcome.saved));

export const fileRoutes = new Hono()
  .get("/api/files/tree", async (c) => c.json(await listTree()))
  .get("/api/files/search", async (c) => c.json(await searchContent(contentQuery(c))))
  .get("/api/files/file", async (c) => c.json(await readFileView(query(c, "path"))))
  .put("/api/files/file", async (c) => respond(c, await saveEdited(await parseBody(c, saveSchema))))
  // A card field written by the panel (kanban move): the rest of the text stays as it is, images too.
  .put("/api/files/field", async (c) => respond(c, await saveFile(await parseBody(c, saveSchema))))
  .post("/api/files/new", async (c) => c.json(await createFile(await parseBody(c, createSchema))))
  .get("/api/files/history", async (c) => c.json(await listHistory((await resolveAllowed(query(c, "path"))).rel)))
  .get("/api/files/backup", async (c) => {
    const {rel} = await resolveAllowed(query(c, "path"));
    return c.json({text: await readBackup(rel, query(c, "id"))});
  })
  .post("/api/files/restore", async (c) => respond(c, await restoreFile(await parseBody(c, restoreSchema))))
  .post("/api/files/delete", async (c) => {
    const outcome = await deleteFile(await parseBody(c, deleteSchema));
    return "conflict" in outcome ? c.json(outcome.conflict, 409) : c.json(outcome.deleted);
  })
  .post("/api/files/undelete", async (c) => {
    await undeleteFile(await parseBody(c, undeleteSchema));
    return c.json({ok: true});
  });
