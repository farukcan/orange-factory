import {spawn} from "node:child_process";
import {randomUUID} from "node:crypto";
import {createInterface} from "node:readline";
import {claudeEnv, claudeSpawnError} from "../claude/config.js";
import {controlLine, parseAnswer, payloadOf, type ControlRequest} from "./control-answer.js";

/**
 * One control request to a short-lived `claude -p` on one account, answered without a prompt, so
 * it spends no usage. `--no-session-persistence` writes no transcript (a resumed one is only read)
 * and `--strict-mcp-config` starts no MCP server. Claude Code keeps its own login (keychain, token
 * refresh); the panel never reads a token. The process is killed once it answers.
 */

const TIMEOUT_MS = 30_000;
const KILL_GRACE_MS = 5_000;
const OUTPUT_LINES = 6;
const BASE_ARGS = ["-p", "--no-session-persistence", "--strict-mcp-config",
  "--input-format", "stream-json", "--output-format", "stream-json", "--verbose"];

const isAnswerTo = (line: string, requestId: string): boolean =>
  line.includes("\"control_response\"") && line.includes(`"${requestId}"`);

/** The payload `request` gets from a `claude` run on `configDir` in `cwd` with `extraArgs` after the base flags. */
export const probeControl = (configDir: string, cwd: string, extraArgs: string[], request: ControlRequest): Promise<unknown> =>
  new Promise((resolve, reject) => {
    const requestId = randomUUID();
    const child = spawn("claude", [...BASE_ARGS, ...extraArgs], {cwd, env: claudeEnv(configDir, process.env)});
    const output: string[] = [];
    let settled = false;
    const settle = (outcome: () => void): void => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      child.kill("SIGTERM");
      // A hung CLI that ignores SIGTERM must not outlive the probe.
      setTimeout(() => (child.exitCode === null && child.signalCode === null ? child.kill("SIGKILL") : undefined), KILL_GRACE_MS).unref();
      outcome();
    };
    const failWith = (reason: string): void => settle(() => reject(new Error(
      `${request.subtype} on ${configDir} failed: ${reason}; last output:\n${output.slice(-OUTPUT_LINES).join("\n")}`)));
    const timer = setTimeout(() => failWith(`no answer in ${TIMEOUT_MS} ms`), TIMEOUT_MS);
    child.on("error", (error) => failWith(`spawn error: ${claudeSpawnError(error, cwd)}`));
    child.on("close", (code, signal) => failWith(`claude exited (code ${code}, signal ${signal}) before answering`));
    child.stdin.on("error", (error) => failWith(`stdin error: ${error.message}`));
    child.stderr.on("data", (chunk: Buffer) => output.push(`stderr: ${chunk.toString().trim()}`));
    createInterface({input: child.stdout}).on("line", (line) => {
      if (!isAnswerTo(line, requestId)) {
        output.push(`stdout: ${line.slice(0, 300)}`);
        return;
      }
      // Thrown here it would escape the event handler and take the panel down.
      try {
        const payload = payloadOf(parseAnswer(JSON.parse(line), line), request);
        settle(() => resolve(payload));
      } catch (error) {
        failWith((error as Error).message);
      }
    });
    child.stdin.write(controlLine(requestId, request));
  });
