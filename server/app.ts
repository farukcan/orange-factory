import {serveStatic} from "@hono/node-server/serve-static";
import {Hono, type Context} from "hono";
import path from "node:path";
import {z} from "zod";
import type {ProjectInfo} from "../shared/api.js";
import {LANGUAGES} from "../shared/catalog.js";
import {HOST, ROOT, WEB_DIST} from "./config.js";
import {eventStream, FileEvents} from "./events.js";
import {EXTRA_MEDIA_TYPES} from "./files/kind.js";
import {resolveAllowed} from "./files/paths.js";
import {fail, onError, parseBody, requestGuard} from "./http.js";
import {savePanelLanguage} from "./panel-language.js";
import {PANELS_DIR, runningPanels} from "./panels.js";
import {attachmentRoutes} from "./routes/attachments.js";
import {cardRoutes} from "./routes/cards.js";
import {catalogRoutes} from "./routes/catalog.js";
import {decisionRoutes} from "./routes/decisions.js";
import {fileRoutes} from "./routes/files.js";
import {gitRoutes} from "./routes/git.js";
import {recipeRoutes} from "./routes/recipes.js";
import {sessionMessageRoutes} from "./routes/session-messages.js";
import {sessionStatusRoutes} from "./routes/session-status.js";
import {sessionRoutes} from "./routes/sessions.js";
import {workRoutes} from "./routes/work.js";

/**
 * The panel: API routes, project files for media previews, and the built web UI. Loopback only and
 * without a password: it reads and writes project files, so it must never listen on a public interface.
 */

const FILES_PREFIX = "/files/";
const languageSchema = z.object({language: z.enum(LANGUAGES)});

// c.req.path is decodeURI'd with "%25" kept, so one decodeURIComponent yields the file name exactly.
const filesRel = (c: Context): string => {
  try {
    return decodeURIComponent(c.req.path.slice(FILES_PREFIX.length));
  } catch {
    return fail(400, `${c.req.path}: malformed percent-encoding`);
  }
};

export const createApp = (port: number): Hono => {
  const app = new Hono();
  app.onError(onError);
  app.use("*", requestGuard(port));
  app.get("/api/project", (c) => c.json({name: path.basename(ROOT), root: ROOT} satisfies ProjectInfo));
  app.get("/api/panels", async (c) => c.json(await runningPanels(PANELS_DIR, ROOT, fetch)));
  app.post("/api/language", async (c) => {
    const {language} = await parseBody(c, languageSchema);
    await savePanelLanguage(language);
    return c.json({language});
  });
  app.route("/", fileRoutes);
  app.route("/", cardRoutes);
  app.route("/", decisionRoutes(`http://${HOST}:${port}`));
  app.route("/", catalogRoutes(`http://${HOST}:${port}`));
  app.route("/", sessionRoutes(`http://${HOST}:${port}`));
  app.route("/", sessionMessageRoutes);
  app.route("/", attachmentRoutes);
  app.route("/", sessionStatusRoutes);
  app.route("/", gitRoutes);
  app.route("/", recipeRoutes);
  app.route("/", workRoutes(`http://${HOST}:${port}`));
  app.get("/api/events", eventStream(new FileEvents(ROOT)));
  // Project files for previews (range requests included): exactly the file the path rules resolved,
  // sandboxed so an HTML or SVG file opened from the panel runs no script on the panel's origin.
  app.get(`${FILES_PREFIX}*`, async (c, next) => {
    const file = await resolveAllowed(filesRel(c));
    c.header("Content-Security-Policy", "sandbox");
    c.header("X-Content-Type-Options", "nosniff");
    const response = await serveStatic({path: file.real})(c, next);
    const type = EXTRA_MEDIA_TYPES[path.extname(file.real).toLowerCase()];
    if (response instanceof Response && type !== undefined) {
      response.headers.set("Content-Type", type);
    }
    return response;
  });
  app.use("*", serveStatic({root: WEB_DIST}));
  return app;
};
