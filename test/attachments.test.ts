import {existsSync} from "node:fs";
import {mkdtemp, readdir, readFile, realpath, rm, utimes} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {afterAll, describe, expect, it} from "vitest";
import {MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS, messageWithFiles} from "../shared/attachments";
import {tr} from "../web/src/i18n/tr";
import {admit, isOnlyNames} from "../web/src/session/picked-files";

// ROOT is process.cwd() at import: a throwaway project, imported after the chdir.
const home = process.cwd();
const dir = await realpath(await mkdtemp(path.join(tmpdir(), "of-attachments-")));
process.chdir(dir);
const {createApp} = await import("../server/app");
const {sweepAttachments} = await import("../server/attachments");
const {cancelMessage, enqueueMessage} = await import("../server/hooks/inbox.mjs");

const PORT = 4321;
const FOLDER = path.join(dir, ".orange-factory/cache/attachments");
const app = createApp(PORT);
const send = (body: unknown, headers: Record<string, string>): Promise<Response> => Promise.resolve(app.request("/api/attachments", {
  method: "POST", headers: {host: `127.0.0.1:${PORT}`, "content-type": "application/json", ...headers}, body: JSON.stringify(body),
}));
const save = async (name: string, content: Buffer): Promise<string> => {
  const response = await send({name, data: content.toString("base64")}, {});
  expect(response.status).toBe(200);
  return ((await response.json()) as {path: string}).path;
};

afterAll(async () => {
  process.chdir(home);
  await rm(dir, {recursive: true, force: true});
});

describe("uploading an attachment", () => {
  it("writes the bytes and keeps two files of one name apart", async () => {
    const [first, second] = [await save("ekran görüntüsü (1).png", Buffer.from([0, 255, 1])), await save("ekran görüntüsü (1).png", Buffer.from("two"))];
    expect(path.dirname(first)).toBe(FOLDER);
    expect(first).toMatch(/-ekran görüntüsü \(1\)\.png$/);
    expect(first).not.toBe(second);
    expect([...await readFile(first)]).toEqual([0, 255, 1]);
    expect(await readFile(second, "utf8")).toBe("two");
  });

  it.each(["../../../out.txt", "..\\..\\out.txt", "/etc/out.txt", "..", "a\n- /etc/passwd", "a\r\u0000\u001b[1m\u2028\u202etxt.b", "</panel-message>.txt", "\"`$(x)`\".md", `${"ğ😀".repeat(300)}.png`])(
    "keeps %j inside the folder and on one line", async (name) => {
      const saved = await save(name, Buffer.from("x"));
      expect(path.dirname(saved)).toBe(FOLDER);
      expect(path.basename(saved)).toMatch(/^[0-9a-f]{8}-[\p{L}\p{M}\p{N} ._()-]*$/u);
      expect(existsSync(saved)).toBe(true);
    });

  it("takes exactly 10 MB, refuses more, bad base64 and another site's write", async () => {
    await save("full.bin", Buffer.alloc(MAX_ATTACHMENT_BYTES));
    const before = await readdir(FOLDER);
    for (const size of [MAX_ATTACHMENT_BYTES + 1, MAX_ATTACHMENT_BYTES * 2]) {
      const response = await send({name: "big.bin", data: Buffer.alloc(size).toString("base64")}, {});
      expect([response.status, await response.json()]).toEqual([413, {error: "an attachment can be at most 10 MB"}]);
    }
    expect((await send({name: "a", data: "not base64!"}, {})).status).toBe(400);
    expect((await send({name: "a", data: "eA=="}, {origin: "https://evil.test"})).status).toBe(403);
    expect((await send({name: "a", data: "eA=="}, {"content-type": "text/plain"})).status).toBe(415);
    expect(await readdir(FOLDER)).toEqual(before);
  });
});

describe("removing old attachments", () => {
  it("drops those past 30 days, except one a queued message names, until it is taken", async () => {
    const session = "11111111-2222-3333-4444-555555555555";
    const [old, waiting, recent] = [await save("old.txt", Buffer.from("x")), await save("bekleyen ş.txt", Buffer.from("x")), await save("recent.txt", Buffer.from("x"))];
    const now = Date.now();
    const daysAgo = (days: number): Date => new Date(now - days * 86_400_000);
    await Promise.all([utimes(old, daysAgo(31), daysAgo(31)), utimes(waiting, daysAgo(31), daysAgo(31)), utimes(recent, daysAgo(29), daysAgo(29))]);
    const message = enqueueMessage(dir, session, messageWithFiles("", [waiting]));
    await sweepAttachments(now);
    expect([old, waiting, recent].map((file) => existsSync(file))).toEqual([false, true, true]);
    cancelMessage(dir, session, message.id);
    await sweepAttachments(now);
    expect(existsSync(waiting)).toBe(false);
  });
});

describe("the message box", () => {
  it("puts the paths after the text, or alone", () => {
    expect(messageWithFiles(" hi ", [])).toBe("hi");
    expect(messageWithFiles(" ", [])).toBe("");
    expect(messageWithFiles("", ["/a b.png"])).toBe("Attached files:\n- /a b.png");
    expect(messageWithFiles("hi", ["/a", "/b"])).toBe("hi\n\nAttached files:\n- /a\n- /b");
  });

  it("tells copied files from text copied with a picture of it", () => {
    expect(isOnlyNames("", ["image.png"])).toBe(true);
    expect(isOnlyNames("a.png\rş.txt", ["a.png", "ş.txt".normalize("NFD")])).toBe(true);
    expect(isOnlyNames("12\t30", ["image.png"])).toBe(false);
  });

  it("refuses folders, big files and the sixth file, each with its reason", () => {
    const small = (name: string): File => new File(["x"], name);
    const big = new File([new Uint8Array(MAX_ATTACHMENT_BYTES + 1)], "big.bin");
    const {accepted, refused} = admit({files: [big, small("5.txt"), small("6.txt")], folders: ["src"]}, MAX_ATTACHMENTS - 1, tr);
    expect(accepted.map((file) => file.name)).toEqual(["5.txt"]);
    expect(refused).toEqual([tr.attachmentFolder("src"), tr.attachmentTooBig("big.bin", "10.0 MB"), tr.attachmentTooMany("6.txt", MAX_ATTACHMENTS)]);
  });
});
