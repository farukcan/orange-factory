import {z} from "zod";
import {findLastLine} from "../transcripts/read.js";

/**
 * The last reply a transcript holds: its model, the context it used and where it ran. A session's
 * transcript is read for its main conversation; a subagent's own transcript holds only its replies,
 * every one a sidechain.
 */

const replySchema = z.object({
  type: z.literal("assistant"),
  cwd: z.string().optional(),
  gitBranch: z.string().optional(),
  message: z.object({
    model: z.string(),
    usage: z.object({
      input_tokens: z.number(),
      cache_creation_input_tokens: z.number().nullish(),
      cache_read_input_tokens: z.number().nullish(),
    }),
  }),
});

type Reply = z.infer<typeof replySchema>;

type ReplyFields = {type?: string; isSidechain?: boolean};

const parseLineIn = (file: string, line: string): unknown => {
  try {
    return JSON.parse(line);
  } catch (error) {
    throw new Error(`unreadable transcript line in ${file} (${(error as Error).message}): ${line.slice(0, 300)}`);
  }
};

export const parseOrThrow = <T>(schema: z.ZodType<T>, line: string, file: string): T => {
  const result = schema.safeParse(parseLineIn(file, line));
  if (!result.success) {
    throw new Error(`unexpected transcript line in ${file} (${result.error.message}): ${line.slice(0, 300)}`);
  }
  return result.data;
};

/**
 * The last real reply `accept` keeps. The text may also sit inside a tool's output (a grep of a
 * transcript), so the line itself is parsed; API-error stand-ins (`<synthetic>`) carry no usage.
 */
const lastReply = async (file: string, accept: (fields: ReplyFields) => boolean): Promise<Reply | null> => {
  const line = await findLastLine(file, (candidate) => {
    if (!candidate.includes('"type":"assistant"') || !candidate.includes('"usage"') || candidate.includes('"model":"<synthetic>"')) {
      return false;
    }
    const fields = parseLineIn(file, candidate) as ReplyFields;
    return fields.type === "assistant" && accept(fields);
  });
  return line === null ? null : parseOrThrow(replySchema, line, file);
};

/** The main conversation's last reply in a session's transcript: its subagents' lines are skipped. */
export const lastSessionReply = (file: string): Promise<Reply | null> => lastReply(file, (fields) => fields.isSidechain !== true);

/** A subagent's last reply, read from its own transcript. */
export const lastSubagentReply = (file: string): Promise<Reply | null> => lastReply(file, () => true);

/** Input of the reply (fresh + cache write + cache read): the context in use, in tokens. */
export const contextTokens = (reply: Reply): number => {
  const usage = reply.message.usage;
  return usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
};
