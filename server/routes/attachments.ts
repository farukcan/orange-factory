import {Hono} from "hono";
import {bodyLimit} from "hono/body-limit";
import {z} from "zod";
import {MAX_ATTACHMENT_BYTES, type SavedAttachment} from "../../shared/attachments.js";
import {saveAttachment} from "../attachments.js";
import {fail, parseBody} from "../http.js";

/** Takes a file attached to a message; the message then names it by the path returned here. */

const uploadSchema = z.object({name: z.string().min(1), data: z.string()});

const tooLarge = (): never => fail(413, `an attachment can be at most ${MAX_ATTACHMENT_BYTES / 1024 / 1024} MB`);

// Base64 is a third larger than the file; the rest is room for the name and the JSON around it.
const MAX_BODY_BYTES = Math.ceil(MAX_ATTACHMENT_BYTES / 3) * 4 + 16 * 1024;

export const attachmentRoutes = new Hono()
  .post("/api/attachments", bodyLimit({maxSize: MAX_BODY_BYTES, onError: tooLarge}), async (c) => {
    const {name, data} = await parseBody(c, uploadSchema);
    const bytes = Buffer.from(data, "base64");
    // Buffer skips what is not base64 instead of refusing it.
    if (bytes.toString("base64") !== data) {
      fail(400, `data: the content of "${name}" is not valid base64`);
    }
    if (bytes.length > MAX_ATTACHMENT_BYTES) {
      tooLarge();
    }
    return c.json({path: await saveAttachment(name, bytes)} satisfies SavedAttachment);
  });
