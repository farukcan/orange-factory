import {Hono} from "hono";
import {z} from "zod";
import type {CatalogCopyRequest, NewAgentSkillRequest} from "../../shared/agent-skills.js";
import {LANGUAGES, type InitRequest, type TemplateUpdateRequest} from "../../shared/catalog.js";
import {initOptions, initProject} from "../catalog/init.js";
import {applyAllTemplateUpdates, applyTemplateUpdate, listTemplateUpdates, skipTemplateUpdate} from "../catalog/updates.js";
import {copyFromCatalog, createAgentSkill} from "../claude/create.js";
import {listAgentSkills} from "../claude/inventory.js";
import {listSkillFiles} from "../claude/skill-files.js";
import {pathArg} from "../commands/pathArg.js";
import {fail, parseBody} from "../http.js";
import {settingsSchema} from "../sessions/start-request.js";

/** The template catalog (docs/spec.md §6): Init, agents and skills (project and user), template updates. `panelUrl`: where `/of-init`'s permission bridge files its requests. */

const NAME = /^[a-z0-9][a-z0-9-]*$/;
const initSchema: z.ZodType<InitRequest> = z.object({
  name: z.string().trim().min(1),
  language: z.enum(LANGUAGES),
  cardsDir: z.string().trim().min(1).transform(pathArg),
  product: z.string().trim(),
  audience: z.string().trim(),
  stack: z.string().trim(),
  classes: z.array(z.string().regex(NAME)),
  agents: z.array(z.string().regex(NAME)),
  session: settingsSchema,
});

const KIND = z.enum(["agent", "skill"]);
const newSchema: z.ZodType<NewAgentSkillRequest> = z.object({
  kind: KIND, place: z.string().min(1), name: z.string().regex(NAME), description: z.string().trim().min(1),
});
const copySchema: z.ZodType<CatalogCopyRequest> = z.object({kind: KIND, name: z.string().regex(NAME)});
const updateSchema: z.ZodType<TemplateUpdateRequest> = z.object({path: z.string().min(1), localSha256: z.string().nullable()});

export const catalogRoutes = (panelUrl: string): Hono => new Hono()
  .get("/api/init", async (c) => c.json(await initOptions()))
  .get("/api/agent-skills", async (c) => c.json(await listAgentSkills()))
  .post("/api/agent-skills", async (c) => c.json(await createAgentSkill(await parseBody(c, newSchema))))
  .post("/api/agent-skills/catalog", async (c) => c.json(await copyFromCatalog(await parseBody(c, copySchema))))
  .get("/api/catalog/updates", async (c) => c.json(await listTemplateUpdates()))
  .post("/api/catalog/updates/apply", async (c) => {
    await applyTemplateUpdate(await parseBody(c, updateSchema));
    return c.json({ok: true});
  })
  .post("/api/catalog/updates/apply-all", async (c) => c.json({applied: await applyAllTemplateUpdates()}))
  .post("/api/catalog/updates/skip", async (c) => {
    await skipTemplateUpdate(await parseBody(c, updateSchema));
    return c.json({ok: true});
  })
  .get("/api/agent-skills/files", async (c) => c.json(await listSkillFiles(c.req.query("folder") ?? fail(400, 'query parameter "folder" is required'))))
  .post("/api/init", async (c) => c.json(await initProject(await parseBody(c, initSchema), panelUrl)));
