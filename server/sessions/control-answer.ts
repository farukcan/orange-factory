import {z} from "zod";

/**
 * Claude Code's stream-json control protocol, as the panel speaks it: a `control_request` line on
 * stdin and the `control_response` that answers it on stdout, matched by `request_id`. Shared by
 * the short-lived probes (control-probe.ts) and the panel's own sessions (panel-control.ts).
 */

export type ControlRequest = {subtype: string} & Record<string, unknown>;

const answerSchema = z.object({
  type: z.literal("control_response"),
  response: z.discriminatedUnion("subtype", [
    z.object({subtype: z.literal("success"), request_id: z.string(), response: z.unknown()}),
    z.object({subtype: z.literal("error"), request_id: z.string(), error: z.string()}),
  ]),
});

export type ControlAnswer = z.infer<typeof answerSchema>["response"];

/** The stdin line that sends `request` under `requestId`. */
export const controlLine = (requestId: string, request: ControlRequest): string =>
  `${JSON.stringify({type: "control_request", request_id: requestId, request})}\n`;

/** A stdout message already known to be a `control_response`; throws when its shape is not the protocol's. */
export const parseAnswer = (message: unknown, line: string): ControlAnswer => {
  const answer = answerSchema.safeParse(message);
  if (!answer.success) {
    throw new Error(`unexpected control_response shape (${answer.error.message}): ${line.slice(0, 600)}`);
  }
  return answer.data.response;
};

/** The payload of a successful answer; a refusal becomes an error naming the request. */
export const payloadOf = (answer: ControlAnswer, request: ControlRequest): unknown => {
  if (answer.subtype === "error") {
    throw new Error(`claude refused ${request.subtype}: ${answer.error}`);
  }
  return answer.response;
};
